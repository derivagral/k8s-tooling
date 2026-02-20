import Fastify from "fastify";
import { loadConfig } from "./lib/config.js";
import { requestContextPlugin } from "./lib/request-context.js";
import { runBedrockSmokeTest, invokeModel } from "./lib/bedrock.js";
import { clusterSummary, listPods, listDeployments } from "./lib/kubernetes.js";
import { listLogGroups, runInsightsQuery, getMetricData } from "./lib/cloudwatch.js";

const config = loadConfig();

// Fastify uses pino — setting logger:true gives structured JSON logs.
const app = Fastify({
  logger: {
    level: config.nodeEnv === "production" ? "info" : "debug",
    serializers: {
      // Avoid logging full request/response bodies at info level.
      req(req) {
        return { method: req.method, url: req.url, requestId: req.requestId };
      },
    },
  },
});

// --- Plugins ---
await app.register(requestContextPlugin);

// --- Health / status ---
app.get("/healthz", async () => ({ ok: true }));

app.get("/status", async () => ({
  ok: true,
  service: "mcp-server",
  config: {
    nodeEnv: config.nodeEnv,
    awsRegion: config.awsRegion,
    clusterName: config.clusterName,
    readOnlyMode: config.readOnlyMode,
  },
}));

// --- Tool: cluster summary (k8s) ---
app.post("/tools/cluster-summary", async (request) => {
  request.log.info("cluster-summary invoked");
  const summary = await clusterSummary();
  return { ok: true, scope: "read-only", summary };
});

app.post("/tools/pods", async (request) => {
  const { namespace = "default" } = request.body ?? {};
  request.log.info({ namespace }, "pods list invoked");
  const pods = await listPods(namespace);
  return { ok: true, pods };
});

app.post("/tools/deployments", async (request) => {
  const { namespace = "default" } = request.body ?? {};
  request.log.info({ namespace }, "deployments list invoked");
  const deployments = await listDeployments(namespace);
  return { ok: true, deployments };
});

// --- Tool: CloudWatch ---
app.post("/tools/cw-log-groups", async (request) => {
  const { prefix } = request.body ?? {};
  request.log.info({ prefix }, "cw-log-groups invoked");
  const groups = await listLogGroups(config.awsRegion, prefix);
  return { ok: true, groups };
});

app.post("/tools/cw-insights-query", async (request) => {
  const { logGroupNames, query, startTime, endTime, limit } = request.body ?? {};
  request.log.info({ logGroupNames, query }, "cw-insights-query invoked");
  const results = await runInsightsQuery(
    config.awsRegion,
    logGroupNames,
    query,
    startTime,
    endTime,
    limit,
  );
  return { ok: true, results };
});

app.post("/tools/cw-metrics", async (request) => {
  const { metricQueries, startTime, endTime } = request.body ?? {};
  request.log.info("cw-metrics invoked");
  const data = await getMetricData(
    config.awsRegion,
    metricQueries,
    new Date(startTime),
    new Date(endTime),
  );
  return { ok: true, data };
});

// --- Tool: Bedrock ---
app.post("/tools/bedrock-test", async (request) => {
  request.log.info("bedrock-test invoked");
  const result = await runBedrockSmokeTest(config);
  return { ok: true, result };
});

app.post("/tools/bedrock-invoke", async (request) => {
  const { messages, maxTokens } = request.body ?? {};
  request.log.info("bedrock-invoke invoked");
  const result = await invokeModel(config, messages, maxTokens);
  return { ok: true, result };
});

// --- Start ---
const start = async () => {
  try {
    await app.listen({ host: "0.0.0.0", port: config.port });
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
};

start();
