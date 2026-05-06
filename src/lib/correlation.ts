/**
 * Correlation ID utilities — generates a unique ID per request/page load
 * so server, client and Sentry events can be cross-referenced.
 */

export function generateCorrelationId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `cid-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

let clientCorrelationId: string | null = null;

export function getClientCorrelationId(): string {
  if (typeof window === "undefined") return "ssr";
  if (!clientCorrelationId) {
    clientCorrelationId = generateCorrelationId();
  }
  return clientCorrelationId;
}

export const CORRELATION_HEADER = "x-correlation-id";
