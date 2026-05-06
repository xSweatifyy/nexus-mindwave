import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { db, type PortfolioProject } from "@/lib/firebase";

export const Route = createFileRoute("/portfolio")({
  head: () => ({
    meta: [
      { title: "Portfolio — Mindwave" },
      { name: "description", content: "Výběr z našich nejnovějších projektů." },
      { property: "og:title", content: "Portfolio — Mindwave" },
      { property: "og:description", content: "Co jsme postavili." },
    ],
  }),
  component: PortfolioPage,
});

function PortfolioPage() {
  const [items, setItems] = useState<PortfolioProject[]>([]);

  useEffect(() => {
    const q = query(collection(db, "portfolioProjects"), orderBy("order"));
    const unsub = onSnapshot(
      q,
      (snap) => setItems(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PortfolioProject, "id">) }))),
      () => setItems([]),
    );
    return () => unsub();
  }, []);

  const visible = useMemo(() => items.filter((p) => p.visible !== false), [items]);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-32 container mx-auto px-6 pb-20">
        <div className="text-center mb-16 animate-fade-up">
          <h1 className="font-display text-5xl md:text-7xl mb-4"><span className="text-gradient">Portfolio</span></h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">Vybrané projekty z poslední doby.</p>
        </div>
        {visible.length === 0 ? (
          <div className="glass-strong rounded-2xl p-12 text-center text-muted-foreground max-w-xl mx-auto">
            Brzy zde najdete naše projekty.
          </div>
        ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((p) => {
            const Card = (
              <div className="group glass-strong rounded-2xl overflow-hidden hover:glow-purple transition-all duration-500 hover:-translate-y-2 h-full">
                <div className={`h-48 bg-gradient-to-br ${p.gradient} relative overflow-hidden`}>
                  <div className="absolute inset-0 grid-bg opacity-30" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="font-display text-3xl font-black text-white/90 drop-shadow-lg text-center px-4">{p.title}</div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="text-xs font-mono text-[var(--neon-cyan)] mb-2">{p.tag}</div>
                  <h3 className="font-display text-xl mb-1">{p.title}</h3>
                  {p.description && <p className="text-sm text-muted-foreground">{p.description}</p>}
                </div>
              </div>
            );
            return p.url ? (
              <a key={p.id} href={p.url} target="_blank" rel="noopener noreferrer">{Card}</a>
            ) : (
              <div key={p.id}>{Card}</div>
            );
          })}
        </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
