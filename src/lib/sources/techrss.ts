import { FeedItem } from "../types";

const RSS_FEEDS = [
  "https://techcrunch.com/category/artificial-intelligence/feed/",
  "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml",
  "https://arstechnica.com/ai/feed/",
];

export async function fetchTechRSS(): Promise<FeedItem[]> {
  const allItems: FeedItem[] = [];

  for (const feedUrl of RSS_FEEDS) {
    try {
      const res = await fetch(
        `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}`,
        { next: { revalidate: 3600 } }
      );

      if (!res.ok) continue;

      const data = await res.json();
      const items = data.items || [];

      const sourceName = feedUrl.includes("techcrunch")
        ? "TechCrunch"
        : feedUrl.includes("theverge")
          ? "The Verge"
          : "Ars Technica";

      for (const item of items) {
        const pubDate = item.pubDate || new Date().toISOString();
        // Only include items from the last 48 hours
        const age = Date.now() - new Date(pubDate).getTime();
        if (age > 48 * 60 * 60 * 1000) continue;

        allItems.push({
          id: `rss-${sourceName}-${item.title?.slice(0, 30)}`,
          title: item.title || "Untitled",
          url: item.link || "#",
          source: "techrss",
          score: 0,
          engagement: 0,
          timestamp: pubDate,
          description: (item.description || item.content || "")
            .replace(/<[^>]*>/g, "")
            .slice(0, 200),
          author: item.author || undefined,
          tags: [sourceName],
        });
      }
    } catch (err) {
      console.error(`RSS fetch error for ${feedUrl}:`, err);
    }
  }

  return allItems;
}
