import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useSettings } from "@/lib/settings-context";

export const Route = createFileRoute("/admin/content")({
  component: ContentEditor,
});

function ContentEditor() {
  const { hasRole, loading } = useAuth();
  const { settings, updateSettings } = useSettings();
  const navigate = useNavigate();
  const [draft, setDraft] = useState(settings.content);
  const [saved, setSaved] = useState(false);

  useEffect(() => setDraft(settings.content), [settings.content]);
  useEffect(() => {
    if (!loading && !hasRole("ceo", "admin")) navigate({ to: "/admin" });
  }, [loading, hasRole, navigate]);

  const save = async () => {
    await updateSettings({ content: draft });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const fields: { key: keyof typeof draft; label: string; multiline?: boolean }[] = [
    { key: "heroBadge", label: "Hero — badge (např. ✦ DIGITAL CRAFT STUDIO)" },
    { key: "heroTitle", label: "Hero — titulek" },
    { key: "heroSubtitle", label: "Hero — podtitulek", multiline: true },
    { key: "heroCta", label: "Hero — CTA tlačítko" },
    { key: "servicesIntro", label: "Služby — intro text", multiline: true },
    { key: "aboutText", label: "O nás — hlavní text", multiline: true },
    { key: "aboutPhilosophyTitle", label: "O nás — titulek filozofie" },
    { key: "aboutPhilosophyText", label: "O nás — text filozofie", multiline: true },
    { key: "contactEmail", label: "Kontaktní email" },
    { key: "footerTagline", label: "Footer — tagline" },
  ];

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-4xl mb-2"><span className="text-gradient">Obsah</span> webu</h1>
      <p className="text-muted-foreground mb-8">Editace v real-time. Změny se okamžitě promítnou do veřejného webu.</p>
      <div className="glass-strong rounded-2xl p-8 space-y-5">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="block text-xs font-mono uppercase tracking-widest mb-2 text-muted-foreground">{f.label}</label>
            {f.multiline ? (
              <textarea
                value={draft[f.key]}
                onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
                rows={3}
                className="w-full bg-input/50 border border-border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-[var(--neon-blue)] transition resize-none"
              />
            ) : (
              <input
                value={draft[f.key]}
                onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
                className="w-full bg-input/50 border border-border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-[var(--neon-blue)] transition"
              />
            )}
          </div>
        ))}
        <button
          onClick={save}
          className="px-6 py-3 rounded-xl bg-[var(--gradient-hero)] font-semibold text-primary-foreground glow-blue hover:scale-[1.02] transition"
        >
          {saved ? "✓ Uloženo" : "Uložit změny"}
        </button>
      </div>
    </div>
  );
}
