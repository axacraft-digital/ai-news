import { aggregateFeed } from "@/lib/aggregator";
import { SOURCE_META } from "@/lib/types";
import type { FeedItem, Source } from "@/lib/types";

// Revalidate every hour
export const revalidate = 3600;

function timeAgo(timestamp: string): string {
  const seconds = Math.floor(
    (Date.now() - new Date(timestamp).getTime()) / 1000
  );
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 60
      ? "text-green-400"
      : score >= 35
        ? "text-yellow-400"
        : "text-zinc-500";
  return (
    <span className={`font-mono text-xs ${color}`} title="Relevance score">
      {score}
    </span>
  );
}

function SourceBadge({ source }: { source: Source }) {
  const meta = SOURCE_META[source];
  return (
    <span
      className={`badge-${source} inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide`}
    >
      {meta.icon}
    </span>
  );
}

function FeedCard({ item }: { item: FeedItem }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block rounded-lg border border-card-border bg-card p-4 transition-all hover:border-zinc-600 hover:bg-zinc-800/50"
    >
      <div className="flex items-start gap-3">
        <div className="flex flex-col items-center gap-1 pt-0.5">
          <SourceBadge source={item.source} />
          <ScoreBadge score={item.score} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-medium leading-snug text-zinc-100 group-hover:text-white">
            {item.title}
          </h3>
          {item.description && (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-500">
              {item.description}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-zinc-600">
            {item.author && <span>@{item.author}</span>}
            {item.engagement > 0 && (
              <span>{item.engagement.toLocaleString()} pts</span>
            )}
            <span>{timeAgo(item.timestamp)}</span>
            {item.tags?.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded bg-zinc-800 px-1.5 py-0.5 text-zinc-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </a>
  );
}

function SourceStats({
  stats,
  total,
}: {
  stats: Record<string, number>;
  total: number;
}) {
  return (
    <div className="flex flex-wrap gap-3 text-xs text-zinc-500">
      {Object.entries(stats).map(([source, count]) => (
        <span key={source} className="flex items-center gap-1">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{
              backgroundColor:
                SOURCE_META[source as Source]?.color || "#666",
            }}
          />
          {SOURCE_META[source as Source]?.name || source}: {count}
        </span>
      ))}
      <span className="text-zinc-400">| {total} relevant</span>
    </div>
  );
}

export default async function DashboardPage() {
  const feed = await aggregateFeed();
  const now = new Date();
  const dateStr = now.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Group by source
  const sourceGroups = feed.items.reduce(
    (acc, item) => {
      if (!acc[item.source]) acc[item.source] = [];
      acc[item.source].push(item);
      return acc;
    },
    {} as Record<Source, FeedItem[]>
  );

  return (
    <div className="mx-auto min-h-screen max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-8">
        <div className="flex items-baseline justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              AI Radar
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Daily intelligence for AI-first teams
            </p>
          </div>
          <div className="text-right text-xs text-zinc-600">
            <div>{dateStr}</div>
            <div>
              Updated{" "}
              {new Date(feed.fetchedAt).toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
        </div>
        <div className="mt-4">
          <SourceStats stats={feed.sourceStats} total={feed.items.length} />
        </div>
      </header>

      {/* Top Stories */}
      {feed.items.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-500">
            Top Stories
          </h2>
          <div className="grid gap-3">
            {feed.items.slice(0, 5).map((item) => (
              <FeedCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* By Source */}
      {Object.entries(sourceGroups).map(([source, items]) => {
        const meta = SOURCE_META[source as Source];
        if (!meta || items.length === 0) return null;
        return (
          <section key={source} className="mb-10">
            <div className="mb-4 flex items-center gap-2">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: meta.color }}
              />
              <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                {meta.name}
              </h2>
              <span className="text-[10px] text-zinc-700">
                {items.length} items
              </span>
            </div>
            <div className="grid gap-2">
              {items.slice(0, 15).map((item) => (
                <FeedCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        );
      })}

      {/* Empty state */}
      {feed.items.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <h2 className="mt-4 text-lg font-medium text-zinc-400">
            No signals yet
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            Sources are being fetched. Refresh in a few minutes.
          </p>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-12 border-t border-card-border pt-6 pb-8 text-center text-xs text-zinc-700">
        <p>
          AI Radar by Axacraft | Hacker News, GitHub, Reddit, ArXiv,
          Product Hunt, Lobste.rs, Tech RSS
        </p>
        <p className="mt-1">
          Refreshes hourly. Relevance scored against AI/agentic/dev-tooling taxonomy.
        </p>
      </footer>
    </div>
  );
}
