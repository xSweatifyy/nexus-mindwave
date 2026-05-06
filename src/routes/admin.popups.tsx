import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { useAuth } from "@/lib/auth-context";
import { db, type PopupAnnouncement } from "@/lib/firebase";

export const Route = createFileRoute("/admin/popups")({
  component: PopupsPage,
});

const empty = { title: "", body: "", imageUrl: "", linkUrl: "", linkLabel: "", active: true };

function PopupsPage() {
  const { hasRole, ready } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<PopupAnnouncement[]>([]);
  const [draft, setDraft] = useState(empty);

  useEffect(() => {
    if (ready && !hasRole("ceo")) navigate({ to: "/admin" });
  }, [ready, hasRole, navigate]);

  useEffect(() => {
    if (!hasRole("ceo")) return;
    const q = query(collection(db, "popups"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => setItems(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PopupAnnouncement, "id">) }))));
    return () => unsub();
  }, [hasRole]);

  if (!hasRole("ceo")) return null;

  const create = async () => {
    if (!draft.title.trim()) return;
    await addDoc(collection(db, "popups"), {
      title: draft.title.trim(),
      body: draft.body.trim(),
      imageUrl: draft.imageUrl.trim(),
      linkUrl: draft.linkUrl.trim(),
      linkLabel: draft.linkLabel.trim(),
      active: draft.active,
      createdAt: serverTimestamp(),
    });
    setDraft(empty);
  };

  const update = (id: string, patch: Partial<PopupAnnouncement>) => updateDoc(doc(db, "popups", id), patch);
  const remove = async (id: string) => { if (confirm("Smazat?")) await deleteDoc(doc(db, "popups", id)); };

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-4xl mb-2"><span className="text-gradient">Pop-up okna</span></h1>
      <p className="text-muted-foreground mb-6">Aktivní pop-upy se zobrazí návštěvníkům dokud nekliknou na "Přečteno". Každý vidí každý popup jen jednou.</p>

      <div className="glass-strong rounded-2xl p-5 mb-8 grid md:grid-cols-2 gap-3">
        <input placeholder="Titulek" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm md:col-span-2" />
        <textarea placeholder="Text" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} rows={4} className="md:col-span-2 bg-input/50 border border-border rounded-lg px-3 py-2 text-sm resize-none" />
        <input placeholder="URL obrázku (volitelné)" value={draft.imageUrl} onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm md:col-span-2" />
        <input placeholder="URL odkazu (volitelné)" value={draft.linkUrl} onChange={(e) => setDraft({ ...draft, linkUrl: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
        <input placeholder="Popisek odkazu" value={draft.linkLabel} onChange={(e) => setDraft({ ...draft, linkLabel: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} />
          Aktivní (zobrazit veřejnosti)
        </label>
        <div className="md:col-span-2">
          <button onClick={create} className="px-4 py-2 rounded-lg bg-[var(--gradient-hero)] font-semibold text-primary-foreground text-sm">Přidat pop-up</button>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((p) => (
          <div key={p.id} className="rounded-xl border border-border/60 bg-card/60 p-4">
            <div className="flex items-start justify-between gap-3 mb-2">
              <input value={p.title} onChange={(e) => update(p.id, { title: e.target.value })} className="flex-1 bg-input/50 border border-border rounded-lg px-3 py-2 text-sm font-bold" />
              <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={p.active} onChange={(e) => update(p.id, { active: e.target.checked })} />Aktivní</label>
              <button onClick={() => remove(p.id)} className="text-xs px-3 py-1.5 rounded glass hover:bg-destructive/20">Smazat</button>
            </div>
            <textarea value={p.body} onChange={(e) => update(p.id, { body: e.target.value })} rows={2} className="w-full bg-input/50 border border-border rounded-lg px-3 py-2 text-sm resize-none mb-2" />
            <div className="grid md:grid-cols-3 gap-2">
              <input value={p.imageUrl ?? ""} placeholder="Obrázek URL" onChange={(e) => update(p.id, { imageUrl: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-xs" />
              <input value={p.linkUrl ?? ""} placeholder="Link URL" onChange={(e) => update(p.id, { linkUrl: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-xs" />
              <input value={p.linkLabel ?? ""} placeholder="Link popisek" onChange={(e) => update(p.id, { linkLabel: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-xs" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
