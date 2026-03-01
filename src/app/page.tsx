"use client";

import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SessionControls } from "@/components/session-controls";
import { Transcript } from "@/components/transcript";
import { AudioVisualizer } from "@/components/audio-visualizer";
import { StatsPanel } from "@/components/stats-panel";
import { SessionSummary } from "@/components/session-summary";
import { SpeechDisplay } from "@/components/speech-display";
import { useRealtime } from "@/hooks/use-realtime";
import { useAudioAnalyzer } from "@/hooks/use-audio-analyzer";
import { computeSessionStats, SessionStats } from "@/lib/speech-analytics";
import {
  getRandomSpeech,
  getAllSpeeches,
  SampleSpeech,
} from "@/lib/sample-speeches";
import { Shuffle } from "lucide-react";

export default function Home() {
  const [showSummary, setShowSummary] = useState(false);
  const [finalStats, setFinalStats] = useState<SessionStats | null>(null);
  const [selectedSpeech, setSelectedSpeech] = useState<SampleSpeech>(() =>
    getRandomSpeech()
  );
  const [isReading, setIsReading] = useState(false);
  const hasSentSpeechContext = useRef(false);

  const {
    status,
    transcripts,
    connect,
    disconnect,
    clearTranscripts,
    sendTextMessage,
  } = useRealtime();
  const {
    volume,
    frequencies,
    start: startAnalyzer,
    stop: stopAnalyzer,
  } = useAudioAnalyzer();

  const liveStats = useMemo(
    () => computeSessionStats(transcripts),
    [transcripts]
  );

  // Send the speech context to the AI once connected and data channel is ready
  useEffect(() => {
    if (status === "connected" && !hasSentSpeechContext.current) {
      // Small delay to ensure data channel is open
      const timer = setTimeout(() => {
        sendTextMessage(
          `[SPEECH_CONTEXT] The user will now read the following passage aloud. It is displayed on their screen. Listen to their entire reading without interrupting. Only give feedback after you receive the [DONE_READING] signal.\n\nTitle: "${selectedSpeech.title}"\nCategory: ${selectedSpeech.category}\n\n---\n${selectedSpeech.text}\n---\n\nPlease greet the user briefly and tell them to begin reading when ready.`
        );
        hasSentSpeechContext.current = true;
        setIsReading(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [status, selectedSpeech, sendTextMessage]);

  const handleStart = useCallback(async () => {
    hasSentSpeechContext.current = false;
    const stream = await connect();
    if (stream) {
      startAnalyzer(stream);
    }
  }, [connect, startAnalyzer]);

  const handleDoneReading = useCallback(() => {
    setIsReading(false);
    sendTextMessage(
      "[DONE_READING] The user has finished reading the passage. Please provide your comprehensive feedback now, covering pacing, filler words, confidence, clarity, pauses, and scores."
    );
  }, [sendTextMessage]);

  const handleStop = useCallback(() => {
    const stats = computeSessionStats(transcripts);
    setFinalStats(stats);
    disconnect();
    stopAnalyzer();
    setIsReading(false);
    hasSentSpeechContext.current = false;
    setShowSummary(true);
  }, [disconnect, stopAnalyzer, transcripts]);

  const handleNewSession = useCallback(() => {
    setShowSummary(false);
    setFinalStats(null);
    setIsReading(false);
    hasSentSpeechContext.current = false;
    clearTranscripts();
    setSelectedSpeech(getRandomSpeech());
  }, [clearTranscripts]);

  const handleShuffleSpeech = useCallback(() => {
    setSelectedSpeech(getRandomSpeech());
  }, []);

  if (showSummary && finalStats) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center p-6">
        <SessionSummary stats={finalStats} onClose={handleNewSession} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">Speech Coach</h1>
          <p className="text-muted-foreground">
            Read the passage aloud — your AI coach will listen, then give
            feedback
          </p>
        </div>

        {/* Controls */}
        <div className="flex justify-center">
          <SessionControls
            status={status}
            isReading={isReading}
            onStart={handleStart}
            onStop={handleStop}
            onDoneReading={handleDoneReading}
          />
        </div>

        {/* Reading indicator */}
        {isReading && status === "connected" && (
          <div className="flex justify-center">
            <Badge
              variant="outline"
              className="px-4 py-2 text-sm gap-2 border-green-500/50 text-green-500 animate-pulse"
            >
              <span className="h-2 w-2 rounded-full bg-green-500" />
              Listening... Read the passage below aloud
            </Badge>
          </div>
        )}

        {/* Speech passage + visualizer */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {/* Speech selector (only when disconnected) */}
            {status === "disconnected" && (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-muted-foreground">
                  Your passage:
                </span>
                {getAllSpeeches().map((speech) => (
                  <Button
                    key={speech.id}
                    variant={
                      selectedSpeech.id === speech.id ? "default" : "outline"
                    }
                    size="sm"
                    onClick={() => setSelectedSpeech(speech)}
                  >
                    {speech.title}
                  </Button>
                ))}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleShuffleSpeech}
                >
                  <Shuffle className="h-4 w-4" />
                </Button>
              </div>
            )}

            {/* Speech text */}
            <SpeechDisplay speech={selectedSpeech} isReading={isReading} />
          </div>

          {/* Right sidebar */}
          <div className="space-y-4">
            {/* Visualizer */}
            {status === "connected" && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-muted-foreground">
                    Audio Level
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <AudioVisualizer
                    volume={volume}
                    frequencies={frequencies}
                    isActive={status === "connected"}
                  />
                </CardContent>
              </Card>
            )}

            {/* Stats */}
            {(status === "connected" || transcripts.length > 0) && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-muted-foreground">
                    Session Stats
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <StatsPanel stats={liveStats} />
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Transcript */}
        {(status === "connected" || transcripts.length > 0) && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Transcript & Feedback</CardTitle>
            </CardHeader>
            <CardContent>
              <Transcript entries={transcripts} />
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
