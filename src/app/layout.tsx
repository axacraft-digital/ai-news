import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Radar | Daily Intelligence for AI-First Teams",
  description:
    "Curated daily feed of AI tools, agentic workflows, developer tooling, and LLM ecosystem news from Hacker News, GitHub, Reddit, ArXiv, and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
