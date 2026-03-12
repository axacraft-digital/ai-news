/**
 * Relevance scoring engine.
 * Scores feed items 0-100 based on keyword relevance to
 * AI-first agency work, agentic workflows, dev tooling, and LLM ecosystem.
 */

const HIGH_SIGNAL_KEYWORDS = [
  // Agentic / LLM tooling
  "agent", "agentic", "mcp", "model context protocol", "tool use",
  "function calling", "rag", "retrieval augmented", "langchain", "langgraph",
  "autogen", "crewai", "openai", "anthropic", "claude", "gpt-4", "gpt-5",
  "o1", "o3", "codex", "openclaw", "cursor", "copilot", "cline", "aider",
  "claude code", "devin", "swe-bench", "swe-agent",
  // Dev tooling
  "cli tool", "developer tool", "devtool", "sdk", "api", "framework",
  "open source", "self-hosted", "vercel", "nextjs", "next.js", "supabase",
  "prisma", "drizzle", "turborepo", "monorepo",
  // AI infrastructure
  "fine-tune", "fine-tuning", "lora", "qlora", "inference", "llm",
  "large language model", "embedding", "vector database", "pinecone",
  "weaviate", "chroma", "qdrant", "ollama", "llama", "mistral", "gemini",
  "groq", "together ai", "replicate", "hugging face", "huggingface",
  "transformer", "diffusion", "stable diffusion", "midjourney", "flux",
  "comfyui",
  // Workflow / automation
  "automation", "workflow", "n8n", "zapier", "make.com", "pipedream",
  "scraping", "web scraper", "playwright", "puppeteer", "selenium",
  "browser automation", "rpa",
  // AI design / creative
  "ai design", "figma", "v0", "bolt", "lovable", "windsurf",
  // Code generation
  "code generation", "code gen", "codegen", "ai coding", "pair programming",
  "code review", "ai code",
  // Business / agency
  "saas", "b2b", "startup", "side project", "indie hacker", "no-code",
  "low-code", "white label", "api-first",
];

const MEDIUM_SIGNAL_KEYWORDS = [
  "machine learning", "deep learning", "neural network", "python",
  "typescript", "javascript", "rust", "golang", "docker", "kubernetes",
  "microservices", "serverless", "edge computing", "webassembly", "wasm",
  "database", "postgres", "redis", "real-time", "streaming",
  "computer vision", "nlp", "natural language", "speech", "tts", "stt",
  "voice", "multimodal", "benchmark", "evaluation", "prompt engineering",
  "prompt", "chatbot", "assistant", "plugin", "extension", "marketplace",
];

const NOISE_KEYWORDS = [
  "crypto", "bitcoin", "ethereum", "nft", "blockchain", "web3",
  "metaverse", "dating", "gossip", "celebrity", "meme coin",
  "sports score", "fantasy league",
];

export function scoreItem(title: string, description?: string): number {
  const text = `${title} ${description || ""}`.toLowerCase();

  let score = 0;
  let highHits = 0;
  let mediumHits = 0;

  for (const kw of HIGH_SIGNAL_KEYWORDS) {
    if (text.includes(kw.toLowerCase())) {
      highHits++;
    }
  }

  for (const kw of MEDIUM_SIGNAL_KEYWORDS) {
    if (text.includes(kw.toLowerCase())) {
      mediumHits++;
    }
  }

  for (const kw of NOISE_KEYWORDS) {
    if (text.includes(kw.toLowerCase())) {
      score -= 30;
    }
  }

  // High signal: first hit = 40pts, diminishing returns after
  score += Math.min(highHits * 25, 80);
  // Medium signal: first hit = 15pts, diminishing
  score += Math.min(mediumHits * 10, 30);

  return Math.max(0, Math.min(100, score));
}

export function filterAndRank(items: FeedItem[]): FeedItem[] {
  return items
    .map((item) => ({
      ...item,
      score: scoreItem(item.title, item.description),
    }))
    .filter((item) => item.score >= 15)
    .sort((a, b) => {
      // Primary: relevance score. Secondary: engagement.
      if (b.score !== a.score) return b.score - a.score;
      return b.engagement - a.engagement;
    });
}

// Re-export for type usage
import type { FeedItem } from "./types";
