import { FeedItem } from "../types";

interface RedditPost {
  data: {
    id: string;
    title: string;
    url: string;
    permalink: string;
    author: string;
    score: number;
    created_utc: number;
    selftext?: string;
    subreddit: string;
    link_flair_text?: string;
  };
}

const SUBREDDITS = [
  "LocalLLaMA",
  "MachineLearning",
  "artificial",
  "ChatGPT",
  "ClaudeAI",
  "SideProject",
  "selfhosted",
];

export async function fetchReddit(): Promise<FeedItem[]> {
  const allItems: FeedItem[] = [];

  for (const sub of SUBREDDITS) {
    try {
      const res = await fetch(
        `https://www.reddit.com/r/${sub}/hot.json?limit=15&t=day`,
        {
          headers: {
            "User-Agent": "AI-News-Dashboard/1.0",
          },
          next: { revalidate: 3600 },
        }
      );

      if (!res.ok) continue;

      const data = await res.json();
      const posts: RedditPost[] = data?.data?.children || [];

      for (const post of posts) {
        const p = post.data;
        if (!p.title) continue;

        allItems.push({
          id: `reddit-${p.id}`,
          title: p.title,
          url: p.url.startsWith("/")
            ? `https://reddit.com${p.url}`
            : p.url || `https://reddit.com${p.permalink}`,
          source: "reddit",
          score: 0,
          engagement: p.score || 0,
          timestamp: new Date(p.created_utc * 1000).toISOString(),
          description: p.selftext?.slice(0, 200) || undefined,
          author: p.author,
          tags: [p.subreddit, p.link_flair_text].filter(Boolean) as string[],
        });
      }
    } catch (err) {
      console.error(`Reddit r/${sub} fetch error:`, err);
    }
  }

  return allItems;
}
