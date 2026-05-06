import { Outlet, createRootRoute, HeadContent, Scripts, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { AuthProvider } from "@/lib/auth-context";
import { SettingsProvider } from "@/lib/settings-context";
import { MaintenanceGate } from "@/components/site/MaintenanceGate";
import { AnimatedBackground } from "@/components/site/AnimatedBackground";
import { ErrorScreen } from "@/components/site/ErrorScreen";
import { initSentryClient, captureClientError } from "@/lib/sentry";
import { recordError } from "@/lib/error-log";
import { getClientCorrelationId } from "@/lib/correlation";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 grid-bg">
      <div className="max-w-md text-center glass-strong rounded-2xl p-10 glow-blue">
        <h1 className="text-7xl font-display font-bold text-gradient">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Stránka nenalezena</h2>
        <p className="mt-2 text-sm text-muted-foreground">Tahle URL v naší dimenzi neexistuje.</p>
        <Link to="/" className="mt-6 inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:glow-blue transition">
          Zpět domů
        </Link>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Mindwave — Futuristic Web & App Development" },
      { name: "description", content: "Tým vývojářů zaměřený na webové stránky, aplikace, herní pluginy a digitální řešení." },
      { property: "og:title", content: "Mindwave — Futuristic Web & App Development" },
      { property: "og:description", content: "Tým vývojářů zaměřený na webové stránky, aplikace, herní pluginy a digitální řešení." },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "Mindwave — Futuristic Web & App Development" },
      { name: "twitter:description", content: "Tým vývojářů zaměřený na webové stránky, aplikace, herní pluginy a digitální řešení." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/9fe9a703-0f67-4cc1-a6c5-a7e1c9e1ff7f/id-preview-457b500d--cf58349e-aa2f-4390-a3f0-738100d963bb.lovable.app-1777262219675.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/9fe9a703-0f67-4cc1-a6c5-a7e1c9e1ff7f/id-preview-457b500d--cf58349e-aa2f-4390-a3f0-738100d963bb.lovable.app-1777262219675.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;900&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ({ error, reset }) => <ErrorScreen error={error} reset={reset} source="ssr" />,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function GlobalErrorTrap() {
  useEffect(() => {
    initSentryClient();
    const cid = getClientCorrelationId();

    const onError = (e: ErrorEvent) => {
      captureClientError(e.error ?? new Error(e.message), { type: "window.onerror" });
      void recordError({
        message: e.message || "window.onerror",
        source: "client",
        url: typeof window !== "undefined" ? window.location.href : undefined,
        stack: e.error?.stack,
        correlationId: cid,
        userAgent: navigator.userAgent,
      });
    };
    const onRejection = (e: PromiseRejectionEvent) => {
      const err = e.reason instanceof Error ? e.reason : new Error(String(e.reason));
      captureClientError(err, { type: "unhandledrejection" });
      void recordError({
        message: err.message,
        source: "client",
        url: typeof window !== "undefined" ? window.location.href : undefined,
        stack: err.stack,
        correlationId: cid,
        userAgent: navigator.userAgent,
      });
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}

function RootComponent() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <GlobalErrorTrap />
        <AnimatedBackground />
        <MaintenanceGate>
          <Outlet />
        </MaintenanceGate>
      </SettingsProvider>
    </AuthProvider>
  );
}
