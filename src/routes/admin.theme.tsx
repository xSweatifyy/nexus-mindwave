import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { useSettings } from "@/lib/settings-context";

export const Route = createFileRoute("/admin/theme")({
  component: ThemeEditor,
});

function ThemeEditor() {
  const { hasRole, loading } = useAuth();
  const { settings, updateSettings } = useSettings();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !hasRole("ceo", "admin")) navigate({ to: "/admin" });
  }, [loading, hasRole, navigate]);

  const setHue = (key: "primaryHue" | "accentHue" | "purpleHue", value: number) => {
    void updateSettings({ theme: { ...settings.theme, [key]: value } });
  };

  const sliders = [
    { key: "primaryHue" as const, label: "Primární neon (hue)" },
    { key: "purpleHue" as const, label: "Fialový akcent (hue)" },
    { key: "accentHue" as const, label: "Tyrkysový akcent (hue)" },
  ];

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-4xl mb-2"><span className="text-gradient">Téma</span> &amp; barvy</h1>
      <p className="text-muted-foreground mb-8">Posunutím slideru se barva okamžitě změní v celém webu — pro všechny návštěvníky.</p>

      <div className="glass-strong rounded-2xl p-8 space-y-8">
        {sliders.map((s) => (
          <div key={s.key}>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium">{s.label}</label>
              <span className="font-mono text-sm text-[var(--neon-cyan)]">{settings.theme[s.key]}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              value={settings.theme[s.key]}
              onChange={(e) => setHue(s.key, Number(e.target.value))}
              className="w-full accent-[var(--neon-blue)]"
            />
            <div className="mt-2 h-3 rounded-full" style={{ background: `oklch(0.7 0.22 ${settings.theme[s.key]})` }} />
          </div>
        ))}

        <div className="pt-6 border-t border-border/50">
          <div className="text-xs font-mono uppercase tracking-widest mb-3 text-muted-foreground">Náhled</div>
          <div className="h-32 rounded-2xl bg-[var(--gradient-hero)] glow-blue flex items-center justify-center font-display text-2xl text-white drop-shadow-lg">
            MINDWAVE
          </div>
        </div>
      </div>
    </div>
  );
}
