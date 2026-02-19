export async function runBedrockSmokeTest(config) {
  return {
    ready: false,
    message:
      "Bedrock smoke test is not wired yet. Add AWS SDK v3 Bedrock Runtime invocation here.",
    region: config.awsRegion,
    modelId: config.bedrockModelId
  };
}
