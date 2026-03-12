import { FeedItem } from "../types";

const HN_SEARCH_URL = "https://hn.algolia.com/api/v1/search";

interface HNHit {
  objectID: string;
  title: string;
  url: string;
  author: string;
  points: number;
  created_at: string;
  story_text?: string;
  _tags?: string[];
}

export async function fetchHackerNews(): Promise<FeedItem[]> {
  try {
    // Search for AI-related stories from the last 24 hours
    const oneDayAgo = Math.floor(Date.now() / 1000) - 86400;
    const queries = [
      "AI agent LLM",
      "Claude OpenAI GPT",
      "developer tools AI",
      "open source AI",
      "code generation",
    ];

    const allItems: FeedItem[] = [];

    for (const query of queries) {
      const params = new URLSearchParams({
        query,
        tags: "story",
        numericFilters: `created_at_i>${oneDayAgo}`,
        hitsPerPage: "20",
      });

      const res = await fetch(`${HN_SEARCH_URL}?${params}`, {
        next: { revalidate: 3600 },
      });

      if (!res.ok) continue;

      const data = await res.json();
      const hits: HNHit[] = data.hits || [];

      for (const hit of hits) {
        if (!hit.title) continue;
        allItems.push({
          id: `hn-${hit.objectID}`,
          title: hit.title,
          url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
          source: "hackernews",
          score: 0,
          engagement: hit.points || 0,
          timestamp: hit.created_at,
          author: hit.author,
          description: hit.story_text?.slice(0, 200),
        });
      }
    }

    // Dedupe by ID
    const seen = new Set<string>();
    return allItems.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  } catch (err) {
    console.error("HN fetch error:", err);
    return [];
  }
}
