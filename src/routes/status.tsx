import { createFileRoute, Link } from "@tanstack/react-router";
import { HealthStatus } from "@/components/site/HealthStatus";

export const Route = createFileRoute("/status")({
  head: () => ({
    meta: [
      { title: "Stav systému — Mindwave" },
      { name: "description", content: "Real-time stav serverů, autentizace a databáze Mindwave." },
      { property: "og:title", content: "Stav systému — Mindwave" },
      { property: "og:description", content: "Real-time stav serverů, autentizace a databáze Mindwave." },
    ],
  }),
  component: StatusPage,
});

function StatusPage() {
  return (
    <div className="min-h-screen px-6 py-16 grid-bg">
      <div className="max-w-3xl mx-auto">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition">← Domů</Link>
        <h1 className="font-display text-4xl md:text-5xl mt-4 mb-2">
          Stav <span className="text-gradient">systému</span>
        </h1>
        <p className="text-muted-foreground mb-10">
          Veřejný health check pro Mindwave. Aktualizuje se každých 30 vteřin.
        </p>
        <HealthStatus />
      </div>
    </div>
  );
}
