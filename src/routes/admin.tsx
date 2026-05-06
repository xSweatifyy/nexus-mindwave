import { createFileRoute, Link, Outlet, redirect, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { AnimatedBackground } from "@/components/site/AnimatedBackground";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Mindwave" }] }),
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const { auth, waitForAuthReady } = await import("@/lib/firebase");
    await waitForAuthReady();
    if (!auth.currentUser) {
      throw redirect({ to: "/login" });
    }
  },
  component: AdminLayout,
});

const navItems = [
  { to: "/admin", label: "Přehled", icon: "📊", exact: true, role: "team" as const },
  { to: "/admin/profile", label: "Můj profil", icon: "🙂", role: "team" as const },
  { to: "/admin/chat", label: "Tým chat", icon: "💬", role: "team" as const },
  { to: "/admin/board", label: "Nástěnka", icon: "📌", role: "team" as const },
  { to: "/admin/content", label: "Obsah", icon: "✍️", role: "admin" as const },
  { to: "/admin/services", label: "Služby", icon: "🧰", role: "admin" as const },
  { to: "/admin/stats", label: "Statistiky", icon: "📈", role: "ceo" as const },
  { to: "/admin/popups", label: "Pop-up okna", icon: "🔔", role: "ceo" as const },
  { to: "/admin/theme", label: "Téma", icon: "🎨", role: "admin" as const },
  { to: "/admin/portfolio", label: "Portfolio", icon: "🖼️", role: "admin" as const },
  { to: "/admin/users", label: "Uživatelé", icon: "👥", role: "ceo" as const },
  { to: "/admin/messages", label: "Kontakt", icon: "📨", role: "team" as const },
  { to: "/admin/system", label: "System Status", icon: "🩺", role: "admin" as const },
  { to: "/admin/maintenance", label: "Údržba", icon: "🛠️", role: "ceo" as const },
];

function AdminLayout() {
  const { user, loading, ready, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (ready && !loading && !user) {
      void navigate({ to: "/login" });
    }
  }, [user, loading, ready, navigate]);

  if (loading || !ready || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-2 border-[var(--neon-blue)] border-t-transparent animate-spin" />
      </div>
    );
  }

  const visible = navItems.filter((n) => {
    if (n.role === "team") return hasRole("ceo", "admin", "team");
    if (n.role === "admin") return hasRole("ceo", "admin");
    return hasRole("ceo");
  });

  return (
    <>
      <AnimatedBackground />
      <div className="min-h-screen flex">
        {/* Sidebar */}
        <aside className="w-64 glass-strong border-r border-border/50 p-6 flex flex-col fixed inset-y-0">
          <Link to="/" className="flex items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-lg bg-[var(--gradient-hero)] glow-blue" />
            <span className="font-display text-lg font-bold tracking-wider">MINDWAVE</span>
          </Link>
          <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">Control Panel</div>
          <nav className="flex flex-col gap-1 flex-1">
            {visible.map((n) => {
              const active = n.exact ? location.pathname === n.to : location.pathname.startsWith(n.to);
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                    active ? "bg-[var(--gradient-hero)] text-primary-foreground glow-blue" : "hover:bg-secondary/50"
                  }`}
                >
                  <span>{n.icon}</span> {n.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto pt-4 border-t border-border/50">
            <div className="text-xs text-muted-foreground mb-1">Přihlášen</div>
            <div className="font-mono text-sm">{user.username}</div>
            <div className="text-xs text-[var(--neon-cyan)] uppercase tracking-widest mt-0.5">{user.role}</div>
            <button
              onClick={async () => { await logout(); navigate({ to: "/" }); }}
              className="mt-3 w-full px-3 py-2 rounded-lg glass text-sm hover:bg-destructive/20 transition"
            >
              Odhlásit
            </button>
          </div>
        </aside>

        <main className="flex-1 ml-64 p-8">
          <Outlet />
        </main>
      </div>
    </>
  );
}
