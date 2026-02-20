variable "role_name" {
  type = string
}

variable "log_group_prefixes" {
  type        = list(string)
  description = "CloudWatch log group ARN prefixes to scope read access (use [\"*\"] for all)"
  default     = ["*"]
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

resource "aws_iam_policy" "readonly_observability" {
  name        = "${var.role_name}-readonly-observability"
  description = "Read-only CloudWatch metrics, logs, and Logs Insights query access"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "CloudWatchMetricsReadOnly"
        Effect = "Allow"
        Action = [
          "cloudwatch:GetMetricData",
          "cloudwatch:GetMetricStatistics",
          "cloudwatch:ListMetrics",
          "cloudwatch:DescribeAlarms",
          "cloudwatch:GetDashboard",
          "cloudwatch:ListDashboards"
        ]
        Resource = "*"
      },
      {
        Sid    = "CloudWatchLogsReadOnly"
        Effect = "Allow"
        Action = [
          "logs:DescribeLogGroups",
          "logs:DescribeLogStreams",
          "logs:GetLogEvents",
          "logs:FilterLogEvents",
          "logs:StartQuery",
          "logs:StopQuery",
          "logs:GetQueryResults",
          "logs:DescribeQueries"
        ]
        Resource = "*"
      },
      {
        Sid    = "XRayReadOnly"
        Effect = "Allow"
        Action = [
          "xray:GetTraceSummaries",
          "xray:BatchGetTraces",
          "xray:GetServiceGraph"
        ]
        Resource = "*"
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "readonly_observability" {
  role       = aws_iam_role.this.name
  policy_arn = aws_iam_policy.readonly_observability.arn
}

output "role_arn" {
  value = aws_iam_role.this.arn
}

output "role_name" {
  value = aws_iam_role.this.name
}

output "policy_arn" {
  description = "Managed policy ARN for read-only observability — attach to IRSA role"
  value       = aws_iam_policy.readonly_observability.arn
}
