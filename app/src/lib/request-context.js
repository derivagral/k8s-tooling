import { randomUUID } from "node:crypto";

const HEADER = "x-request-id";

/**
 * Fastify plugin that sets a correlation / request ID on every request.
 *
 * - If the caller supplies an X-Request-Id header it is reused (useful for
 *   tracing across MCP tool invocations).
 * - Otherwise a new UUIDv4 is generated.
 * - The ID is attached to `request.requestId`, included in reply headers,
 *   and added to the Fastify logger context so every log line carries it.
 */
export async function requestContextPlugin(fastify) {
  fastify.decorateRequest("requestId", "");

  fastify.addHook("onRequest", async (request, reply) => {
    const id = request.headers[HEADER] || randomUUID();
    request.requestId = id;

    // Enrich the per-request pino child logger with the correlation ID.
    request.log = request.log.child({ requestId: id });

    reply.header(HEADER, id);
  });
}
