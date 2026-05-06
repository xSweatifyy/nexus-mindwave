import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useSettings } from "@/lib/settings-context";
import { db, DEFAULT_SERVICES, type ServiceItem } from "@/lib/firebase";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Služby — Mindwave" },
      { name: "description", content: "Webové stránky, aplikace, herní pluginy a digitální řešení na míru." },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const { settings } = useSettings();
  const [items, setItems] = useState<ServiceItem[] | null>(null);

  useEffect(() => {
    const q = query(collection(db, "services"), orderBy("order"));
    const unsub = onSnapshot(
      q,
      (snap) => setItems(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, "id">) }))),
      () => setItems([]),
    );
    return () => unsub();
  }, []);

  const visible = (items && items.length ? items.filter((s) => s.visible !== false) : DEFAULT_SERVICES.map((s, i) => ({ ...s, id: `d-${i}` })));

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-32 container mx-auto px-6 pb-20">
        <div className="text-center mb-16 animate-fade-up">
          <h1 className="font-display text-5xl md:text-7xl mb-4"><span className="text-gradient">Služby</span></h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">{settings.content.servicesIntro}</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {visible.map((s) => (
            <div key={s.id} className="glass-strong rounded-2xl p-8 hover:glow-blue transition-all duration-500 hover:-translate-y-1">
              <div className="flex items-start justify-between mb-4">
                <div className="text-5xl">{s.icon}</div>
                <div className="text-sm font-mono text-[var(--neon-cyan)]">{s.price}</div>
              </div>
              <h3 className="font-display text-2xl mb-4">{s.title}</h3>
              <ul className="space-y-2">
                {s.bullets.map((it) => (
                  <li key={it} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--neon-blue)] glow-blue" /> {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
