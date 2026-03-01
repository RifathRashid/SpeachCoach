"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { SessionStats } from "@/lib/speech-analytics";
import { Trophy } from "lucide-react";

interface SessionSummaryProps {
  stats: SessionStats;
  onClose: () => void;
}

function getScores(stats: SessionStats) {
  // Simple heuristic scoring
  const fillerRate =
    stats.wordCount > 0 ? stats.totalFillerCount / stats.wordCount : 0;
  const fillerScore = Math.max(1, Math.round(10 - fillerRate * 100));

  const wpm = stats.wordsPerMinute;
  const pacingScore =
    wpm === 0
      ? 5
      : wpm >= 120 && wpm <= 160
        ? 9
        : wpm >= 100 && wpm <= 180
          ? 7
          : 5;

  const clarityScore = Math.max(
    1,
    Math.round(10 - stats.hedgingPhrases.length * 1.5)
  );

  const overallScore = Math.round(
    (fillerScore + pacingScore + clarityScore) / 3
  );

  return { fillerScore, pacingScore, clarityScore, overallScore };
}

function ScoreBar({ label, score }: { label: string; score: number }) {
  const color =
    score >= 8
      ? "bg-green-500"
      : score >= 6
        ? "bg-yellow-500"
        : "bg-red-500";

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-bold">{score}/10</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${color}`}
          style={{ width: `${score * 10}%` }}
        />
      </div>
    </div>
  );
}

export function SessionSummary({ stats, onClose }: SessionSummaryProps) {
  const { fillerScore, pacingScore, clarityScore, overallScore } =
    getScores(stats);

  const minutes = Math.floor(stats.speakingDurationMs / 60000);
  const seconds = Math.floor((stats.speakingDurationMs % 60000) / 1000);

  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-2">
          <Trophy className="h-10 w-10 text-yellow-500" />
        </div>
        <CardTitle className="text-2xl">Session Complete</CardTitle>
        <CardDescription>
          {minutes}m {seconds}s &middot; {stats.wordCount} words &middot;{" "}
          {stats.turnCount} turns
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <ScoreBar label="Filler Words" score={fillerScore} />
          <ScoreBar label="Pacing" score={pacingScore} />
          <ScoreBar label="Clarity" score={clarityScore} />
          <Separator />
          <ScoreBar label="Overall" score={overallScore} />
        </div>

        {stats.totalFillerCount > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2">Filler Words Used</h4>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(stats.fillerWords)
                .sort(([, a], [, b]) => b - a)
                .map(([word, count]) => (
                  <Badge key={word} variant="outline">
                    &ldquo;{word}&rdquo; &times; {count}
                  </Badge>
                ))}
            </div>
          </div>
        )}

        {stats.hedgingPhrases.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2">Hedging Language</h4>
            <div className="flex flex-wrap gap-1.5">
              {stats.hedgingPhrases.map((phrase) => (
                <Badge key={phrase} variant="outline">
                  &ldquo;{phrase}&rdquo;
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div className="text-sm text-muted-foreground space-y-1">
          <p>
            <strong>Pace:</strong> {stats.wordsPerMinute} WPM
            {stats.wordsPerMinute >= 120 && stats.wordsPerMinute <= 160
              ? " (ideal range)"
              : stats.wordsPerMinute > 160
                ? " (consider slowing down)"
                : stats.wordsPerMinute > 0
                  ? " (try speaking a bit faster)"
                  : ""}
          </p>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
        >
          Start New Session
        </button>
      </CardContent>
    </Card>
  );
}
