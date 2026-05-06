import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useSettings } from "@/lib/settings-context";

export const Route = createFileRoute("/admin/stats")({
  component: StatsPage,
});

function StatsPage() {
  const { hasRole, ready } = useAuth();
  const { settings, updateSettings } = useSettings();
  const navigate = useNavigate();
  const [draft, setDraft] = useState(settings.stats);
  const [saved, setSaved] = useState(false);

  useEffect(() => setDraft(settings.stats), [settings.stats]);
  useEffect(() => { if (ready && !hasRole("ceo")) navigate({ to: "/admin" }); }, [ready, hasRole, navigate]);

  if (!hasRole("ceo")) return null;

  const save = async () => {
    await updateSettings({ stats: draft });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const fields: { key: keyof typeof draft; label: string }[] = [
    { key: "projects", label: "Projektů" },
    { key: "satisfaction", label: "Spokojenost" },
    { key: "support", label: "Podpora" },
    { key: "rating", label: "Hodnocení" },
  ];

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-4xl mb-2"><span className="text-gradient">Statistiky</span></h1>
      <p className="text-muted-foreground mb-6">Čísla zobrazená na hlavní stránce. Můžeš vepsat libovolnou hodnotu (např. "120+", "98%", "5★").</p>
      <div className="glass-strong rounded-2xl p-6 grid md:grid-cols-2 gap-4">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="block text-xs font-mono uppercase tracking-widest mb-2 text-muted-foreground">{f.label}</label>
            <input value={draft[f.key]} onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })} className="w-full bg-input/50 border border-border rounded-lg px-4 py-3" />
          </div>
        ))}
        <div className="md:col-span-2">
          <button onClick={save} className="px-6 py-3 rounded-xl bg-[var(--gradient-hero)] font-semibold text-primary-foreground glow-blue">{saved ? "✓ Uloženo" : "Uložit"}</button>
        </div>
      </div>
    </div>
  );
}
