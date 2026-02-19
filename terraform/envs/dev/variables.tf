variable "aws_region" {
  type        = string
  description = "AWS region for deployment"
  default     = "us-east-1"
}

variable "vpc_id" {
  type        = string
  description = "Target VPC ID"
}

variable "private_subnet_ids" {
  type        = list(string)
  description = "Private subnet IDs used for interface endpoints"
}

variable "bedrock_role_name" {
  type        = string
  description = "IAM role name for Bedrock invocation"
  default     = "mcp-bedrock-readonly"
}

variable "bedrock_model_id" {
  type        = string
  description = "Model ID allowed by policy"
  default     = "anthropic.claude-3-5-sonnet-20241022-v2:0"
}

variable "observability_role_name" {
  type        = string
  description = "IAM role name for read-only observability"
  default     = "mcp-observability-readonly"
}
