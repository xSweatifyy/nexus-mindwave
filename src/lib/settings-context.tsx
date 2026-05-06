import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db, DEFAULT_SETTINGS, type SiteSettings } from "./firebase";

interface SettingsCtx {
  settings: SiteSettings;
  loading: boolean;
  updateSettings: (patch: Partial<SiteSettings>) => Promise<void>;
}

const Ctx = createContext<SettingsCtx | null>(null);
const SETTINGS_DOC = doc(db, "config", "site");

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(
      SETTINGS_DOC,
      (snap) => {
        if (snap.exists()) {
          setSettings({ ...DEFAULT_SETTINGS, ...(snap.data() as Partial<SiteSettings>) });
        } else {
          setSettings(DEFAULT_SETTINGS);
        }
        setLoading(false);
      },
      () => setLoading(false),
    );
    return () => unsub();
  }, []);

  const updateSettings = async (patch: Partial<SiteSettings>) => {
    try {
      await setDoc(SETTINGS_DOC, patch, { merge: true });
    } catch (err) {
      console.error("[settings] updateSettings failed", err);
      throw err;
    }
  };

  // Apply theme to CSS vars in real-time
  useEffect(() => {
    const root = document.documentElement;
    const { primaryHue, accentHue, purpleHue } = settings.theme;
    root.style.setProperty("--primary", `oklch(0.7 0.22 ${primaryHue})`);
    root.style.setProperty("--ring", `oklch(0.7 0.22 ${primaryHue})`);
    root.style.setProperty("--accent", `oklch(0.7 0.22 ${accentHue})`);
    root.style.setProperty("--neon-blue", `oklch(0.7 0.22 ${primaryHue})`);
    root.style.setProperty("--neon-cyan", `oklch(0.8 0.18 ${accentHue})`);
    root.style.setProperty("--neon-purple", `oklch(0.65 0.28 ${purpleHue})`);
    root.style.setProperty(
      "--gradient-hero",
      `linear-gradient(135deg, oklch(0.7 0.22 ${primaryHue}) 0%, oklch(0.65 0.28 ${purpleHue}) 50%, oklch(0.8 0.18 ${accentHue}) 100%)`,
    );
  }, [settings.theme]);

  return <Ctx.Provider value={{ settings, loading, updateSettings }}>{children}</Ctx.Provider>;
}

export function useSettings() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}
