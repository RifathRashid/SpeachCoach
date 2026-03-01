"use client";

import { Button } from "@/components/ui/button";
import { Mic, MicOff, Loader2, CheckCircle } from "lucide-react";
import { ConnectionStatus } from "@/hooks/use-realtime";

interface SessionControlsProps {
  status: ConnectionStatus;
  isReading: boolean;
  onStart: () => void;
  onStop: () => void;
  onDoneReading: () => void;
}

export function SessionControls({
  status,
  isReading,
  onStart,
  onStop,
  onDoneReading,
}: SessionControlsProps) {
  if (status === "disconnected") {
    return (
      <Button
        size="lg"
        onClick={onStart}
        className="h-16 px-8 text-lg gap-3 rounded-2xl"
      >
        <Mic className="h-6 w-6" />
        Start Session
      </Button>
    );
  }

  if (status === "connecting") {
    return (
      <Button
        size="lg"
        disabled
        className="h-16 px-8 text-lg gap-3 rounded-2xl"
      >
        <Loader2 className="h-6 w-6 animate-spin" />
        Connecting...
      </Button>
    );
  }

  return (
    <div className="flex gap-3">
      {isReading && (
        <Button
          size="lg"
          onClick={onDoneReading}
          className="h-16 px-8 text-lg gap-3 rounded-2xl bg-green-600 hover:bg-green-700"
        >
          <CheckCircle className="h-6 w-6" />
          Done Reading
        </Button>
      )}
      <Button
        size="lg"
        variant="destructive"
        onClick={onStop}
        className="h-16 px-8 text-lg gap-3 rounded-2xl"
      >
        <MicOff className="h-6 w-6" />
        End Session
      </Button>
    </div>
  );
}
