# Terraform layout

This folder is intentionally split into:

- `modules/` reusable primitives for IAM/policies/endpoints.
- `envs/dev/` environment composition and backend/provider wiring.

## Intentional outcomes

- Keep Bedrock access private (interface endpoint).
- Keep observability access read-only.
- Keep role assumptions explicit and auditable.
