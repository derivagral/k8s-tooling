# k8s-tooling

Reference repository layout for a **compliance-aware, local development harness** that can call AWS Bedrock over private networking and evolve into an MCP-enabled operations assistant for Kubernetes.

## What this repo is optimized for

- Private connectivity to AWS services (VPN + VPC endpoints).
- Least-privilege IAM roles for read-only cluster and observability inspection.
- Terraform for cloud/network/IAM setup.
- Helm for in-cluster deployment.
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
├── app/                    # MCP-compatible service (Fastify + Bedrock client adapters)
├── helm/
│   └── mcp-server/         # Helm chart for deployment into k8s
├── terraform/
│   ├── envs/
│   │   └── dev/            # Composition layer per environment
│   └── modules/
│       ├── bedrock_access/ # IAM + endpoint policy shape for Bedrock access
│       ├── observability_ro/# Read-only policy docs for CW/ELK style integrations
│       └── vpc_endpoints/  # Interface endpoints + SG rules
└── localsetup/             # k3d/minikube bootstrap guidance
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

## Current status/debug story (MCP service)

The app includes:

- `GET /healthz` for k8s probes.
- `GET /status` for effective runtime config and dependency readiness.
- `POST /tools/cluster-summary` placeholder for Kubernetes/observability synthesis.
- `POST /tools/bedrock-test` placeholder showing where Bedrock invoke wiring lives.

This gives a clean thread for tracing authentication, config, and backend reachability before adding full tool execution.

## Next steps

1. Flesh Terraform modules to your account/network patterns.
2. Add IRSA role and service account annotation in Helm values.
3. Implement AWS SDK v3 Bedrock client in `app/src/lib/bedrock.js`.
4. Add kubernetes + cloudwatch query adapters under `app/src/lib/`.
5. Add request-level correlation IDs and structured JSON logs.
