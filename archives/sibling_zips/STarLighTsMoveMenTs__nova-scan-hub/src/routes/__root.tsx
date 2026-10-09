import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "sonner";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { I18nProvider } from "@/lib/i18n";
import { Header } from "@/components/portal/Header";


function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center font-mono">
        <div className="text-[#00E5FF] text-6xl font-display font-black">404</div>
        <p className="mt-4 text-muted-foreground">// path not found in ranking index</p>
        <Link to="/" className="mt-6 inline-block rounded-md bg-primary px-4 py-2 text-primary-foreground font-medium hover:opacity-90">
          → return to /portal
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  useEffect(() => { reportLovableError(error, { boundary: "root" }); }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold">Systemfehler</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <button
          onClick={() => { router.invalidate(); reset(); }}
          className="mt-6 rounded-md bg-primary px-4 py-2 text-primary-foreground"
        >Retry</button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "SHINE_AI Ranking Portal – Top 50 AI Tools daily 08:44 CET" },
      { name: "description", content: "Täglich aggregiertes Top-50-Ranking der AI-Tools aus 1111 Ranking- und Benchmark-Portalen, inkl. validierter Install-Skripte für Docker, Kubernetes und Git." },
      { property: "og:title", content: "SHINE_AI Ranking Portal – Top 50 AI Tools daily 08:44 CET" },
      { property: "og:description", content: "Täglich aggregiertes Top-50-Ranking der AI-Tools aus 1111 Ranking- und Benchmark-Portalen, inkl. validierter Install-Skripte für Docker, Kubernetes und Git." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "SHINE_AI Ranking Portal – Top 50 AI Tools daily 08:44 CET" },
      { name: "twitter:description", content: "Täglich aggregiertes Top-50-Ranking der AI-Tools aus 1111 Ranking- und Benchmark-Portalen, inkl. validierter Install-Skripte für Docker, Kubernetes und Git." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/2568aa57-b81f-4d74-9b8e-046f0b2ddbd5/id-preview-5ea7fe6e--7ddd7d84-d088-4864-a573-ff022c1367a4.lovable.app-1785630285455.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/2568aa57-b81f-4d74-9b8e-046f0b2ddbd5/id-preview-5ea7fe6e--7ddd7d84-d088-4864-a573-ff022c1367a4.lovable.app-1785630285455.png" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Chivo:wght@300;700;900&family=JetBrains+Mono:wght@400;500;700&display=swap" },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="de" className="dark">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <div className="min-h-screen bg-[#050505] text-white">
          <Header />
          <Outlet />
        </div>
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#0A0A0A",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 0,
              color: "#F8FAFC",
              fontFamily: "JetBrains Mono, monospace",
              fontSize: 12,
            },
          }}
        />
      </I18nProvider>
    </QueryClientProvider>
  );
}

