import type { ReactNode } from "react";
import { useSettings } from "@/lib/settings-context";
import { useAuth } from "@/lib/auth-context";
import { useLocation } from "@tanstack/react-router";

export function MaintenanceGate({ children }: { children: ReactNode }) {
  const { settings, loading } = useSettings();
  const { hasRole } = useAuth();
  const location = useLocation();

  const isAuthRoute =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/login") ||
    location.pathname.startsWith("/status");

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center grid-bg">
        <div className="w-12 h-12 rounded-full border-2 border-[var(--neon-blue)] border-t-transparent animate-spin" />
      </div>
    );
  }

  // EMERGENCY (kill-switch) — only CEO can bypass, even on /admin and /login
  // (login still works so CEO can sign in to disable it).
  if (settings.emergency && !hasRole("ceo") && !location.pathname.startsWith("/login")) {
    return (
      <div className="min-h-screen flex items-center justify-center grid-bg px-6">
        <div className="max-w-xl text-center glass-strong rounded-2xl p-12 border border-destructive/40">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-destructive/20 flex items-center justify-center text-3xl">
            🛑
          </div>
          <h1 className="font-display text-4xl mb-4 text-destructive">Nouzový režim</h1>
          <p className="text-lg text-muted-foreground">{settings.emergencyMessage}</p>
        </div>
      </div>
    );
  }

  // MAINTENANCE — admins/CEO bypass; admin & login routes always accessible
  if (settings.maintenance && !hasRole("ceo", "admin") && !isAuthRoute) {
    return (
      <div className="min-h-screen flex items-center justify-center grid-bg px-6">
        <div className="max-w-xl text-center glass-strong rounded-2xl p-12 glow-purple">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[var(--gradient-hero)] animate-pulse-glow flex items-center justify-center text-3xl">
            🛠️
          </div>
          <h1 className="font-display text-4xl mb-4 text-gradient">Údržba</h1>
          <p className="text-lg text-muted-foreground">{settings.maintenanceMessage}</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
