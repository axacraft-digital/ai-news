import { FeedItem } from "../types";

interface ArxivEntry {
  title: string;
  link: string;
  summary: string;
  published: string;
  author: string;
}

function parseArxivXml(xml: string): ArxivEntry[] {
  const entries: ArxivEntry[] = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match;

  while ((match = entryRegex.exec(xml)) !== null) {
    const entry = match[1];

    const title = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.replace(/\s+/g, " ").trim() || "";
    const linkMatch = entry.match(/<id>([\s\S]*?)<\/id>/);
    const link = linkMatch?.[1]?.trim() || "";
    const summary = entry.match(/<summary>([\s\S]*?)<\/summary>/)?.[1]?.replace(/\s+/g, " ").trim() || "";
    const published = entry.match(/<published>([\s\S]*?)<\/published>/)?.[1]?.trim() || "";
    const author = entry.match(/<name>([\s\S]*?)<\/name>/)?.[1]?.trim() || "";

    if (title && link) {
      entries.push({ title, link, summary, published, author });
    }
  }

  return entries;
}

export async function fetchArxiv(): Promise<FeedItem[]> {
  try {
    const queries = [
      "cat:cs.AI+AND+agent",
      "cat:cs.CL+AND+large+language+model",
      "cat:cs.SE+AND+code+generation",
    ];

    const allItems: FeedItem[] = [];

    for (const q of queries) {
      const params = new URLSearchParams({
        search_query: q,
        start: "0",
        max_results: "15",
        sortBy: "submittedDate",
        sortOrder: "descending",
      });

      const res = await fetch(
        `http://export.arxiv.org/api/query?${params}`,
        { next: { revalidate: 3600 } }
      );

      if (!res.ok) continue;

      const xml = await res.text();
      const entries = parseArxivXml(xml);

      for (const entry of entries) {
        allItems.push({
          id: `arxiv-${entry.link.split("/abs/")[1] || entry.link}`,
          title: entry.title,
          url: entry.link,
          source: "arxiv",
          score: 0,
          engagement: 0,
          timestamp: entry.published,
          description: entry.summary.slice(0, 250),
          author: entry.author,
        });
      }
    }

    // Dedupe
    const seen = new Set<string>();
    return allItems.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  } catch (err) {
    console.error("ArXiv fetch error:", err);
    return [];
  }
}
