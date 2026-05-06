import { createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { useAuth } from "@/lib/auth-context";
import { db, PORTFOLIO_GRADIENT_OPTIONS, type PortfolioProject } from "@/lib/firebase";

export const Route = createFileRoute("/admin/portfolio")({
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const { auth, waitForAuthReady } = await import("@/lib/firebase");
    await waitForAuthReady();
    if (!auth.currentUser) throw redirect({ to: "/login" });
  },
  component: PortfolioAdmin,
});

const emptyDraft: Omit<PortfolioProject, "id"> = {
  title: "",
  tag: "",
  description: "",
  url: "",
  gradient: PORTFOLIO_GRADIENT_OPTIONS[0],
  order: 10,
  visible: true,
};

function PortfolioAdmin() {
  const { hasRole, ready } = useAuth();
  const allowed = hasRole("ceo", "admin");
  const [items, setItems] = useState<PortfolioProject[]>([]);
  const [draft, setDraft] = useState(emptyDraft);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!allowed) return;
    const q = query(collection(db, "portfolioProjects"), orderBy("order"));
    const unsub = onSnapshot(q, (snap) => {
      setItems(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PortfolioProject, "id">) })));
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

  const create = async () => {
    setMsg("");
    if (!draft.title.trim() || !draft.tag.trim()) {
      setMsg("Titulek a tag jsou povinné.");
      return;
    }
    await addDoc(collection(db, "portfolioProjects"), {
      ...draft,
      title: draft.title.trim(),
      tag: draft.tag.trim(),
      description: (draft.description ?? "").trim(),
      url: (draft.url ?? "").trim(),
      createdAt: serverTimestamp(),
    });
    setDraft(emptyDraft);
    setMsg("✓ Projekt přidán.");
  };

  const update = (id: string, patch: Partial<PortfolioProject>) =>
    updateDoc(doc(db, "portfolioProjects", id), patch);

  const remove = async (id: string) => {
    if (!confirm("Smazat tento projekt?")) return;
    await deleteDoc(doc(db, "portfolioProjects", id));
  };

  return (
    <div className="max-w-5xl">
      <h1 className="font-display text-4xl mb-2"><span className="text-gradient">Portfolio</span></h1>
      <p className="text-muted-foreground mb-8">Správa projektů zobrazených na veřejné stránce /portfolio.</p>

      <div className="glass-strong rounded-2xl p-6 mb-8">
        <h2 className="font-display text-xl mb-4">Přidat projekt</h2>
        <div className="grid md:grid-cols-2 gap-3">
          <input placeholder="Titulek" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
          <input placeholder="Tag (např. E-shop)" value={draft.tag} onChange={(e) => setDraft({ ...draft, tag: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
          <input placeholder="URL projektu (volitelné)" value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
          <select value={draft.gradient} onChange={(e) => setDraft({ ...draft, gradient: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm">
            {PORTFOLIO_GRADIENT_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
          <input type="number" placeholder="Pořadí" value={draft.order} onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={draft.visible} onChange={(e) => setDraft({ ...draft, visible: e.target.checked })} />
            Viditelné
          </label>
          <textarea placeholder="Popis (volitelné)" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={3} className="md:col-span-2 bg-input/50 border border-border rounded-lg px-3 py-2 text-sm resize-none" />
          <div className="md:col-span-2">
            <button onClick={create} className="px-4 py-2 rounded-lg bg-[var(--gradient-hero)] font-semibold text-primary-foreground text-sm">Přidat projekt</button>
          </div>
        </div>
        {msg && <p className="text-sm mt-3 text-[var(--neon-cyan)]">{msg}</p>}
      </div>

      <div className="space-y-4">
        {items.length === 0 && (
          <div className="glass-strong rounded-2xl p-10 text-center text-muted-foreground">
            Žádné projekty. Přidej první výše — výchozí ukázky se na webu zobrazí, dokud tu nic není.
          </div>
        )}
        {items.map((p) => (
          <div key={p.id} className="rounded-xl border border-border/60 bg-card/60 p-4 grid md:grid-cols-2 gap-3">
            <input value={p.title} onChange={(e) => update(p.id, { title: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
            <input value={p.tag} onChange={(e) => update(p.id, { tag: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
            <input value={p.url ?? ""} placeholder="URL" onChange={(e) => update(p.id, { url: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
            <select value={p.gradient} onChange={(e) => update(p.id, { gradient: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm">
              {PORTFOLIO_GRADIENT_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <input type="number" value={p.order} onChange={(e) => update(p.id, { order: Number(e.target.value) })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={p.visible} onChange={(e) => update(p.id, { visible: e.target.checked })} />
              Viditelné
            </label>
            <textarea value={p.description ?? ""} placeholder="Popis" onChange={(e) => update(p.id, { description: e.target.value })} rows={2} className="md:col-span-2 bg-input/50 border border-border rounded-lg px-3 py-2 text-sm resize-none" />
            <div className="md:col-span-2 flex justify-between items-center">
              <div className={`h-10 w-32 rounded-lg bg-gradient-to-br ${p.gradient}`} />
              <button onClick={() => remove(p.id)} className="text-xs px-3 py-1.5 rounded glass hover:bg-destructive/20">Smazat</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
