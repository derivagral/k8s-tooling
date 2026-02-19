# Local setup options

## Recommended default: k3d

k3d is fast and lightweight for chart and app iteration.

```bash
k3d cluster create mcp-dev --agents 1 --port "8080:30080@loadbalancer"
helm upgrade --install mcp-server ./helm/mcp-server -n mcp --create-namespace
```

## Alternative: minikube

Use minikube if your team already has scripts/tooling around it.

```bash
minikube start --cpus=4 --memory=8192
helm upgrade --install mcp-server ./helm/mcp-server -n mcp --create-namespace
```

## When you must use EKS instead

Use EKS for any test that validates:

- IAM role assumption behavior (IRSA and trust boundaries).
- PrivateLink endpoint routing and endpoint policy behavior.
- Real account-level CloudWatch permissions and query controls.
