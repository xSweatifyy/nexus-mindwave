import { createServerFn } from "@tanstack/react-start";
import { generateCorrelationId } from "./correlation";

export interface HealthCheck {
  ok: boolean;
  latencyMs: number;
  detail?: string;
}

export interface HealthReport {
  status: "ok" | "degraded" | "down";
  correlationId: string;
  timestamp: string;
  uptimeMs: number;
  runtime: { ssr: "ok"; region: string; cfRay: string | null };
  build: { time: string; mode: string };
  checks: { firebaseAuth: HealthCheck; firestore: HealthCheck };
}

const PROJECT_ID = "mindwave-cz";
const FIREBASE_API_KEY = "AIzaSyAIilw7zGFn4rLYO1Wh6xjMZKcEFN6nb4M";
const BUILD_TIME = new Date().toISOString();

async function timed(fn: () => Promise<Response>): Promise<HealthCheck> {
  const start = Date.now();
  try {
    const res = await fn();
    return {
      ok: res.ok,
      latencyMs: Date.now() - start,
      detail: `HTTP ${res.status}`,
    };
  } catch (e) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      detail: e instanceof Error ? e.message : "fetch failed",
    };
  }
}

export const getHealth = createServerFn({ method: "GET" }).handler(async (): Promise<HealthReport> => {
  const startedAt = Date.now();
  const correlationId = generateCorrelationId();

  const authCheck = await timed(() =>
    fetch(
      `https://identitytoolkit.googleapis.com/v1/projects/${PROJECT_ID}/config?key=${FIREBASE_API_KEY}`,
    ),
  );

  const firestoreCheck = await timed(async () => {
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/config/site`,
    );
    // 401/403/404 means service is reachable, just permission/missing doc
    if (res.status === 401 || res.status === 403 || res.status === 404) {
      return new Response(null, { status: 200 });
    }
    return res;
  });

  const okCount = [authCheck.ok, firestoreCheck.ok].filter(Boolean).length;
  const status: HealthReport["status"] = okCount === 2 ? "ok" : okCount === 0 ? "down" : "degraded";

  return {
    status,
    correlationId,
    timestamp: new Date().toISOString(),
    uptimeMs: Date.now() - startedAt,
    runtime: { ssr: "ok", region: "edge", cfRay: null },
    build: { time: BUILD_TIME, mode: process.env.NODE_ENV ?? "production" },
    checks: { firebaseAuth: authCheck, firestore: firestoreCheck },
  };
});
