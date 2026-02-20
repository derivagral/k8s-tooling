import {
  BedrockRuntimeClient,
  InvokeModelCommand,
} from "@aws-sdk/client-bedrock-runtime";

let _client;

function getClient(region) {
  if (!_client) {
    _client = new BedrockRuntimeClient({ region });
  }
  return _client;
}

/**
 * Invoke a Claude model on Bedrock with a simple messages payload.
 *
 * @param {object}   config
 * @param {string}   config.awsRegion
 * @param {string}   config.bedrockModelId
 * @param {object[]} messages        - [{ role, content }]
 * @param {number}   [maxTokens=256]
 * @returns {Promise<object>}        - parsed model response
 */
export async function invokeModel(config, messages, maxTokens = 256) {
  const client = getClient(config.awsRegion);

  const body = JSON.stringify({
    anthropic_version: "bedrock-2023-05-31",
    max_tokens: maxTokens,
    messages,
  });

  const res = await client.send(
    new InvokeModelCommand({
      modelId: config.bedrockModelId,
      contentType: "application/json",
      accept: "application/json",
      body,
    }),
  );

  return JSON.parse(new TextDecoder().decode(res.body));
}

/**
 * Lightweight smoke test: attempt a trivial invoke and report status.
 */
export async function runBedrockSmokeTest(config) {
  try {
    const result = await invokeModel(
      config,
      [{ role: "user", content: "Reply with the word OK and nothing else." }],
      16,
    );

    return {
      ready: true,
      message: "Bedrock invoke succeeded",
      region: config.awsRegion,
      modelId: config.bedrockModelId,
      stopReason: result.stop_reason,
    };
  } catch (err) {
    return {
      ready: false,
      message: `Bedrock invoke failed: ${err.name ?? "Unknown"} — ${err.message}`,
      region: config.awsRegion,
      modelId: config.bedrockModelId,
    };
  }
}
