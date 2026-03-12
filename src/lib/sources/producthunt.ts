import { FeedItem } from "../types";

interface PHPost {
  title: string;
  link: string;
  contentSnippet?: string;
  isoDate?: string;
  creator?: string;
}

/**
 * Product Hunt doesn't have a free public API anymore,
 * so we parse their RSS feed via a public RSS-to-JSON proxy.
 */
export async function fetchProductHunt(): Promise<FeedItem[]> {
  try {
    // Use rss2json public endpoint to parse PH RSS
    const res = await fetch(
      "https://api.rss2json.com/v1/api.json?rss_url=https://www.producthunt.com/feed",
      { next: { revalidate: 3600 } }
    );

    if (!res.ok) return [];

    const data = await res.json();
    const items = data.items || [];

    return items.map((item: Record<string, string>, i: number) => ({
      id: `ph-${i}-${item.title?.slice(0, 20)}`,
      title: item.title || "Untitled",
      url: item.link || "https://producthunt.com",
      source: "producthunt" as const,
      score: 0,
      engagement: 0,
      timestamp: item.pubDate || new Date().toISOString(),
      description: (item.description || item.content || "")
        .replace(/<[^>]*>/g, "")
        .slice(0, 200),
      author: item.author || undefined,
    }));
  } catch (err) {
    console.error("Product Hunt fetch error:", err);
    return [];
  }
}
