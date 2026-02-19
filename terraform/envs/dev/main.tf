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
