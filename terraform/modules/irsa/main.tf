# IRSA (IAM Roles for Service Accounts) binding.
#
# Creates an IAM role whose trust policy is scoped to a single
# Kubernetes service account via the EKS OIDC provider.  Attach
# additional managed or inline policies through var.policy_arns.

resource "aws_iam_role" "this" {
  name = "${var.role_name_prefix}-${var.namespace}-${var.service_account_name}"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Principal = {
        Federated = var.oidc_provider_arn
      }
      Action = "sts:AssumeRoleWithWebIdentity"
      Condition = {
        StringEquals = {
          "${var.oidc_provider_url}:sub" = "system:serviceaccount:${var.namespace}:${var.service_account_name}"
          "${var.oidc_provider_url}:aud" = "sts.amazonaws.com"
        }
      }
    }]
  })

  tags = merge(var.tags, {
    "eks:cluster"         = var.cluster_name
    "k8s:namespace"       = var.namespace
    "k8s:service-account" = var.service_account_name
  })
}

resource "aws_iam_role_policy_attachment" "attached" {
  count      = length(var.policy_arns)
  role       = aws_iam_role.this.name
  policy_arn = var.policy_arns[count.index]
}
