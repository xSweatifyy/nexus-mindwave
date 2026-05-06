import { deleteApp, getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, signOut, type Auth } from "firebase/auth";
import { doc, getDoc, getFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAIilw7zGFn4rLYO1Wh6xjMZKcEFN6nb4M",
  authDomain: "mindwave-cz.firebaseapp.com",
  projectId: "mindwave-cz",
  storageBucket: "mindwave-cz.firebasestorage.app",
  messagingSenderId: "847932394896",
  appId: "1:847932394896:web:15ca4f29261b577b623715",
  measurementId: "G-S3GSPRH1Y8",
};

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);

// Username -> internal email mapping
export const usernameToEmail = (username: string) =>
  `${username.toLowerCase().trim()}@mindwave.internal`;

// CEO chráněný před smazáním
export const PROTECTED_CEO_USERNAME = "itz_andilek";

export type UserRole = "ceo" | "admin" | "team";

export const TEAM_ROLE_OPTIONS = ["CEO", "Admin", "Team member", "Spolupráce"] as const;
export type TeamRole = (typeof TEAM_ROLE_OPTIONS)[number];

export interface AppUser {
  uid: string;
  username: string;
  role: UserRole;
  displayName?: string;
  avatarUrl?: string;
  createdAt?: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: TeamRole;
  tagline: string;
  bio: string;
  email: string;
  phone: string;
  website: string;
  instagram: string;
  github: string;
  linkedin: string;
  discord: string;
  avatarUrl?: string;
  order: number;
  visible: boolean;
}

export const DEFAULT_TEAM_MEMBERS: Omit<TeamMember, "id">[] = [
  {
    name: "Mindwave CEO",
    role: "CEO",
    tagline: "Vize & produktová strategie",
    bio: "Řídí směr značky, kvalitu výstupu a finální dohled nad klíčovými projekty.",
    email: "", phone: "", website: "", instagram: "", github: "", linkedin: "", discord: "",
    order: 1, visible: true,
  },
];

export interface PortfolioProject {
  id: string;
  title: string;
  tag: string;
  description?: string;
  url?: string;
  gradient: string;
  order: number;
  visible: boolean;
}

export const PORTFOLIO_GRADIENT_OPTIONS = [
  "from-blue-500 to-purple-600",
  "from-cyan-500 to-blue-600",
  "from-purple-500 to-pink-600",
  "from-emerald-500 to-cyan-600",
  "from-orange-500 to-rose-600",
  "from-indigo-500 to-purple-600",
  "from-fuchsia-500 to-rose-600",
  "from-teal-500 to-emerald-600",
] as const;

// Žádné výchozí ukázky — portfolio se plně řídí z admin panelu
export const DEFAULT_PORTFOLIO: Omit<PortfolioProject, "id">[] = [];

export interface ServiceItem {
  id: string;
  icon: string;
  title: string;
  price: string;
  bullets: string[];
  order: number;
  visible: boolean;
}

export const DEFAULT_SERVICES: Omit<ServiceItem, "id">[] = [
  { icon: "💻", title: "Webové stránky", price: "od 15 000 Kč", bullets: ["Landing pages", "Firemní weby", "E-shopy", "SEO optimalizace"], order: 1, visible: true },
  { icon: "⚙️", title: "Webové aplikace", price: "od 50 000 Kč", bullets: ["SaaS platformy", "Dashboardy", "Real-time aplikace", "API integrace"], order: 2, visible: true },
  { icon: "🎮", title: "Herní pluginy", price: "od 5 000 Kč", bullets: ["Minecraft pluginy", "FiveM scripty", "Discord boti", "Custom systémy"], order: 3, visible: true },
  { icon: "🤖", title: "AI & Automatizace", price: "od 20 000 Kč", bullets: ["AI chatboti", "Workflow automatizace", "Data scraping", "API mosty"], order: 4, visible: true },
];

export interface SiteStats {
  projects: string;
  satisfaction: string;
  support: string;
  rating: string;
}

export interface PopupAnnouncement {
  id: string;
  title: string;
  body: string;
  imageUrl?: string;
  linkUrl?: string;
  linkLabel?: string;
  active: boolean;
  createdAt?: number;
}

export interface SiteSettings {
  maintenance: boolean;
  maintenanceMessage: string;
  emergency: boolean;
  emergencyMessage: string;
  theme: { primaryHue: number; accentHue: number; purpleHue: number };
  content: {
    heroBadge: string;
    heroTitle: string;
    heroSubtitle: string;
    heroCta: string;
    aboutText: string;
    aboutPhilosophyTitle: string;
    aboutPhilosophyText: string;
    contactEmail: string;
    footerTagline: string;
    servicesIntro: string;
  };
  stats: SiteStats;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  maintenance: false,
  maintenanceMessage: "Údržba webové stránky, omlouváme se, ale musíme to opravit.",
  emergency: false,
  emergencyMessage: "Web je dočasně nedostupný z bezpečnostních důvodů. Vrátíme se brzy.",
  theme: { primaryHue: 260, accentHue: 200, purpleHue: 310 },
  content: {
    heroBadge: "✦ DIGITAL CRAFT STUDIO",
    heroTitle: "Stavíme digitální budoucnost",
    heroSubtitle: "Webové stránky, aplikace, herní pluginy a digitální řešení na míru.",
    heroCta: "Spustit projekt",
    aboutText: "Jsme tým vývojářů, kteří milují kód, design a inovace. Tvoříme produkty, které posouvají hranice.",
    aboutPhilosophyTitle: "Naše filozofie",
    aboutPhilosophyText: "Věříme, že kód je umění. Každý pixel, každá funkce, každá milisekunda latence — všechno má smysl.",
    contactEmail: "hello@mindwave.cz",
    footerTagline: "Digital craft & futuristic web solutions.",
    servicesIntro: "Vyber si, co potřebuješ. Nebo si poskládej balíček na míru.",
  },
  stats: {
    projects: "120+",
    satisfaction: "98%",
    support: "24/7",
    rating: "5★",
  },
};

export async function withSecondaryFirebase<T>(
  handler: (ctx: { app: FirebaseApp; auth: Auth; db: Firestore }) => Promise<T>,
) {
  const appName = `mindwave-secondary-${
    typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Date.now()
  }`;
  const isolatedApp = initializeApp(firebaseConfig, appName);
  const isolatedAuth = getAuth(isolatedApp);
  const isolatedDb = getFirestore(isolatedApp);

  try {
    return await handler({ app: isolatedApp, auth: isolatedAuth, db: isolatedDb });
  } finally {
    await signOut(isolatedAuth).catch(() => undefined);
    await deleteApp(isolatedApp).catch(() => undefined);
  }
}

export async function getCurrentUserRole(uid: string) {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? ((snap.data().role as UserRole | undefined) ?? null) : null;
}

export async function waitForAuthReady() {
  if (typeof auth.authStateReady === "function") {
    await auth.authStateReady();
    return;
  }
  await new Promise<void>((resolve) => {
    const unsub = auth.onAuthStateChanged(() => { unsub(); resolve(); });
  });
}
