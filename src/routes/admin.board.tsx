import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { useAuth } from "@/lib/auth-context";
import { db } from "@/lib/firebase";

export const Route = createFileRoute("/admin/board")({
  component: BoardPage,
});

interface Note {
  id: string;
  uid: string;
  username?: string;
  title: string;
  body: string;
  pinned?: boolean;
  createdAt?: { seconds: number } | null;
}

function BoardPage() {
  const { user, hasRole } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [draft, setDraft] = useState({ title: "", body: "" });

  useEffect(() => {
    const q = query(collection(db, "board"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => setNotes(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Note, "id">) }))));
    return () => unsub();
  }, []);

  if (!user) return null;

  const create = async () => {
    if (!draft.title.trim()) return;
    await addDoc(collection(db, "board"), {
      uid: user.uid,
      username: user.username,
      title: draft.title.trim(),
      body: draft.body.trim(),
      pinned: false,
      createdAt: serverTimestamp(),
    });
    setDraft({ title: "", body: "" });
  };

  const remove = async (n: Note) => {
    if (!confirm("Smazat tuto poznámku?")) return;
    await deleteDoc(doc(db, "board", n.id));
  };

  const togglePin = async (n: Note) => {
    if (!hasRole("ceo", "admin")) return;
    await updateDoc(doc(db, "board", n.id), { pinned: !n.pinned });
  };

  const sorted = [...notes].sort((a, b) => Number(b.pinned ?? 0) - Number(a.pinned ?? 0));

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-4xl mb-2"><span className="text-gradient">Nástěnka</span></h1>
      <p className="text-muted-foreground mb-6">Sdílené poznámky pro celý tým. CEO/Admin může připnout nahoru.</p>

      <div className="glass-strong rounded-2xl p-5 mb-8 space-y-3">
        <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Titulek" className="w-full bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
        <textarea value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} placeholder="Obsah (volitelný)" rows={3} className="w-full bg-input/50 border border-border rounded-lg px-3 py-2 text-sm resize-none" />
        <button onClick={create} className="px-4 py-2 rounded-lg bg-[var(--gradient-hero)] font-semibold text-primary-foreground text-sm">Přidat</button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {sorted.length === 0 && <div className="text-sm text-muted-foreground">Zatím žádné poznámky.</div>}
        {sorted.map((n) => {
          const own = n.uid === user.uid;
          const canManage = own || hasRole("ceo", "admin");
          return (
            <div key={n.id} className={`glass rounded-2xl p-5 ${n.pinned ? "ring-1 ring-[var(--neon-cyan)]" : ""}`}>
              <div className="flex items-start justify-between gap-3 mb-2">
                <h3 className="font-display text-lg">{n.title}</h3>
                {n.pinned && <span className="text-xs text-[var(--neon-cyan)]">📌</span>}
              </div>
              {n.body && <p className="text-sm text-foreground/80 whitespace-pre-wrap mb-3">{n.body}</p>}
              <div className="text-xs text-muted-foreground font-mono">— {n.username ?? "?"}</div>
              {canManage && (
                <div className="flex items-center gap-2 mt-3">
                  {hasRole("ceo", "admin") && (
                    <button onClick={() => togglePin(n)} className="text-xs px-2 py-1 rounded glass">{n.pinned ? "Odepnout" : "Připnout"}</button>
                  )}
                  <button onClick={() => remove(n)} className="text-xs px-2 py-1 rounded glass hover:bg-destructive/20">Smazat</button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
