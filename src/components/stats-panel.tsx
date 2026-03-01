"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SessionStats } from "@/lib/speech-analytics";
import { MessageSquare, Clock, Zap, AlertTriangle } from "lucide-react";

interface StatsPanelProps {
  stats: SessionStats;
}

export function StatsPanel({ stats }: StatsPanelProps) {
  const minutes = Math.floor(stats.speakingDurationMs / 60000);
  const seconds = Math.floor((stats.speakingDurationMs % 60000) / 1000);

  return (
    <div className="grid grid-cols-2 gap-3">
      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
            <MessageSquare className="h-3.5 w-3.5" />
            Turns
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <div className="text-2xl font-bold">{stats.turnCount}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            Duration
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <div className="text-2xl font-bold">
            {minutes}:{seconds.toString().padStart(2, "0")}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5" />
            WPM
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <div className="text-2xl font-bold">{stats.wordsPerMinute}</div>
          <div className="text-xs text-muted-foreground">
            {stats.wordsPerMinute > 0 && stats.wordsPerMinute < 120
              ? "Slow pace"
              : stats.wordsPerMinute > 160
                ? "Fast pace"
                : stats.wordsPerMinute > 0
                  ? "Good pace"
                  : "—"}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" />
            Fillers
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <div className="text-2xl font-bold">{stats.totalFillerCount}</div>
          {Object.entries(stats.fillerWords).length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {Object.entries(stats.fillerWords)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 3)
                .map(([word, count]) => (
                  <Badge key={word} variant="secondary" className="text-xs">
                    {word} ({count})
                  </Badge>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
