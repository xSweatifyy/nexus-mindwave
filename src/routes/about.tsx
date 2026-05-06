import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useSettings } from "@/lib/settings-context";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "O nás — Mindwave" },
      { name: "description", content: "Tým vývojářů, designérů a inovátorů." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { settings } = useSettings();
  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-32 container mx-auto px-6 pb-20">
        <div className="text-center mb-16 animate-fade-up">
          <h1 className="font-display text-5xl md:text-7xl mb-4">O <span className="text-gradient">nás</span></h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto whitespace-pre-wrap">{settings.content.aboutText}</p>
        </div>

        <div className="glass-strong rounded-2xl p-10 text-center glow-purple">
          <h2 className="font-display text-3xl mb-4"><span className="text-gradient">{settings.content.aboutPhilosophyTitle}</span></h2>
          <p className="text-muted-foreground max-w-2xl mx-auto whitespace-pre-wrap">{settings.content.aboutPhilosophyText}</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
