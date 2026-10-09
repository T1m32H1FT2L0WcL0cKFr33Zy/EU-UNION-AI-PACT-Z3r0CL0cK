// Server-only Helper für News-Aggregation aus RSS/Atom-Feeds der Ranking-Portale.

export type ParsedNews = {
  title: string;
  url: string;
  summary: string | null;
  published_at: string | null;
};

const FEED_CANDIDATES = ["/rss.xml", "/feed", "/rss", "/atom.xml", "/feed.xml", "/index.xml", "/blog/rss.xml"];

function abs(base: string, href: string) {
  try {
    return new URL(href, base).toString();
  } catch {
    return null;
  }
}

async function tryFetch(url: string, accept: string) {
  try {
    const res = await fetch(url, {
      headers: { "user-agent": "ShineAI-Portal/1.0 (+ranking aggregator)", accept },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

function stripTags(s: string) {
  return s
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function pick(block: string, tag: string) {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return m ? stripTags(m[1]) : null;
}

function pickLink(block: string, base: string) {
  const atom = block.match(/<link[^>]*rel=["']?alternate["']?[^>]*href=["']([^"']+)["']/i)
    ?? block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  if (atom) return abs(base, atom[1]);
  const rss = pick(block, "link");
  return rss ? abs(base, rss) : null;
}

function parseFeed(xml: string, base: string, limit: number): ParsedNews[] {
  const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) ?? [];
  const items: ParsedNews[] = [];
  for (const b of blocks.slice(0, limit)) {
    const title = pick(b, "title");
    const url = pickLink(b, base);
    if (!title || !url) continue;
    const summary = pick(b, "description") ?? pick(b, "summary") ?? pick(b, "content");
    const date = pick(b, "pubDate") ?? pick(b, "published") ?? pick(b, "updated") ?? pick(b, "dc:date");
    let iso: string | null = null;
    if (date) {
      const d = new Date(date);
      if (!Number.isNaN(d.getTime())) iso = d.toISOString();
    }
    items.push({
      title: title.slice(0, 300),
      url,
      summary: summary ? summary.slice(0, 600) : null,
      published_at: iso,
    });
  }
  return items;
}

/** Findet einen Feed für die Seite und liefert die neuesten Einträge. */
export async function fetchSourceNews(pageUrl: string, limit = 8): Promise<ParsedNews[]> {
  const html = await tryFetch(pageUrl, "text/html,application/xhtml+xml,application/xml");

  if (html && /<(rss|feed)[\s>]/i.test(html.slice(0, 500))) {
    return parseFeed(html, pageUrl, limit);
  }

  const candidates: string[] = [];
  if (html) {
    const links = html.matchAll(
      /<link[^>]+type=["'](?:application\/rss\+xml|application\/atom\+xml)["'][^>]*>/gi,
    );
    for (const l of links) {
      const href = l[0].match(/href=["']([^"']+)["']/i);
      const a = href ? abs(pageUrl, href[1]) : null;
      if (a) candidates.push(a);
    }
  }
  try {
    const origin = new URL(pageUrl).origin;
    for (const p of FEED_CANDIDATES) candidates.push(origin + p);
  } catch {
    /* ignore */
  }

  for (const c of Array.from(new Set(candidates)).slice(0, 6)) {
    const xml = await tryFetch(c, "application/rss+xml, application/atom+xml, application/xml, text/xml");
    if (xml && /<(rss|feed|rdf:RDF)[\s>]/i.test(xml.slice(0, 800))) {
      const items = parseFeed(xml, c, limit);
      if (items.length) return items;
    }
  }
  return [];
}
