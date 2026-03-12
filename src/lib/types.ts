export interface FeedItem {
  id: string;
  title: string;
  url: string;
  source: Source;
  score: number;
  engagement: number;
  timestamp: string;
  description?: string;
  author?: string;
  tags?: string[];
}

export type Source =
  | "hackernews"
  | "github"
  | "reddit"
  | "producthunt"
  | "arxiv"
  | "lobsters"
  | "techrss"
  | "anthropic"
  | "openai";

export interface SourceMeta {
  name: string;
  icon: string;
  color: string;
  url: string;
}

export const SOURCE_META: Record<Source, SourceMeta> = {
  hackernews: {
    name: "Hacker News",
    icon: "Y",
    color: "#FF6600",
    url: "https://news.ycombinator.com",
  },
  github: {
    name: "GitHub Trending",
    icon: "GH",
    color: "#6e40c9",
    url: "https://github.com/trending",
  },
  reddit: {
    name: "Reddit",
    icon: "R",
    color: "#FF4500",
    url: "https://reddit.com",
  },
  producthunt: {
    name: "Product Hunt",
    icon: "PH",
    color: "#DA552F",
    url: "https://producthunt.com",
  },
  arxiv: {
    name: "ArXiv",
    icon: "Ax",
    color: "#B31B1B",
    url: "https://arxiv.org",
  },
  lobsters: {
    name: "Lobste.rs",
    icon: "L",
    color: "#AC130D",
    url: "https://lobste.rs",
  },
  techrss: {
    name: "Tech News",
    icon: "TN",
    color: "#0066CC",
    url: "#",
  },
  anthropic: {
    name: "Anthropic",
    icon: "A",
    color: "#D4A27F",
    url: "https://www.anthropic.com/news",
  },
  openai: {
    name: "OpenAI",
    icon: "OA",
    color: "#10A37F",
    url: "https://openai.com/blog",
  },
};
