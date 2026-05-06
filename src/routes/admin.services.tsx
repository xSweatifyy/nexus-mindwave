import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { useAuth } from "@/lib/auth-context";
import { db, type ServiceItem } from "@/lib/firebase";

export const Route = createFileRoute("/admin/services")({
  component: ServicesAdmin,
});

const empty = { icon: "💻", title: "", price: "", bullets: "", order: 10, visible: true };

function ServicesAdmin() {
  const { hasRole, ready } = useAuth();
  const [items, setItems] = useState<ServiceItem[]>([]);
  const [draft, setDraft] = useState(empty);

  useEffect(() => {
    if (!hasRole("ceo", "admin")) return;
    const q = query(collection(db, "services"), orderBy("order"));
    const unsub = onSnapshot(q, (snap) => setItems(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, "id">) }))));
    return () => unsub();
  }, [hasRole]);

  if (!ready) return null;
  if (!hasRole("ceo", "admin")) return <div className="text-muted-foreground">Bez oprávnění.</div>;

  const create = async () => {
    if (!draft.title.trim()) return;
    await addDoc(collection(db, "services"), {
      icon: draft.icon || "✨",
      title: draft.title.trim(),
      price: draft.price.trim(),
      bullets: draft.bullets.split("\n").map((s) => s.trim()).filter(Boolean),
      order: draft.order,
      visible: draft.visible,
      createdAt: serverTimestamp(),
    });
    setDraft(empty);
  };

  const update = (id: string, patch: Partial<ServiceItem>) => updateDoc(doc(db, "services", id), patch);
  const remove = async (id: string) => { if (confirm("Smazat službu?")) await deleteDoc(doc(db, "services", id)); };

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-4xl mb-2"><span className="text-gradient">Služby</span></h1>
      <p className="text-muted-foreground mb-6">Editace služeb na veřejné stránce /services.</p>

      <div className="glass-strong rounded-2xl p-5 mb-8 grid md:grid-cols-2 gap-3">
        <input placeholder="Ikona (emoji)" value={draft.icon} onChange={(e) => setDraft({ ...draft, icon: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
        <input placeholder="Cena (např. od 15 000 Kč)" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
        <input placeholder="Titulek" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="md:col-span-2 bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
        <textarea placeholder="Body (jeden na řádek)" value={draft.bullets} onChange={(e) => setDraft({ ...draft, bullets: e.target.value })} rows={4} className="md:col-span-2 bg-input/50 border border-border rounded-lg px-3 py-2 text-sm resize-none" />
        <input type="number" placeholder="Pořadí" value={draft.order} onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.visible} onChange={(e) => setDraft({ ...draft, visible: e.target.checked })} /> Viditelné</label>
        <div className="md:col-span-2"><button onClick={create} className="px-4 py-2 rounded-lg bg-[var(--gradient-hero)] font-semibold text-primary-foreground text-sm">Přidat</button></div>
      </div>

      <div className="space-y-3">
        {items.map((s) => (
          <div key={s.id} className="rounded-xl border border-border/60 bg-card/60 p-4 grid md:grid-cols-2 gap-3">
            <input value={s.icon} onChange={(e) => update(s.id, { icon: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
            <input value={s.price} onChange={(e) => update(s.id, { price: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
            <input value={s.title} onChange={(e) => update(s.id, { title: e.target.value })} className="md:col-span-2 bg-input/50 border border-border rounded-lg px-3 py-2 text-sm font-bold" />
            <textarea value={s.bullets.join("\n")} onChange={(e) => update(s.id, { bullets: e.target.value.split("\n").map((x) => x.trim()).filter(Boolean) })} rows={4} className="md:col-span-2 bg-input/50 border border-border rounded-lg px-3 py-2 text-sm resize-none" />
            <input type="number" value={s.order} onChange={(e) => update(s.id, { order: Number(e.target.value) })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.visible} onChange={(e) => update(s.id, { visible: e.target.checked })} /> Viditelné</label>
              <button onClick={() => remove(s.id)} className="text-xs px-3 py-1.5 rounded glass hover:bg-destructive/20">Smazat</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
