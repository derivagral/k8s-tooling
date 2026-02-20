# k8s-tooling

Reference repository layout for a **compliance-aware, local development harness** that can call AWS Bedrock over private networking and evolve into an MCP-enabled operations assistant for Kubernetes.

## What this repo is optimized for

- Private connectivity to AWS services (VPN + VPC endpoints).
- Least-privilege IAM roles for read-only cluster and observability inspection.
- Terraform for cloud/network/IAM setup, including IRSA bindings.
- Helm for in-cluster deployment with service account annotation support.
- MCP-compatible app service (JavaScript/Fastify) that can later host richer tools.
- Local development without requiring a personal EKS cluster on day one.

## Suggested phased approach

1. **Local-first app harness**: build/debug tool handlers and tracing locally.
2. **k3d/minikube smoke test**: validate chart + health/status flows.
3. **AWS integration sandbox**: wire Bedrock + CloudWatch + optional cross-account assume-role.
4. **EKS production path**: enforce private endpoints, IRSA, policy boundaries, and audit controls.

## Repo layout

```text
.
├── app/                    # MCP-compatible service (Fastify + Bedrock/k8s/CW adapters)
│   └── src/
│       ├── server.js       # Routes and plugin registration
│       └── lib/
│           ├── bedrock.js      # AWS SDK v3 Bedrock Runtime client
│           ├── cloudwatch.js   # CloudWatch Logs Insights + metrics adapter
│           ├── kubernetes.js   # Kubernetes client-node adapter (pods, deploys, summary)
│           ├── config.js       # Environment config loader
│           └── request-context.js  # Correlation ID / request context plugin
├── helm/
│   └── mcp-server/         # Helm chart for deployment into k8s
├── terraform/
│   ├── envs/
│   │   └── dev/            # Composition layer per environment
│   └── modules/
│       ├── irsa/           # IRSA role + OIDC trust policy + policy attachment
│       ├── bedrock_access/ # IAM policy for Bedrock model invocation
│       ├── observability_ro/ # Read-only policies for CW metrics/logs/X-Ray
│       └── vpc_endpoints/  # Interface endpoints + SG rules
└── localsetup/             # k3d/minikube bootstrap guidance + tool install
```

## Cluster choice for early work

- **Use k3d or minikube first** for MCP app and Helm lifecycle.
- Move to **EKS** once IAM, VPC endpoints, IRSA, and data controls must be validated in realistic conditions.
- Practical rule: if your test requires Bedrock access controls, endpoint policy checks, or CloudWatch account boundaries, use AWS. Otherwise, local clusters are faster and cheaper.

## Compliance guardrails to keep from day 1

- Keep LLM calls over **private VPC endpoint** whenever possible.
- Restrict model access with explicit IAM actions and resource scoping.
- Disable prompt/response persistence in your app logs by default.
- Redact identifiers before sending prompts (namespaces, account IDs, hostnames when not needed).
- Use per-tool audit logs: who invoked which MCP tool, against which cluster context.
- Isolate production credentials from local dev with short-lived role assumption.

## Current API surface (MCP service)

The app exposes:

- `GET /healthz` — k8s liveness probe.
- `GET /status` — effective runtime config and dependency readiness.
- `POST /tools/cluster-summary` — Kubernetes namespace/pod summary.
- `POST /tools/pods` — list pods in a namespace (`{ "namespace": "default" }`).
- `POST /tools/deployments` — list deployments in a namespace.
- `POST /tools/cw-log-groups` — list CloudWatch log groups.
- `POST /tools/cw-insights-query` — run a CloudWatch Logs Insights query.
- `POST /tools/cw-metrics` — fetch CloudWatch metric data points.
- `POST /tools/bedrock-test` — smoke-test Bedrock connectivity.
- `POST /tools/bedrock-invoke` — invoke a Bedrock model with messages.

All requests carry a correlation ID (`X-Request-Id`) through structured JSON logs.

## Next steps

1. Flesh Terraform modules to your account/network patterns (VPC, subnets, etc.).
2. Wire ELK/OpenSearch read access via API — initial shape in observability module.
3. Build MCP tool descriptors so the harness can advertise tools to an MCP client.
4. Add input sanitization and identifier redaction before LLM prompts.
5. Add integration tests against k3d for chart lifecycle validation.
