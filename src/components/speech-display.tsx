"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SampleSpeech } from "@/lib/sample-speeches";
import { BookOpen, Clock } from "lucide-react";

interface SpeechDisplayProps {
  speech: SampleSpeech;
  isReading: boolean;
}

export function SpeechDisplay({ speech, isReading }: SpeechDisplayProps) {
  return (
    <Card className={isReading ? "border-primary/50 shadow-lg" : ""}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            {speech.title}
          </CardTitle>
          <div className="flex gap-2">
            <Badge variant="secondary">{speech.category}</Badge>
            <Badge variant="outline">{speech.difficulty}</Badge>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span>{speech.wordCount} words</span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            ~{speech.estimatedMinutes} min
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <div className="whitespace-pre-line text-base leading-relaxed font-serif">
            {speech.text}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
