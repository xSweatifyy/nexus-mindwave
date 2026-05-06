import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth-context";
import { useSettings } from "@/lib/settings-context";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const { user } = useAuth();
  const { settings } = useSettings();
  if (!user) return null;

  const cards = [
    { label: "Status webu", value: settings.maintenance ? "🔴 Údržba" : "🟢 Online" },
    { label: "Tvoje role", value: user.role.toUpperCase() },
    { label: "Téma — primary", value: `${settings.theme.primaryHue}°` },
    { label: "Maintenance mode", value: settings.maintenance ? "Zapnutá" : "Vypnutá" },
  ];

  return (
    <div className="max-w-5xl">
      <h1 className="font-display text-4xl mb-2">Vítej, <span className="text-gradient">{user.username}</span></h1>
      <p className="text-muted-foreground mb-8">Toto je MINDWAVE control center. Vše, co tu změníš, se aplikuje real-time.</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {cards.map((c) => (
          <div key={c.label} className="glass-strong rounded-2xl p-5">
            <div className="text-xs font-mono uppercase text-muted-foreground tracking-widest">{c.label}</div>
            <div className="font-display text-2xl mt-2">{c.value}</div>
          </div>
        ))}
      </div>

      <div className="glass-strong rounded-2xl p-8 glow-blue">
        <h2 className="font-display text-2xl mb-3 text-gradient">Role &amp; oprávnění</h2>
        <ul className="space-y-2 text-sm">
          <li>👑 <strong>CEO</strong> — plný přístup, správa uživatelů, maintenance, vše.</li>
          <li>🛡️ <strong>Admin</strong> — editace obsahu, téma, čte zprávy.</li>
          <li>👤 <strong>Team member</strong> — čte přehled a zprávy.</li>
        </ul>
      </div>
    </div>
  );
}
