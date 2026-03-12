import { FeedItem } from "../types";

interface GHRepo {
  id: number;
  full_name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  created_at: string;
  pushed_at: string;
  owner: { login: string };
  topics?: string[];
}

export async function fetchGitHubTrending(): Promise<FeedItem[]> {
  try {
    // GitHub Search API: repos created or pushed recently with AI-related topics
    const oneDayAgo = new Date(Date.now() - 86400 * 1000)
      .toISOString()
      .split("T")[0];

    const queries = [
      "ai agent",
      "llm tool",
      "langchain",
      "claude mcp",
      "code generation ai",
      "agentic workflow",
    ];

    const allItems: FeedItem[] = [];

    for (const q of queries) {
      const params = new URLSearchParams({
        q: `${q} pushed:>${oneDayAgo}`,
        sort: "stars",
        order: "desc",
        per_page: "10",
      });

      const res = await fetch(
        `https://api.github.com/search/repositories?${params}`,
        {
          headers: { Accept: "application/vnd.github.v3+json" },
          next: { revalidate: 3600 },
        }
      );

      if (!res.ok) continue;

      const data = await res.json();
      const repos: GHRepo[] = data.items || [];

      for (const repo of repos) {
        allItems.push({
          id: `gh-${repo.id}`,
          title: repo.full_name,
          url: repo.html_url,
          source: "github",
          score: 0,
          engagement: repo.stargazers_count,
          timestamp: repo.pushed_at,
          description: repo.description?.slice(0, 200) || undefined,
          author: repo.owner.login,
          tags: repo.topics,
        });
      }
    }

    const seen = new Set<string>();
    return allItems.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  } catch (err) {
    console.error("GitHub fetch error:", err);
    return [];
  }
}
