"use client";

import { useEffect, useState } from "react";

export function TimeAgo({ timestamp }: { timestamp: string }) {
  const [text, setText] = useState("");

  useEffect(() => {
    function compute() {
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
    setText(compute());
  }, [timestamp]);

  return <span suppressHydrationWarning>{text}</span>;
}

export function FormattedDate({ iso }: { iso: string }) {
  const [text, setText] = useState("");

  useEffect(() => {
    setText(
      new Date(iso).toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    );
  }, [iso]);

  return <span suppressHydrationWarning>{text}</span>;
}

export function FormattedTime({ iso }: { iso: string }) {
  const [text, setText] = useState("");

  useEffect(() => {
    setText(
      new Date(iso).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  }, [iso]);

  return <span suppressHydrationWarning>{text}</span>;
}
