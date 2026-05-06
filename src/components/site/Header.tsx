import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth-context";
import logo from "@/assets/mindwave_logo.png";

export function Header() {
  const { user } = useAuth();
  return (
    <header className="fixed top-0 inset-x-0 z-50 glass-strong">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-4 group">
          <img src={logo} alt="Mindwave logo" className="h-14 w-auto object-contain drop-shadow-[0_0_24px_color-mix(in_oklab,var(--neon-cyan)_45%,transparent)]" />
          <span className="font-display text-xl font-bold tracking-wider">MINDWAVE</span>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "text-gradient" }} className="hover:text-[var(--neon-cyan)] transition">Domů</Link>
          <Link to="/services" activeProps={{ className: "text-gradient" }} className="hover:text-[var(--neon-cyan)] transition">Služby</Link>
          <Link to="/portfolio" activeProps={{ className: "text-gradient" }} className="hover:text-[var(--neon-cyan)] transition">Portfolio</Link>
          <Link to="/team" activeProps={{ className: "text-gradient" }} className="hover:text-[var(--neon-cyan)] transition">Tým</Link>
          <Link to="/about" activeProps={{ className: "text-gradient" }} className="hover:text-[var(--neon-cyan)] transition">O nás</Link>
          <Link to="/contact" activeProps={{ className: "text-gradient" }} className="hover:text-[var(--neon-cyan)] transition">Kontakt</Link>
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <Link to="/admin" className="px-4 py-2 rounded-lg glass hover:glow-blue transition text-sm font-semibold">
              Admin
            </Link>
          ) : (
            <Link to="/login" className="px-4 py-2 rounded-lg glass hover:glow-blue transition text-sm font-semibold">
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
