import toolsRaw from "@/data/tools.json";
import type { Tool } from "@/types/tool";

export const tools = toolsRaw as unknown as Tool[];

export const categories = tools.reduce<{ key: string; label: string; count: number }[]>(
  (acc, t) => {
    const found = acc.find((c) => c.key === t.category);
    if (found) found.count += 1;
    else acc.push({ key: t.category, label: t.categoryLabel, count: 1 });
    return acc;
  },
  [],
);

export const priceTiers = ["Free", "Freemium", "Paid", "Quote-only"];

export function getTool(slug: string) {
  return tools.find((t) => t.slug === slug);
}

export function similarTools(tool: Tool, limit = 6) {
  return tools
    .filter((t) => t.slug !== tool.slug && t.category === tool.category)
    .sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0))
    .slice(0, limit);
}

export function formatStars(stars: number | null) {
  if (stars == null) return "—";
  if (stars >= 1000) return `${(stars / 1000).toFixed(1)}k`;
  return String(stars);
}

export const stats = {
  total: tools.length,
  oss: tools.filter((t) => t.isOpenSource).length,
  selfHost: tools.filter((t) => t.selfHosting === "Yes").length,
  docker: tools.filter((t) => t.dockerPull).length,
  appimage: tools.filter((t) => t.hasAppImage).length,
};
