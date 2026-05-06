import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useSettings } from "@/lib/settings-context";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Kontakt — Mindwave" },
      { name: "description", content: "Pošlete nám zprávu, ozveme se do 24 hodin." },
      { property: "og:title", content: "Kontakt — Mindwave" },
      { property: "og:description", content: "Spojme se." },
    ],
  }),
  component: ContactPage,
});

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(200),
  message: z.string().trim().min(10).max(2000),
});

function ContactPage() {
  const { settings } = useSettings();
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [error, setError] = useState("");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    const parsed = schema.safeParse({
      name: fd.get("name"),
      email: fd.get("email"),
      message: fd.get("message"),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Neplatný vstup");
      setStatus("err");
      return;
    }
    setStatus("sending");
    try {
      await addDoc(collection(db, "messages"), {
        ...parsed.data,
        createdAt: serverTimestamp(),
      });
      setStatus("ok");
      e.currentTarget.reset();
    } catch {
      setStatus("err");
      setError("Odeslání selhalo. Zkus to znovu.");
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-32 container mx-auto px-6 pb-20">
        <div className="text-center mb-12 animate-fade-up">
          <h1 className="font-display text-5xl md:text-7xl mb-4"><span className="text-gradient">Kontakt</span></h1>
          <p className="text-lg text-muted-foreground">Napiš nám. Odpovíme do 24 hodin.</p>
          <p className="text-sm font-mono text-[var(--neon-cyan)] mt-3">{settings.content.contactEmail}</p>
        </div>
        <form onSubmit={onSubmit} className="max-w-xl mx-auto glass-strong rounded-2xl p-8 space-y-5">
          <div>
            <label className="block text-xs font-mono uppercase tracking-widest mb-2 text-muted-foreground">Jméno</label>
            <input name="name" required className="w-full bg-input/50 border border-border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-[var(--neon-blue)] transition" />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-widest mb-2 text-muted-foreground">Email</label>
            <input name="email" type="email" required className="w-full bg-input/50 border border-border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-[var(--neon-blue)] transition" />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-widest mb-2 text-muted-foreground">Zpráva</label>
            <textarea name="message" required rows={5} className="w-full bg-input/50 border border-border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-[var(--neon-blue)] transition resize-none" />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          {status === "ok" && <p className="text-sm text-[var(--neon-cyan)]">✓ Zpráva odeslána. Brzy se ozveme.</p>}
          <button
            disabled={status === "sending"}
            className="w-full py-3.5 rounded-xl bg-[var(--gradient-hero)] font-semibold text-primary-foreground glow-blue hover:scale-[1.02] transition-transform disabled:opacity-50"
          >
            {status === "sending" ? "Odesílám..." : "Odeslat zprávu"}
          </button>
        </form>
      </main>
      <Footer />
    </div>
  );
}
