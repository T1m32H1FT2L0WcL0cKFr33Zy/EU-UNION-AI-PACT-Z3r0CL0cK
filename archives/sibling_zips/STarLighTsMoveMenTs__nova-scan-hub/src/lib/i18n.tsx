import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Lang = "de" | "en";

const DICT: Record<Lang, Record<string, string>> = {
  de: {
    nav_dashboard: "Dashboard",
    nav_sources: "Portale",
    nav_timeline: "Timeline",
    nav_admin: "Admin",
    login: "Login",
    logout: "Logout",
    top_of_top: "top of the top",
    tools_top50: "TOP 50 AI TOOLS",
    thousand_eleven: "Aggregiert aus 1111 Ranking- & Benchmark-Portalen",
    portal_subtitle: "Auto-Refresh täglich 08:44 Europe/Berlin · Install-Pfade für Docker, K8s, Git",
    all_categories: "Alle Kategorien",
    all_groups: "Alle Gruppen",
    search_placeholder: "grep tool…",
    rank: "Rang",
    category: "Kategorie",
    sources: "Quellen",
    score: "Score",
    no_tools: "lade Feed…",
    live_status: "live status",
    berlin_time: "Berlin Zeit",
    next_refresh: "nächster Refresh",
    sources_scanned: "Quellen aktiv",
    catalog_total: "Katalog",
    last_generated: "Letzter Lauf",
    footer_text: "Autonomes Ranking-Aggregat · 08:44 CET Daily Build",
    install_scripts: "Install-Skripte",
    copy: "kopieren",
    copied: "kopiert",
    download: "download",
    view_repo: "Repository",
    validated: "validiert",
    unvalidated: "unvalidiert",
    ai_summary: "AI Summary",
    sources_catalog: "Quellen-Katalog",
    catalog_desc:
      "Ranking-, Benchmark- und Leaderboard-Portale im automatischen Read-Modus. Hover = News-Overlay.",
    show_active: "nur aktive",
    show_all: "alle zeigen",
    timeline_title: "CRAWL HISTORIE",
    tools_count: "Tools",
    crawl_now: "Crawl jetzt",
    description: "Beschreibung",
  },
  en: {
    nav_dashboard: "Dashboard",
    nav_sources: "Sources",
    nav_timeline: "Timeline",
    nav_admin: "Admin",
    login: "Login",
    logout: "Logout",
    top_of_top: "top of the top",
    tools_top50: "TOP 50 AI TOOLS",
    thousand_eleven: "Aggregated from 1111 ranking & benchmark portals",
    portal_subtitle: "Auto-refresh daily 08:44 Europe/Berlin · install paths for Docker, K8s, Git",
    all_categories: "All categories",
    all_groups: "All groups",
    search_placeholder: "grep tool…",
    rank: "Rank",
    category: "Category",
    sources: "Sources",
    score: "Score",
    no_tools: "loading feed…",
    live_status: "live status",
    berlin_time: "Berlin time",
    next_refresh: "next refresh",
    sources_scanned: "Sources active",
    catalog_total: "Catalog",
    last_generated: "Last run",
    footer_text: "Autonomous ranking aggregate · 08:44 CET daily build",
    install_scripts: "Install scripts",
    copy: "copy",
    copied: "copied",
    download: "download",
    view_repo: "Repository",
    validated: "validated",
    unvalidated: "unvalidated",
    ai_summary: "AI summary",
    sources_catalog: "Sources catalog",
    catalog_desc:
      "Ranking, benchmark and leaderboard portals in automatic read mode. Hover = news overlay.",
    show_active: "active only",
    show_all: "show all",
    timeline_title: "CRAWL HISTORY",
    tools_count: "Tools",
    crawl_now: "Crawl now",
    description: "Description",
  },
};

const Ctx = createContext<{ lang: Lang; t: (k: string) => string; toggle: () => void }>({
  lang: "de",
  t: (k) => k,
  toggle: () => {},
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("de");

  useEffect(() => {
    const stored = window.localStorage.getItem("shine_lang");
    if (stored === "de" || stored === "en") setLang(stored);
  }, []);

  const toggle = () => {
    setLang((prev) => {
      const next: Lang = prev === "de" ? "en" : "de";
      window.localStorage.setItem("shine_lang", next);
      return next;
    });
  };

  const t = (k: string) => DICT[lang][k] ?? k;

  return <Ctx.Provider value={{ lang, t, toggle }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  return useContext(Ctx);
}
