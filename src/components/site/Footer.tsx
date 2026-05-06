import { useSettings } from "@/lib/settings-context";
import logo from "@/assets/mindwave_logo.png";

export function Footer() {
  const { settings } = useSettings();
  return (
    <footer className="border-t border-border/50 mt-32 py-12 glass-strong">
      <div className="container mx-auto px-6 grid md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <img src={logo} alt="Mindwave logo" className="h-10 w-auto object-contain drop-shadow-[0_0_18px_color-mix(in_oklab,var(--neon-cyan)_45%,transparent)]" />
            <span className="font-display text-lg font-bold tracking-wider">MINDWAVE</span>
          </div>
          <p className="text-sm text-muted-foreground">{settings.content.footerTagline}</p>
        </div>
        <div>
          <h4 className="font-display text-sm mb-3 text-gradient">Služby</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>Webové stránky</li>
            <li>Webové aplikace</li>
            <li>Herní pluginy</li>
            <li>Digitální řešení</li>
          </ul>
        </div>
        <div>
          <h4 className="font-display text-sm mb-3 text-gradient">Kontakt</h4>
          <p className="text-sm text-muted-foreground">{settings.content.contactEmail}</p>
          <p className="text-sm text-muted-foreground mt-1">© {new Date().getFullYear()} Mindwave</p>
        </div>
      </div>
    </footer>
  );
}
