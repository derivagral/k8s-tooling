variable "cluster_name" {
  type        = string
  description = "EKS cluster name, used to derive the OIDC provider"
}

variable "oidc_provider_arn" {
  type        = string
  description = "ARN of the EKS cluster OIDC provider (arn:aws:iam::<account>:oidc-provider/oidc.eks.<region>.amazonaws.com/id/<id>)"
}

variable "oidc_provider_url" {
  type        = string
  description = "OIDC provider URL without https:// prefix (oidc.eks.<region>.amazonaws.com/id/<id>)"
}

variable "namespace" {
  type        = string
  description = "Kubernetes namespace the service account lives in"
  default     = "mcp"
}

variable "service_account_name" {
  type        = string
  description = "Kubernetes service account name to bind"
  default     = "mcp-server"
}

variable "role_name_prefix" {
  type        = string
  description = "Prefix for IAM role names created by this module"
  default     = "mcp-irsa"
}

variable "policy_arns" {
  type        = list(string)
  description = "List of IAM policy ARNs to attach to the IRSA role"
  default     = []
}

variable "tags" {
  type        = map(string)
  description = "Tags to apply to all resources"
  default     = {}
}
