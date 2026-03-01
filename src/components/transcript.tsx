"use client";

import { useEffect, useRef } from "react";
import { TranscriptEntry } from "@/lib/speech-analytics";
import { cn } from "@/lib/utils";

interface TranscriptProps {
  entries: TranscriptEntry[];
}

export function Transcript({ entries }: TranscriptProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [entries]);

  if (entries.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
        Start speaking to see your transcript...
      </div>
    );
  }

  return (
    <div className="space-y-3 overflow-y-auto max-h-[400px] p-4">
      {entries.map((entry, i) => (
        <div
          key={i}
          className={cn(
            "flex",
            entry.role === "user" ? "justify-end" : "justify-start"
          )}
        >
          <div
            className={cn(
              "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm",
              entry.role === "user"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-foreground"
            )}
          >
            <div className="font-medium text-xs mb-1 opacity-70">
              {entry.role === "user" ? "You" : "Coach"}
            </div>
            {entry.text}
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
