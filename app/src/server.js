import Fastify from "fastify";
import { loadConfig } from "./lib/config.js";
import { runBedrockSmokeTest } from "./lib/bedrock.js";

const config = loadConfig();
const app = Fastify({ logger: true });

app.get("/healthz", async () => ({ ok: true }));

app.get("/status", async () => ({
  ok: true,
  service: "mcp-server",
  config: {
    nodeEnv: config.nodeEnv,
    awsRegion: config.awsRegion,
    clusterName: config.clusterName,
    readOnlyMode: config.readOnlyMode
  }
}));

app.post("/tools/cluster-summary", async () => ({
  ok: true,
  message:
    "Placeholder tool. Implement Kubernetes + CloudWatch/ELK summarization adapters.",
  scope: "read-only"
}));

app.post("/tools/bedrock-test", async () => {
  const result = await runBedrockSmokeTest(config);
  return { ok: true, result };
});

const start = async () => {
  try {
    await app.listen({ host: "0.0.0.0", port: config.port });
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
};

start();
