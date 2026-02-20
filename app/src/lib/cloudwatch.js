import {
  CloudWatchLogsClient,
  StartQueryCommand,
  GetQueryResultsCommand,
  DescribeLogGroupsCommand,
} from "@aws-sdk/client-cloudwatch-logs";
import {
  CloudWatchClient,
  GetMetricDataCommand,
} from "@aws-sdk/client-cloudwatch";

/**
 * Create regional CloudWatch clients.  Credentials are picked up from
 * the environment / IRSA projected token automatically.
 */
function makeClients(region) {
  return {
    logs: new CloudWatchLogsClient({ region }),
    metrics: new CloudWatchClient({ region }),
  };
}

/**
 * List available log groups (optionally filtered by prefix).
 */
export async function listLogGroups(region, prefix) {
  const { logs } = makeClients(region);
  const params = {};
  if (prefix) params.logGroupNamePrefix = prefix;

  const res = await logs.send(new DescribeLogGroupsCommand(params));
  return (res.logGroups ?? []).map((lg) => ({
    name: lg.logGroupName,
    storedBytes: lg.storedBytes,
    retentionDays: lg.retentionInDays,
  }));
}

/**
 * Run a CloudWatch Logs Insights query and poll for results.
 *
 * @param {string} region
 * @param {string[]} logGroupNames
 * @param {string} queryString  - CW Insights query syntax
 * @param {number} startTime    - epoch seconds
 * @param {number} endTime      - epoch seconds
 * @param {number} [limit=100]
 * @returns {Promise<object[]>}
 */
export async function runInsightsQuery(
  region,
  logGroupNames,
  queryString,
  startTime,
  endTime,
  limit = 100,
) {
  const { logs } = makeClients(region);

  const startRes = await logs.send(
    new StartQueryCommand({
      logGroupNames,
      queryString,
      startTime,
      endTime,
      limit,
    }),
  );

  const queryId = startRes.queryId;

  // Poll until complete (Insights queries are async).
  let status = "Running";
  let results = [];

  while (status === "Running" || status === "Scheduled") {
    await new Promise((r) => setTimeout(r, 1000));

    const poll = await logs.send(
      new GetQueryResultsCommand({ queryId }),
    );
    status = poll.status;
    results = poll.results ?? [];
  }

  // Flatten the field/value pairs into plain objects.
  return results.map((row) =>
    Object.fromEntries(row.map((f) => [f.field, f.value])),
  );
}

/**
 * Fetch metric data points.
 *
 * @param {string} region
 * @param {object[]} metricQueries - array of CloudWatch MetricDataQuery objects
 * @param {Date} startTime
 * @param {Date} endTime
 */
export async function getMetricData(region, metricQueries, startTime, endTime) {
  const { metrics } = makeClients(region);

  const res = await metrics.send(
    new GetMetricDataCommand({
      MetricDataQueries: metricQueries,
      StartTime: startTime,
      EndTime: endTime,
    }),
  );

  return (res.MetricDataResults ?? []).map((r) => ({
    id: r.Id,
    label: r.Label,
    timestamps: r.Timestamps,
    values: r.Values,
  }));
}
