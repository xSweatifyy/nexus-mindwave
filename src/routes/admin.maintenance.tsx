import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useSettings } from "@/lib/settings-context";
import type { SiteSettings } from "@/lib/firebase";

export const Route = createFileRoute("/admin/maintenance")({
  component: MaintenancePage,
});

function MaintenancePage() {
  const { hasRole, loading, user } = useAuth();
  const { settings, updateSettings } = useSettings();
  const navigate = useNavigate();
  const [msg, setMsg] = useState(settings.maintenanceMessage);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => setMsg(settings.maintenanceMessage), [settings.maintenanceMessage]);
  useEffect(() => {
    if (!loading && !hasRole("ceo")) navigate({ to: "/admin" });
  }, [loading, hasRole, navigate]);

  if (!hasRole("ceo")) return null;

  const safeUpdate = async (patch: Partial<SiteSettings>) => {
    setBusy(true);
    setError(null);
    try {
      await updateSettings(patch);
      setSavedAt(Date.now());
    } catch (e: unknown) {
      const err = e as { code?: string; message?: string };
      setError(
        err.code === "permission-denied"
          ? "Nedostatečná oprávnění. Ověř, že máš v Firestore roli 'ceo' a že jsou nahrané security rules."
          : err.message || "Uložení selhalo.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-4xl mb-2"><span className="text-gradient">Údržba</span></h1>
      <p className="text-muted-foreground mb-2">Pouze CEO. Pokud zapneš, návštěvníci uvidí maintenance stránku. Admini bypassují.</p>
      <p className="text-xs text-muted-foreground mb-8">
        Přihlášen jako: <span className="font-mono">{user?.username}</span> (role: <span className="font-mono">{user?.role}</span>)
      </p>

      {error && (
        <div className="mb-6 rounded-xl border border-destructive/40 bg-destructive/10 text-destructive px-4 py-3 text-sm">
          {error}
        </div>
      )}
      {savedAt && !error && (
        <div className="mb-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 px-4 py-3 text-sm">
          ✓ Uloženo
        </div>
      )}

      <div className="glass-strong rounded-2xl p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="font-display text-xl">Maintenance mode</div>
            <div className="text-sm text-muted-foreground mt-1">
              Aktuálně: {settings.maintenance ? "🔴 ZAPNUTO" : "🟢 VYPNUTO"}
            </div>
          </div>
          <button
            disabled={busy}
            onClick={() => safeUpdate({ maintenance: !settings.maintenance })}
            className={`px-6 py-3 rounded-xl font-semibold transition disabled:opacity-50 ${
              settings.maintenance
                ? "bg-destructive text-destructive-foreground"
                : "bg-[var(--gradient-hero)] text-primary-foreground glow-blue"
            }`}
          >
            {busy ? "Ukládám…" : settings.maintenance ? "Vypnout údržbu" : "Zapnout údržbu"}
          </button>
        </div>

        <div>
          <label className="block text-xs font-mono uppercase tracking-widest mb-2 text-muted-foreground">
            Zpráva pro návštěvníky
          </label>
          <textarea
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            rows={3}
            className="w-full bg-input/50 border border-border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-[var(--neon-blue)] transition resize-none"
          />
          <button
            disabled={busy}
            onClick={() => safeUpdate({ maintenanceMessage: msg })}
            className="mt-3 px-5 py-2.5 rounded-lg glass-strong font-semibold text-sm hover:glow-blue transition disabled:opacity-50"
          >
            Uložit zprávu
          </button>
        </div>
      </div>
    </div>
  );
}
