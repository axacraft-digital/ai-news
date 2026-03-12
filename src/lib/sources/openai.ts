import { FeedItem } from "../types";

const RSS_URL = "https://openai.com/blog/rss.xml";

export async function fetchOpenAI(): Promise<FeedItem[]> {
  const allItems: FeedItem[] = [];

  try {
    const res = await fetch(
      `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(RSS_URL)}`,
      { next: { revalidate: 3600 } }
    );

    if (!res.ok) return [];

    const data = await res.json();
    const items = data.items || [];

    for (const item of items) {
      const pubDate = item.pubDate || new Date().toISOString();
      // Only include items from the last 7 days
      const age = Date.now() - new Date(pubDate).getTime();
      if (age > 7 * 24 * 60 * 60 * 1000) continue;

      // Extract categories/tags
      const tags: string[] = [];
      if (item.categories && Array.isArray(item.categories)) {
        tags.push(...item.categories);
      }
      if (tags.length === 0) tags.push("OpenAI");

      allItems.push({
        id: `openai-${item.title?.slice(0, 40)?.replace(/\s+/g, "-")}`,
        title: item.title || "Untitled",
        url: item.link || "#",
        source: "openai",
        score: 0,
        engagement: 0,
        timestamp: pubDate,
        description: (item.description || item.content || "")
          .replace(/<[^>]*>/g, "")
          .slice(0, 200),
        author: item.author || undefined,
        tags,
      });
    }
  } catch (err) {
    console.error("OpenAI RSS fetch error:", err);
  }

  return allItems;
}
