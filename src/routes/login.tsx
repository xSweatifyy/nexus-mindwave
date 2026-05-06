import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useState, type FormEvent, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { AnimatedBackground } from "@/components/site/AnimatedBackground";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Login — Mindwave Admin" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { login, user, loading, ready } = useAuth();
  const navigate = useNavigate();
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (ready && !loading && user) {
      navigate({ to: "/admin" });
    }
  }, [user, loading, ready, navigate]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErr("");
    const normalizedUsername = username.trim().toLowerCase();
    if (!/^[a-z0-9_.-]{3,32}$/.test(normalizedUsername)) {
      setErr("Username musí mít 3–32 znaků a může obsahovat jen písmena, čísla, tečku, _ nebo -.");
      return;
    }
    if (password.length < 6) {
      setErr("Heslo musí mít alespoň 6 znaků.");
      return;
    }
    setBusy(true);
    try {
      await login(normalizedUsername, password);
      router.invalidate();
    } catch (e: unknown) {
      const code = (e as { code?: string }).code ?? "";
      if (code === "auth/invalid-credential" || code === "auth/wrong-password") setErr("Špatné jméno nebo heslo.");
      else if (code === "auth/user-not-found") setErr("Uživatel neexistuje.");
      else if (code === "auth/too-many-requests") setErr("Příliš mnoho pokusů. Zkus to za chvíli.");
      else setErr("Přihlášení selhalo: " + (code || "neznámá chyba"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <AnimatedBackground />
      <div className="min-h-screen flex items-center justify-center px-4">
        <form onSubmit={onSubmit} className="w-full max-w-md glass-strong rounded-2xl p-8 glow-purple">
          <div className="text-center mb-8">
            <div className="inline-block w-14 h-14 rounded-xl bg-[var(--gradient-hero)] glow-blue mb-4" />
            <h1 className="font-display text-3xl text-gradient">Admin Login</h1>
            <p className="text-sm text-muted-foreground mt-2">Přihlášení do MINDWAVE control panelu</p>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-widest mb-2 text-muted-foreground">Username</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                className="w-full bg-input/50 border border-border rounded-lg px-4 py-3 font-mono outline-none focus:ring-2 focus:ring-[var(--neon-blue)] transition"
                placeholder="admin"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-widest mb-2 text-muted-foreground">Heslo</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                className="w-full bg-input/50 border border-border rounded-lg px-4 py-3 font-mono outline-none focus:ring-2 focus:ring-[var(--neon-blue)] transition"
                placeholder="••••••••"
              />
            </div>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <button
              disabled={busy}
              className="w-full py-3.5 rounded-xl bg-[var(--gradient-hero)] font-semibold text-primary-foreground glow-blue hover:scale-[1.02] transition disabled:opacity-50"
            >
              {busy ? "Přihlašuji..." : "Vstoupit"}
            </button>
            <p className="text-xs text-muted-foreground text-center">CEO účet funguje přes tvoje vlastní username, ostatní účty se přihlašují stejně.</p>
          </div>
        </form>
      </div>
    </>
  );
}
