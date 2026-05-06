export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 grid-bg opacity-40" />
      <div className="absolute top-1/4 -left-40 w-[500px] h-[500px] rounded-full bg-[var(--neon-blue)] opacity-20 blur-[120px] animate-float" />
      <div className="absolute top-1/2 -right-40 w-[600px] h-[600px] rounded-full bg-[var(--neon-purple)] opacity-20 blur-[140px] animate-float" style={{ animationDelay: "2s" }} />
      <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] rounded-full bg-[var(--neon-cyan)] opacity-15 blur-[120px] animate-float" style={{ animationDelay: "4s" }} />
    </div>
  );
}
