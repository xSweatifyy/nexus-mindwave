/**
 * Lightweight Sentry init for browser. Uses dynamic import so @sentry/react
 * never lands in the SSR bundle (the import-protection plugin flags it).
 * Safe no-op when VITE_SENTRY_DSN is not set or when running on the server.
 */
import { getClientCorrelationId } from "./correlation";

let initialized = false;
type SentryModule = typeof import("@sentry/react");
let sentryPromise: Promise<SentryModule | null> | null = null;

function loadSentry(): Promise<SentryModule | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  const dsn = import.meta.env.VITE_SENTRY_DSN as string | undefined;
  if (!dsn) return Promise.resolve(null);
  if (!sentryPromise) {
    sentryPromise = import("@sentry/react").catch(() => null);
  }
  return sentryPromise;
}

export function initSentryClient() {
  if (initialized || typeof window === "undefined") return;
  const dsn = import.meta.env.VITE_SENTRY_DSN as string | undefined;
  if (!dsn) return;
  initialized = true;
  void loadSentry().then((Sentry) => {
    if (!Sentry) return;
    Sentry.init({
      dsn,
      tracesSampleRate: 0.1,
      replaysSessionSampleRate: 0,
      replaysOnErrorSampleRate: 0,
      environment: import.meta.env.MODE,
      initialScope: {
        tags: { correlation_id: getClientCorrelationId(), runtime: "browser" },
      },
    });
  });
}

export function captureClientError(error: unknown, extra?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  void loadSentry().then((Sentry) => {
    if (!Sentry) return;
    try {
      Sentry.captureException(error, {
        tags: { correlation_id: getClientCorrelationId() },
        extra,
      });
    } catch {
      /* noop */
    }
  });
}
