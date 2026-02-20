# Local setup options

## Prerequisites

Install the required CLI tools. On macOS with Homebrew:

```bash
brew install k3d kubectl helm
```

On Linux (Ubuntu/Debian):

```bash
# k3d
curl -s https://raw.githubusercontent.com/k3d-io/k3d/main/install.sh | bash

# kubectl
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
chmod +x kubectl && sudo mv kubectl /usr/local/bin/

# helm
curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash
```

Docker (or a compatible runtime like Rancher Desktop / Colima) must be running.

## Recommended default: k3d

k3d is fast and lightweight for chart and app iteration.

```bash
# Create cluster
k3d cluster create mcp-dev --agents 1 --port "8080:30080@loadbalancer"

# Build and import the image into k3d
docker build -t k8s-tooling/mcp-server:latest .
k3d image import k8s-tooling/mcp-server:latest -c mcp-dev

# Deploy
helm upgrade --install mcp-server ./helm/mcp-server -n mcp --create-namespace

# Verify
kubectl -n mcp get pods
kubectl -n mcp port-forward svc/mcp-server 8080:8080
curl http://localhost:8080/healthz
```

## Alternative: minikube

Use minikube if your team already has scripts/tooling around it.

```bash
minikube start --cpus=4 --memory=8192
eval $(minikube docker-env)
docker build -t k8s-tooling/mcp-server:latest .
helm upgrade --install mcp-server ./helm/mcp-server -n mcp --create-namespace
```

## Running the app locally (no cluster)

For fast iteration on the MCP service without any cluster:

```bash
cd app
npm install
npm run dev
# App is at http://localhost:8080
```

This works for developing routes and testing Bedrock connectivity. The
kubernetes adapter calls will fail without a kubeconfig, but the health,
status, and CloudWatch/Bedrock endpoints will work.

## When you must use EKS instead

Use EKS for any test that validates:

- IAM role assumption behavior (IRSA and trust boundaries).
- PrivateLink endpoint routing and endpoint policy behavior.
- Real account-level CloudWatch permissions and query controls.

When deploying to EKS with IRSA, set the service account annotation:

```bash
helm upgrade --install mcp-server ./helm/mcp-server -n mcp --create-namespace \
  --set serviceAccount.annotations."eks\.amazonaws\.com/role-arn"="arn:aws:iam::<ACCOUNT>:role/mcp-irsa-mcp-mcp-server"
```
