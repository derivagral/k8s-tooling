variable "role_name" {
  type = string
}

variable "bedrock_model_id" {
  type = string
}

# Standalone IAM role kept for non-IRSA use (e.g. EC2-based dev).
# When using IRSA, attach the policy below to the IRSA role instead.
resource "aws_iam_role" "this" {
  name = var.role_name

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "ec2.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_policy" "bedrock_invoke" {
  name        = "${var.role_name}-bedrock-invoke"
  description = "Allow InvokeModel on a specific Bedrock model"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = [
        "bedrock:InvokeModel",
        "bedrock:InvokeModelWithResponseStream"
      ]
      Resource = "arn:aws:bedrock:*::foundation-model/${var.bedrock_model_id}"
    }]
  })
}

resource "aws_iam_role_policy_attachment" "bedrock_invoke" {
  role       = aws_iam_role.this.name
  policy_arn = aws_iam_policy.bedrock_invoke.arn
}

output "role_arn" {
  value = aws_iam_role.this.arn
}

output "role_name" {
  value = aws_iam_role.this.name
}

output "policy_arn" {
  description = "Managed policy ARN for Bedrock invoke — attach to IRSA role"
  value       = aws_iam_policy.bedrock_invoke.arn
}
