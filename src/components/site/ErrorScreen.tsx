/**
 * Custom error component used by router.defaultErrorComponent and per-route
 * errorComponent. Logs to Firestore + Sentry, surfaces correlation ID,
 * gives the user a clear retry path.
 */
import { useEffect, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { recordError } from "@/lib/error-log";
import { captureClientError } from "@/lib/sentry";
import { getClientCorrelationId } from "@/lib/correlation";

interface Props {
  error: Error;
  reset: () => void;
  source?: "ssr" | "client";
}

export function ErrorScreen({ error, reset, source = "client" }: Props) {
  const router = useRouter();
  const [retrying, setRetrying] = useState(false);
  const correlationId = getClientCorrelationId();

  useEffect(() => {
    captureClientError(error, { source, correlationId });
    void recordError({
      message: error.message || "Unknown error",
      source,
      url: typeof window !== "undefined" ? window.location.href : undefined,
      stack: error.stack,
      correlationId,
      userAgent: typeof navigator !== "undefined" ? navigator.userAgent : undefined,
    });
  }, [error, source, correlationId]);

  const retry = async () => {
    setRetrying(true);
    try {
      await router.invalidate();
      reset();
    } finally {
      setRetrying(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center grid-bg px-6">
      <div className="max-w-xl w-full glass-strong rounded-2xl p-10 border border-destructive/30 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-destructive/15 flex items-center justify-center text-4xl">
          ⚠️
        </div>
        <h1 className="font-display text-3xl mb-3 text-gradient">Něco se pokazilo</h1>
        <p className="text-muted-foreground mb-1">
          Při zpracování požadavku došlo k vnitřní chybě (HTTP 500).
        </p>
        <p className="text-sm text-muted-foreground mb-6">
          Zkus prosím stránku načíst znovu. Pokud to bude pokračovat, použij correlation ID níže pro nahlášení.
        </p>

        <div className="rounded-lg bg-background/50 border border-border/50 px-4 py-3 mb-6 text-left">
          <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-1">
            Correlation ID
          </div>
          <div className="font-mono text-sm break-all">{correlationId}</div>
          {error.message && (
            <>
              <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mt-3 mb-1">
                Detail
              </div>
              <div className="font-mono text-xs text-destructive break-all max-h-24 overflow-auto">
                {error.message}
              </div>
            </>
          )}
        </div>

        <div className="flex items-center justify-center gap-3 flex-wrap">
          <button
            onClick={retry}
            disabled={retrying}
            className="px-5 py-2.5 rounded-xl bg-[var(--gradient-hero)] text-primary-foreground font-semibold text-sm hover:glow-blue transition disabled:opacity-50"
          >
            {retrying ? "Načítám…" : "🔄 Zkusit znovu"}
          </button>
          <button
            onClick={() => {
              if (typeof window !== "undefined") window.location.reload();
            }}
            className="px-5 py-2.5 rounded-xl glass font-semibold text-sm hover:bg-secondary/50 transition"
          >
            Tvrdé znovunačtení
          </button>
          <a
            href="/"
            className="px-5 py-2.5 rounded-xl glass font-semibold text-sm hover:bg-secondary/50 transition"
          >
            Domů
          </a>
          <a
            href="/status"
            className="px-5 py-2.5 rounded-xl glass font-semibold text-sm hover:bg-secondary/50 transition"
          >
            Stav systému
          </a>
        </div>
      </div>
    </div>
  );
}
