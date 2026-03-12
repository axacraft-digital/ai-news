import { FeedItem } from "../types";

interface LobsterStory {
  short_id: string;
  title: string;
  url: string;
  score: number;
  created_at: string;
  description: string;
  submitter_user: { username: string };
  tags: string[];
  comment_count: number;
  comments_url: string;
}

export async function fetchLobsters(): Promise<FeedItem[]> {
  try {
    const res = await fetch("https://lobste.rs/hottest.json", {
      next: { revalidate: 3600 },
    });

    if (!res.ok) return [];

    const stories: LobsterStory[] = await res.json();

    return stories
      .filter((s) => {
        // Only include items from the last 48 hours
        const age = Date.now() - new Date(s.created_at).getTime();
        return age < 48 * 60 * 60 * 1000;
      })
      .map((s) => ({
        id: `lob-${s.short_id}`,
        title: s.title,
        url: s.url || s.comments_url,
        source: "lobsters" as const,
        score: 0,
        engagement: s.score,
        timestamp: s.created_at,
        description: s.description?.slice(0, 200) || undefined,
        author: s.submitter_user?.username,
        tags: s.tags,
      }));
  } catch (err) {
    console.error("Lobsters fetch error:", err);
    return [];
  }
}
