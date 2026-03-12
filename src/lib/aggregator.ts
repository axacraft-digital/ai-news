import { FeedItem } from "./types";
import { filterAndRank } from "./scorer";
import {
  fetchHackerNews,
  fetchGitHubTrending,
  fetchReddit,
  fetchLobsters,
  fetchArxiv,
  fetchProductHunt,
  fetchTechRSS,
  fetchAnthropic,
  fetchOpenAI,
} from "./sources";

export interface DailyFeed {
  items: FeedItem[];
  fetchedAt: string;
  sourceStats: Record<string, number>;
}

export async function aggregateFeed(): Promise<DailyFeed> {
  // Fetch all sources in parallel
  const results = await Promise.allSettled([
    fetchHackerNews(),
    fetchGitHubTrending(),
    fetchReddit(),
    fetchLobsters(),
    fetchArxiv(),
    fetchProductHunt(),
    fetchTechRSS(),
    fetchAnthropic(),
    fetchOpenAI(),
  ]);

  const allItems: FeedItem[] = [];
  const sourceNames = [
    "hackernews",
    "github",
    "reddit",
    "lobsters",
    "arxiv",
    "producthunt",
    "techrss",
    "anthropic",
    "openai",
  ];

  const sourceStats: Record<string, number> = {};

  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      const items = result.value;
      sourceStats[sourceNames[index]] = items.length;
      allItems.push(...items);
    } else {
      console.error(`Source ${sourceNames[index]} failed:`, result.reason);
      sourceStats[sourceNames[index]] = 0;
    }
  });

  // Score, filter, and rank
  const ranked = filterAndRank(allItems);

  return {
    items: ranked.slice(0, 100), // Top 100 items
    fetchedAt: new Date().toISOString(),
    sourceStats,
  };
}
