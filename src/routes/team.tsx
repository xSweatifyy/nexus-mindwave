import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { db, DEFAULT_TEAM_MEMBERS, type TeamMember } from "@/lib/firebase";

export const Route = createFileRoute("/team")({
  head: () => ({
    meta: [
      { title: "Tým — Mindwave" },
      { name: "description", content: "Kompletní tým Mindwave, role, kontakty, sociální sítě a odkazy na weby." },
    ],
  }),
  component: TeamPage,
});

function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>([]);

  useEffect(() => {
    const q = query(collection(db, "teamMembers"), orderBy("order"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setMembers(snap.docs.map((doc) => ({ id: doc.id, ...(doc.data() as Omit<TeamMember, "id">) })));
      },
      () => setMembers([]),
    );
    return () => unsub();
  }, []);

  const visibleMembers = useMemo(
    () => (members.length ? members.filter((member) => member.visible !== false) : DEFAULT_TEAM_MEMBERS.map((member, index) => ({ ...member, id: `default-${index}` }))),
    [members],
  );

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-32">
        <section className="container mx-auto px-6 py-16">
          <div className="max-w-3xl mb-12">
            <h1 className="font-display text-5xl md:text-7xl mb-4"><span className="text-gradient">Tým</span> Mindwave</h1>
            <p className="text-lg text-muted-foreground">Lidé, kteří staví naše weby, aplikace, pluginy i digitální řešení — od strategie až po finální release.</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {visibleMembers.map((member) => {
              const links = [
                member.website && { label: "Web", value: member.website },
                member.email && { label: "Email", value: member.email },
                member.phone && { label: "Telefon", value: member.phone },
                member.instagram && { label: "Instagram", value: member.instagram },
                member.github && { label: "GitHub", value: member.github },
                member.linkedin && { label: "LinkedIn", value: member.linkedin },
                member.discord && { label: "Discord", value: member.discord },
              ].filter(Boolean) as { label: string; value: string }[];

              return (
                <article key={member.id} className="glass-strong rounded-2xl p-7 hover:glow-blue transition">
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div className="flex-1">
                      <div className="text-xs font-mono uppercase tracking-widest text-[var(--neon-cyan)] mb-2">{member.role}</div>
                      <h2 className="font-display text-3xl mb-2">{member.name}</h2>
                      <p className="text-sm text-foreground/85">{member.tagline}</p>
                    </div>
                    {member.avatarUrl ? (
                      <img src={member.avatarUrl} alt={member.name} className="h-16 w-16 rounded-2xl object-cover glow-purple" />
                    ) : (
                      <div className="h-14 w-14 rounded-2xl bg-[var(--gradient-hero)] glow-purple" />
                    )}
                  </div>

                  <p className="text-muted-foreground mb-6">{member.bio}</p>

                  <div className="grid sm:grid-cols-2 gap-3 text-sm">
                    {links.length > 0 ? (
                      links.map((link) => (
                        <div key={`${member.id}-${link.label}`} className="rounded-xl border border-border/60 bg-card/50 px-4 py-3">
                          <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1">{link.label}</div>
                          <div className="break-all text-foreground">{link.value}</div>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-xl border border-border/60 bg-card/50 px-4 py-3 text-muted-foreground sm:col-span-2">Kontakt a odkazy budou doplněny CEO v admin panelu.</div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}