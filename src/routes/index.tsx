import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useSettings } from "@/lib/settings-context";

export const Route = createFileRoute("/")({
  component: Index,
});

const features = [
  { icon: "⚡", title: "Webové stránky", desc: "Bleskově rychlé, krásné a SEO-ready weby postavené na moderních frameworkech." },
  { icon: "🚀", title: "Webové aplikace", desc: "Komplexní SaaS, dashboardy a interaktivní platformy." },
  { icon: "🎮", title: "Herní pluginy", desc: "Custom pluginy pro Minecraft, FiveM a další herní servery." },
  { icon: "🧩", title: "Digitální řešení", desc: "Automatizace, integrace, AI nástroje na míru." },
];

function Index() {
  const { settings } = useSettings();
  const stats = [
    { value: settings.stats.projects, label: "Projektů" },
    { value: settings.stats.satisfaction, label: "Spokojenost" },
    { value: settings.stats.support, label: "Podpora" },
    { value: settings.stats.rating, label: "Hodnocení" },
  ];
  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-32">
        <section className="container mx-auto px-6 py-20 text-center relative">
          <div className="inline-block mb-6 px-4 py-1.5 rounded-full glass text-xs font-mono tracking-widest text-[var(--neon-cyan)] animate-fade-up">
            {settings.content.heroBadge}
          </div>
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-black mb-6 animate-fade-up" style={{ animationDelay: "0.1s", opacity: 0 }}>
            <span className="text-gradient">{settings.content.heroTitle}</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-10 animate-fade-up" style={{ animationDelay: "0.2s", opacity: 0 }}>
            {settings.content.heroSubtitle}
          </p>
          <div className="flex flex-wrap justify-center gap-4 animate-fade-up" style={{ animationDelay: "0.3s", opacity: 0 }}>
            <Link to="/contact" className="px-8 py-3.5 rounded-xl bg-[var(--gradient-hero)] font-semibold text-primary-foreground glow-blue hover:scale-105 transition-transform">
              {settings.content.heroCta}
            </Link>
            <Link to="/portfolio" className="px-8 py-3.5 rounded-xl glass-strong font-semibold hover:glow-cyan transition">
              Naše práce
            </Link>
          </div>
        </section>

        <section className="container mx-auto px-6 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="glass rounded-2xl p-6 text-center hover:glow-blue transition">
                <div className="font-display text-4xl font-bold text-gradient">{s.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-6 py-20">
          <h2 className="font-display text-4xl md:text-5xl text-center mb-4">Co <span className="text-gradient">stavíme</span></h2>
          <p className="text-center text-muted-foreground mb-12 max-w-xl mx-auto">Od nápadu po produkční nasazení. Plný stack, plná kontrola.</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div key={f.title} className="glass-strong rounded-2xl p-6 hover:glow-purple hover:-translate-y-2 transition-all duration-500" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="font-display text-xl mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-6 py-20">
          <div className="glass-strong rounded-3xl p-12 md:p-16 text-center glow-purple relative overflow-hidden">
            <div className="absolute inset-0 animate-shimmer pointer-events-none" />
            <h2 className="font-display text-3xl md:text-5xl mb-4">Máš nápad? <span className="text-gradient">Pojďme ho postavit.</span></h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">Stačí napsat. Ozveme se do 24 hodin.</p>
            <Link to="/contact" className="inline-block px-8 py-3.5 rounded-xl bg-[var(--gradient-hero)] font-semibold text-primary-foreground glow-blue hover:scale-105 transition-transform">
              Kontaktovat tým
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
