export function loadConfig() {
  return {
    nodeEnv: process.env.NODE_ENV ?? "development",
    port: Number(process.env.PORT ?? 8080),
    awsRegion: process.env.AWS_REGION ?? "us-east-1",
    clusterName: process.env.CLUSTER_NAME ?? "unknown",
    bedrockModelId:
      process.env.BEDROCK_MODEL_ID ?? "anthropic.claude-3-5-sonnet-20241022-v2:0",
    readOnlyMode: (process.env.READ_ONLY_MODE ?? "true").toLowerCase() === "true"
  };
}
