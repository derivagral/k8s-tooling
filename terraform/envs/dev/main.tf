terraform {
  required_version = ">= 1.8.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

module "vpc_endpoints" {
  source = "../../modules/vpc_endpoints"

  vpc_id             = var.vpc_id
  private_subnet_ids = var.private_subnet_ids
}

module "bedrock_access" {
  source = "../../modules/bedrock_access"

  role_name        = var.bedrock_role_name
  bedrock_model_id = var.bedrock_model_id
}

module "observability_ro" {
  source = "../../modules/observability_ro"

  role_name = var.observability_role_name
}

# IRSA role — single role bound to the MCP service account, with
# both Bedrock and observability policies attached.
module "irsa" {
  source = "../../modules/irsa"

  cluster_name         = var.eks_cluster_name
  oidc_provider_arn    = var.eks_oidc_provider_arn
  oidc_provider_url    = var.eks_oidc_provider_url
  namespace            = var.mcp_namespace
  service_account_name = var.mcp_service_account

  policy_arns = [
    module.bedrock_access.policy_arn,
    module.observability_ro.policy_arn,
  ]
}

output "irsa_role_arn" {
  description = "Role ARN to set as eks.amazonaws.com/role-arn annotation on the k8s service account"
  value       = module.irsa.role_arn
}
