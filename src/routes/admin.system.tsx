import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useSettings } from "@/lib/settings-context";
import { HealthStatus } from "@/components/site/HealthStatus";
import { subscribeRecentErrors, type ErrorLogEntry } from "@/lib/error-log";

export const Route = createFileRoute("/admin/system")({
  component: SystemStatusPage,
});

function SystemStatusPage() {
  const { hasRole, loading, user } = useAuth();
  const { settings, updateSettings } = useSettings();
  const navigate = useNavigate();
  const [errors, setErrors] = useState<ErrorLogEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emergencyMsg, setEmergencyMsg] = useState(settings.emergencyMessage);

  useEffect(() => setEmergencyMsg(settings.emergencyMessage), [settings.emergencyMessage]);

  useEffect(() => {
    if (!loading && !hasRole("ceo", "admin")) navigate({ to: "/admin" });
  }, [loading, hasRole, navigate]);

  useEffect(() => {
    if (!hasRole("ceo", "admin")) return;
    return subscribeRecentErrors(setErrors, 30);
  }, [hasRole]);

  if (!hasRole("ceo", "admin")) return null;

  const isCeo = hasRole("ceo");

  const safe = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e: unknown) {
      const err = e as { code?: string; message?: string };
      setError(
        err.code === "permission-denied"
          ? "Nedostatečná oprávnění (jen CEO)."
          : err.message || "Operace selhala.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="font-display text-4xl mb-2">
          System <span className="text-gradient">Status</span>
        </h1>
        <p className="text-muted-foreground">
          Přihlášen jako <span className="font-mono">{user?.username}</span> ({user?.role})
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 text-destructive px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {/* HEALTH */}
      <HealthStatus />

      {/* KILL-SWITCH (CEO only) */}
      <div className={`glass-strong rounded-2xl p-6 ${settings.emergency ? "border border-destructive/40" : ""}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-xl flex items-center gap-2">
              <span>🛑</span> Nouzový režim (kill-switch)
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Tvrdě zablokuje web pro všechny návštěvníky i admina. Bypass má pouze CEO.
            </p>
          </div>
          <button
            disabled={busy || !isCeo}
            onClick={() => void safe(() => updateSettings({ emergency: !settings.emergency }))}
            className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition disabled:opacity-50 ${
              settings.emergency
                ? "bg-emerald-500 text-white"
                : "bg-destructive text-destructive-foreground"
            }`}
          >
            {busy ? "Pracuji…" : settings.emergency ? "Vypnout nouzový režim" : "AKTIVOVAT NOUZOVÝ REŽIM"}
          </button>
        </div>

        {!isCeo && (
          <div className="text-xs text-muted-foreground italic">Pouze CEO může přepínat tento toggle.</div>
        )}

        {isCeo && (
          <div className="mt-4">
            <label className="block text-xs font-mono uppercase tracking-widest mb-2 text-muted-foreground">
              Zpráva pro návštěvníky v nouzovém režimu
            </label>
            <textarea
              value={emergencyMsg}
              onChange={(e) => setEmergencyMsg(e.target.value)}
              rows={2}
              className="w-full bg-input/50 border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-destructive/50 transition resize-none"
            />
            <button
              disabled={busy}
              onClick={() => void safe(() => updateSettings({ emergencyMessage: emergencyMsg }))}
              className="mt-2 px-4 py-2 rounded-lg glass text-xs font-semibold hover:glow-blue transition disabled:opacity-50"
            >
              Uložit zprávu
            </button>
          </div>
        )}

        <div
          className={`mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-mono ${
            settings.emergency
              ? "bg-destructive/10 text-destructive border border-destructive/40"
              : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/40"
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${settings.emergency ? "bg-destructive animate-pulse" : "bg-emerald-400"}`} />
          {settings.emergency ? "AKTIVNÍ" : "Neaktivní"}
        </div>
      </div>

      {/* RECENT ERRORS */}
      <div className="glass-strong rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-xl">Poslední chyby</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Klient + SSR + server functions. Posledních {errors.length}.
            </p>
          </div>
        </div>

        {errors.length === 0 ? (
          <div className="text-sm text-muted-foreground py-8 text-center">
            🎉 Žádné chyby v posledních záznamech.
          </div>
        ) : (
          <div className="space-y-2 max-h-[480px] overflow-y-auto">
            {errors.map((e) => (
              <div key={e.id} className="rounded-lg border border-border/50 bg-background/30 p-3 text-sm">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${
                      e.source === "client"
                        ? "bg-blue-500/20 text-blue-300"
                        : e.source === "ssr"
                          ? "bg-purple-500/20 text-purple-300"
                          : e.source === "server-fn"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {e.source}
                  </span>
                  <span className="text-xs font-mono text-muted-foreground">
                    {e.createdAt ? new Date(e.createdAt).toLocaleString("cs-CZ") : "—"}
                  </span>
                </div>
                <div className="font-mono text-sm text-destructive break-all">{e.message}</div>
                {e.url && <div className="text-xs text-muted-foreground mt-1 truncate">{e.url}</div>}
                {e.correlationId && (
                  <div className="text-[10px] font-mono text-muted-foreground mt-1">
                    cid: {e.correlationId}
                  </div>
                )}
                {e.stack && (
                  <details className="mt-2">
                    <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground">
                      Stack trace
                    </summary>
                    <pre className="mt-1 text-[10px] font-mono text-muted-foreground whitespace-pre-wrap max-h-40 overflow-auto">
                      {e.stack}
                    </pre>
                  </details>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
