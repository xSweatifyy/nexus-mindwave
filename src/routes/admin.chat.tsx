import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { addDoc, collection, deleteDoc, doc, limit, onSnapshot, orderBy, query, serverTimestamp, getDocs, where, documentId } from "firebase/firestore";
import { useAuth } from "@/lib/auth-context";
import { db, type UserRole } from "@/lib/firebase";

export const Route = createFileRoute("/admin/chat")({
  component: ChatPage,
});

interface ChatMsg {
  id: string;
  uid: string;
  text: string;
  username?: string;
  role?: UserRole;
  createdAt?: { seconds: number } | null;
}

function ChatPage() {
  const { user, hasRole } = useAuth();
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [profiles, setProfiles] = useState<Record<string, { username: string; role: UserRole; avatarUrl?: string }>>({});
  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(collection(db, "teamChat"), orderBy("createdAt", "desc"), limit(100));
    const unsub = onSnapshot(q, (snap) => {
      const msgs = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ChatMsg, "id">) })).reverse();
      setMessages(msgs);
      setTimeout(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight }), 50);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const uids = [...new Set(messages.map((m) => m.uid))].filter((u) => !profiles[u]);
    if (uids.length === 0) return;
    (async () => {
      const chunks: string[][] = [];
      for (let i = 0; i < uids.length; i += 10) chunks.push(uids.slice(i, i + 10));
      const next: typeof profiles = {};
      for (const ch of chunks) {
        const snap = await getDocs(query(collection(db, "users"), where(documentId(), "in", ch)));
        snap.forEach((d) => {
          const data = d.data() as { username: string; role: UserRole; avatarUrl?: string };
          next[d.id] = { username: data.username, role: data.role, avatarUrl: data.avatarUrl };
        });
      }
      setProfiles((p) => ({ ...p, ...next }));
    })().catch(() => undefined);
  }, [messages, profiles]);

  if (!user) return null;

  const send = async () => {
    const t = text.trim();
    if (!t) return;
    setText("");
    await addDoc(collection(db, "teamChat"), {
      uid: user.uid,
      text: t,
      username: user.username,
      role: user.role,
      createdAt: serverTimestamp(),
    });
  };

  const remove = async (id: string) => {
    if (!confirm("Smazat zprávu?")) return;
    await deleteDoc(doc(db, "teamChat", id));
  };

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-4xl mb-2"><span className="text-gradient">Tým chat</span></h1>
      <p className="text-muted-foreground mb-6">Real-time chat mezi členy admin panelu.</p>

      <div className="glass-strong rounded-2xl flex flex-col h-[65vh]">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-3">
          {messages.length === 0 && <div className="text-sm text-muted-foreground text-center pt-10">Žádné zprávy. Napiš první ↓</div>}
          {messages.map((m) => {
            const p = profiles[m.uid];
            const name = p?.username ?? m.username ?? "?";
            const role = (p?.role ?? m.role ?? "team").toUpperCase();
            const own = m.uid === user.uid;
            return (
              <div key={m.id} className={`flex gap-3 ${own ? "flex-row-reverse" : ""}`}>
                {p?.avatarUrl ? (
                  <img src={p.avatarUrl} alt="" className="h-9 w-9 rounded-xl object-cover flex-shrink-0" />
                ) : (
                  <div className="h-9 w-9 rounded-xl bg-[var(--gradient-hero)] flex-shrink-0" />
                )}
                <div className={`max-w-[75%] ${own ? "items-end text-right" : ""}`}>
                  <div className="flex items-center gap-2 text-xs mb-1 text-muted-foreground">
                    <span className="font-mono">{name}</span>
                    <span className="text-[var(--neon-cyan)]">{role}</span>
                  </div>
                  <div className={`rounded-2xl px-4 py-2 text-sm whitespace-pre-wrap break-words ${own ? "bg-[var(--gradient-hero)] text-primary-foreground" : "bg-secondary/60"}`}>
                    {m.text}
                  </div>
                  {hasRole("ceo", "admin") && (
                    <button onClick={() => remove(m.id)} className="text-[10px] text-muted-foreground mt-1 hover:text-destructive">smazat</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="border-t border-border/50 p-3 flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }}
            placeholder="Napiš zprávu… (Enter)"
            className="flex-1 bg-input/50 border border-border rounded-lg px-4 py-2.5 text-sm"
          />
          <button onClick={() => void send()} className="px-5 py-2.5 rounded-lg bg-[var(--gradient-hero)] font-semibold text-primary-foreground text-sm">Poslat</button>
        </div>
      </div>
    </div>
  );
}
