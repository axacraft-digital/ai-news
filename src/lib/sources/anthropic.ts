import { FeedItem } from "../types";

const ANTHROPIC_PAGES = [
  { url: "https://www.anthropic.com/news", tag: "Anthropic News" },
  { url: "https://www.anthropic.com/engineering", tag: "Anthropic Engineering" },
  { url: "https://www.anthropic.com/research", tag: "Anthropic Research" },
];

interface PageItem {
  title: string;
  url: string;
  date?: string;
  description?: string;
}

function extractItems(html: string, baseTag: string): PageItem[] {
  const items: PageItem[] = [];

  // Match anchor tags that link to /news/, /engineering/, or /research/ articles
  const linkPattern =
    /<a[^>]*href=["'](\/(?:news|engineering|research)\/[^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;

  const seen = new Set<string>();

  while ((match = linkPattern.exec(html)) !== null) {
    const path = match[1];
    const inner = match[2];

    // Skip duplicates and non-article links
    if (seen.has(path)) continue;
    if (path.endsWith("/news") || path.endsWith("/engineering") || path.endsWith("/research"))
      continue;
    seen.add(path);

    // Extract text content from the inner HTML
    const text = inner.replace(/<[^>]*>/g, "").trim();
    if (!text || text.length < 10) continue;

    items.push({
      title: text.split("\n")[0].trim().slice(0, 200),
      url: `https://www.anthropic.com${path}`,
      description: text.length > 60 ? text.slice(0, 200) : undefined,
      date: undefined,
    });
  }

  // Try to extract dates from time elements or date-like patterns near article links
  const timePattern = /<time[^>]*datetime=["']([^"']+)["']/gi;
  const dates: string[] = [];
  let timeMatch;
  while ((timeMatch = timePattern.exec(html)) !== null) {
    dates.push(timeMatch[1]);
  }

  // Assign dates to items if counts match (common in blog listing pages)
  if (dates.length === items.length) {
    items.forEach((item, i) => {
      item.date = dates[i];
    });
  }

  return items;
}

export async function fetchAnthropic(): Promise<FeedItem[]> {
  const allItems: FeedItem[] = [];
  const seen = new Set<string>();

  for (const page of ANTHROPIC_PAGES) {
    try {
      const res = await fetch(page.url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; AI-Radar/1.0; +https://github.com/axacraft-digital/ai-news)",
        },
        next: { revalidate: 3600 },
      });

      if (!res.ok) continue;

      const html = await res.text();
      const items = extractItems(html, page.tag);

      for (const item of items) {
        if (seen.has(item.url)) continue;
        seen.add(item.url);

        // Only include items from the last 7 days (Anthropic posts less frequently)
        if (item.date) {
          const age = Date.now() - new Date(item.date).getTime();
          if (age > 7 * 24 * 60 * 60 * 1000) continue;
        }

        allItems.push({
          id: `anthropic-${item.url.split("/").pop()}`,
          title: item.title,
          url: item.url,
          source: "anthropic",
          score: 0,
          engagement: 0,
          timestamp: item.date || new Date().toISOString(),
          description: item.description,
          tags: [page.tag],
        });
      }
    } catch (err) {
      console.error(`Anthropic fetch error for ${page.url}:`, err);
    }
  }

  return allItems;
}
