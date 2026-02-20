import * as k8s from "@kubernetes/client-node";

let _coreApi;
let _appsApi;

function loadClients() {
  if (_coreApi) return { core: _coreApi, apps: _appsApi };

  const kc = new k8s.KubeConfig();
  kc.loadFromDefault();

  _coreApi = kc.makeApiClient(k8s.CoreV1Api);
  _appsApi = kc.makeApiClient(k8s.AppsV1Api);
  return { core: _coreApi, apps: _appsApi };
}

/**
 * List namespaces visible to the service account.
 */
export async function listNamespaces() {
  const { core } = loadClients();
  const res = await core.listNamespace();
  return res.items.map((ns) => ({
    name: ns.metadata.name,
    status: ns.status?.phase,
    labels: ns.metadata.labels ?? {},
  }));
}

/**
 * Summarise pods in a namespace: name, phase, restarts, age.
 */
export async function listPods(namespace) {
  const { core } = loadClients();
  const res = await core.listNamespacedPod({ namespace });
  return res.items.map((pod) => {
    const container = pod.status?.containerStatuses?.[0];
    return {
      name: pod.metadata.name,
      phase: pod.status?.phase,
      restarts: container?.restartCount ?? 0,
      ready: container?.ready ?? false,
      startedAt: pod.status?.startTime,
    };
  });
}

/**
 * Summarise deployments in a namespace.
 */
export async function listDeployments(namespace) {
  const { apps } = loadClients();
  const res = await apps.listNamespacedDeployment({ namespace });
  return res.items.map((dep) => ({
    name: dep.metadata.name,
    replicas: dep.status?.replicas ?? 0,
    ready: dep.status?.readyReplicas ?? 0,
    updated: dep.status?.updatedReplicas ?? 0,
    available: dep.status?.availableReplicas ?? 0,
  }));
}

/**
 * Build a lightweight cluster summary across all namespaces.
 */
export async function clusterSummary() {
  const namespaces = await listNamespaces();
  const summary = { namespaceCount: namespaces.length, namespaces: [] };

  for (const ns of namespaces) {
    const pods = await listPods(ns.name);
    summary.namespaces.push({
      name: ns.name,
      podCount: pods.length,
      unhealthy: pods.filter((p) => p.phase !== "Running" && p.phase !== "Succeeded").length,
    });
  }

  return summary;
}
