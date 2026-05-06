import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { useAuth } from "@/lib/auth-context";
import { db } from "@/lib/firebase";

export const Route = createFileRoute("/admin/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { user } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName ?? user.username);
      setAvatarUrl(user.avatarUrl ?? "");
    }
  }, [user]);

  if (!user) return null;

  const save = async () => {
    setMsg("");
    try {
      await updateDoc(doc(db, "users", user.uid), {
        displayName: displayName.trim() || user.username,
        avatarUrl: avatarUrl.trim(),
      });
      setMsg("✓ Uloženo. Změny se projeví po obnovení.");
    } catch (e) {
      setMsg("Chyba: " + ((e as Error).message ?? "neznámá"));
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-4xl mb-2"><span className="text-gradient">Můj profil</span></h1>
      <p className="text-muted-foreground mb-8">Tvoje fotka a jméno se propíšou do admin panelu i do veřejného Týmu (pokud tě CEO přidal).</p>

      <div className="glass-strong rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-4">
          {avatarUrl ? (
            <img src={avatarUrl} alt="avatar" className="h-20 w-20 rounded-2xl object-cover glow-blue" />
          ) : (
            <div className="h-20 w-20 rounded-2xl bg-[var(--gradient-hero)] glow-blue" />
          )}
          <div>
            <div className="font-mono text-sm">{user.username}</div>
            <div className="text-xs text-[var(--neon-cyan)] uppercase tracking-widest">{user.role}</div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono uppercase tracking-widest mb-2 text-muted-foreground">Zobrazované jméno</label>
          <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="w-full bg-input/50 border border-border rounded-lg px-4 py-3" />
        </div>

        <div>
          <label className="block text-xs font-mono uppercase tracking-widest mb-2 text-muted-foreground">URL profilové fotky (https://…)</label>
          <input value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://…/foto.jpg" className="w-full bg-input/50 border border-border rounded-lg px-4 py-3 font-mono text-sm" />
          <p className="text-xs text-muted-foreground mt-1">Tip: nahraj si fotku na Imgur, ImgBB nebo na vlastní web a vlož sem odkaz.</p>
        </div>

        <button onClick={save} className="px-5 py-3 rounded-xl bg-[var(--gradient-hero)] font-semibold text-primary-foreground glow-blue">Uložit</button>
        {msg && <p className="text-sm text-[var(--neon-cyan)]">{msg}</p>}
      </div>
    </div>
  );
}
