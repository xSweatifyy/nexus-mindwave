import { useEffect, useState } from "react";
import { getHealth, type HealthReport } from "@/lib/health.functions";

interface Props {
  refreshMs?: number;
  compact?: boolean;
}

export function HealthStatus({ refreshMs = 30_000, compact = false }: Props) {
  const [report, setReport] = useState<HealthReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setError(null);
    try {
      const r = await getHealth();
      setReport(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Health check failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), refreshMs);
    return () => clearInterval(id);
  }, [refreshMs]);

  const statusColor =
    report?.status === "ok"
      ? "text-emerald-400 border-emerald-500/40 bg-emerald-500/10"
      : report?.status === "degraded"
        ? "text-amber-400 border-amber-500/40 bg-amber-500/10"
        : "text-destructive border-destructive/40 bg-destructive/10";

  const dot =
    report?.status === "ok" ? "bg-emerald-400" : report?.status === "degraded" ? "bg-amber-400" : "bg-destructive";

  if (compact) {
    return (
      <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-mono ${statusColor}`}>
        <span className={`w-2 h-2 rounded-full ${dot} ${report?.status === "ok" ? "animate-pulse" : ""}`} />
        {loading ? "Kontrola…" : report ? `Server ${report.status.toUpperCase()}` : "Nedostupné"}
      </div>
    );
  }

  return (
    <div className="glass-strong rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-xl">Stav serveru</h3>
        <button
          onClick={() => void load()}
          className="text-xs font-mono uppercase tracking-widest px-3 py-1.5 rounded-lg glass hover:glow-blue transition"
        >
          Obnovit
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      {loading && !report ? (
        <div className="text-sm text-muted-foreground">Načítám health check…</div>
      ) : report ? (
        <div className="space-y-3">
          <div className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${statusColor}`}>
            <span className={`w-3 h-3 rounded-full ${dot}`} />
            <div>
              <div className="font-display text-lg">Stav: {report.status.toUpperCase()}</div>
              <div className="text-xs font-mono opacity-80">{report.timestamp}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <CheckRow label="SSR runtime" ok={true} detail={`${report.runtime.region}`} />
            <CheckRow
              label="Firebase Auth"
              ok={report.checks.firebaseAuth.ok}
              detail={`${report.checks.firebaseAuth.latencyMs}ms · ${report.checks.firebaseAuth.detail ?? ""}`}
            />
            <CheckRow
              label="Firestore"
              ok={report.checks.firestore.ok}
              detail={`${report.checks.firestore.latencyMs}ms · ${report.checks.firestore.detail ?? ""}`}
            />
            <CheckRow label="Build" ok={true} detail={new Date(report.build.time).toLocaleString("cs-CZ")} />
          </div>

          <div className="text-xs font-mono text-muted-foreground pt-2 border-t border-border/30">
            correlation_id: <span className="text-foreground">{report.correlationId}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function CheckRow({ label, ok, detail }: { label: string; ok: boolean; detail: string }) {
  return (
    <div className="rounded-lg border border-border/50 bg-background/30 px-3 py-2">
      <div className="flex items-center gap-2 text-sm">
        <span className={`w-2 h-2 rounded-full ${ok ? "bg-emerald-400" : "bg-destructive"}`} />
        <span className="font-medium">{label}</span>
      </div>
      <div className="text-xs font-mono text-muted-foreground mt-1 truncate">{detail}</div>
    </div>
  );
}
