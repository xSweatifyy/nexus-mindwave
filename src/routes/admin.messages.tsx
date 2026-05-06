import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query, deleteDoc, doc, type Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/admin/messages")({
  component: MessagesPage,
});

interface Msg { id: string; name: string; email: string; message: string; createdAt?: Timestamp }

function MessagesPage() {
  const { hasRole, ready } = useAuth();
  const allowed = hasRole("ceo", "admin");
  const [items, setItems] = useState<Msg[]>([]);

  useEffect(() => {
    if (!allowed) return;
    const q = query(collection(db, "messages"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setItems(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Msg, "id">) })));
    });
    return () => unsub();
  }, [allowed]);

  if (!ready) return null;
  if (!allowed) {
    return (
      <div className="max-w-4xl">
        <div className="glass-strong rounded-2xl p-10 text-center text-muted-foreground">
          Nemáš oprávnění zobrazit tuto sekci.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-4xl mb-2"><span className="text-gradient">Zprávy</span> z webu</h1>
      <p className="text-muted-foreground mb-8">{items.length} zpráv celkem</p>
      <div className="space-y-3">
        {items.length === 0 && (
          <div className="glass-strong rounded-2xl p-10 text-center text-muted-foreground">Zatím žádné zprávy.</div>
        )}
        {items.map((m) => (
          <div key={m.id} className="glass-strong rounded-2xl p-5">
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="font-display text-lg">{m.name}</div>
                <div className="text-xs font-mono text-[var(--neon-cyan)]">{m.email}</div>
              </div>
              <button onClick={() => deleteDoc(doc(db, "messages", m.id))} className="text-xs px-2 py-1 rounded glass hover:bg-destructive/20">smazat</button>
            </div>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{m.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
