/**
 * Error log writer (Firestore). Used by both client and SSR error handlers
 * to populate the System Status panel in /admin.
 *
 * Errors are best-effort — never throws.
 */
import { addDoc, collection, limit, onSnapshot, orderBy, query, serverTimestamp } from "firebase/firestore";
import { db, auth } from "./firebase";

export interface ErrorLogEntry {
  id: string;
  message: string;
  source: "client" | "ssr" | "server-fn" | "unknown";
  url?: string;
  stack?: string;
  correlationId?: string;
  userAgent?: string;
  username?: string;
  createdAt?: number;
}

const COLLECTION = "errorLogs";

interface RecordInput {
  message: string;
  source: ErrorLogEntry["source"];
  url?: string;
  stack?: string;
  correlationId?: string;
  userAgent?: string;
  username?: string;
}

export async function recordError(input: RecordInput) {
  // Firestore rules restrict errorLogs writes to authenticated users to
  // prevent anonymous flooding. Skip silently when not signed in.
  if (!auth.currentUser) return;
  try {
    await addDoc(collection(db, COLLECTION), {
      message: input.message.slice(0, 2000),
      source: input.source,
      url: input.url ?? null,
      stack: input.stack?.slice(0, 4000) ?? null,
      correlationId: input.correlationId ?? null,
      userAgent: input.userAgent ?? null,
      username: input.username ?? auth.currentUser.email ?? null,
      createdAt: serverTimestamp(),
    });
  } catch {
    // never throw from logger
  }
}

export function subscribeRecentErrors(
  callback: (entries: ErrorLogEntry[]) => void,
  count = 25,
) {
  const q = query(collection(db, COLLECTION), orderBy("createdAt", "desc"), limit(count));
  return onSnapshot(
    q,
    (snap) => {
      const entries: ErrorLogEntry[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        const raw = data.createdAt as { toMillis?: () => number } | number | null | undefined;
        let ts: number | undefined;
        if (raw && typeof raw === "object" && typeof raw.toMillis === "function") ts = raw.toMillis();
        else if (typeof raw === "number") ts = raw;
        return {
          id: d.id,
          message: typeof data.message === "string" ? data.message : "(no message)",
          source: (data.source as ErrorLogEntry["source"]) ?? "unknown",
          url: typeof data.url === "string" ? data.url : undefined,
          stack: typeof data.stack === "string" ? data.stack : undefined,
          correlationId: typeof data.correlationId === "string" ? data.correlationId : undefined,
          userAgent: typeof data.userAgent === "string" ? data.userAgent : undefined,
          username: typeof data.username === "string" ? data.username : undefined,
          createdAt: ts,
        };
      });
      callback(entries);
    },
    () => callback([]),
  );
}
