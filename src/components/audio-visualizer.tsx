"use client";

interface AudioVisualizerProps {
  volume: number;
  frequencies: number[];
  isActive: boolean;
}

export function AudioVisualizer({
  volume,
  frequencies,
  isActive,
}: AudioVisualizerProps) {
  if (!isActive) {
    return (
      <div className="flex items-end justify-center gap-1 h-24">
        {Array.from({ length: 32 }).map((_, i) => (
          <div
            key={i}
            className="w-1.5 bg-muted rounded-full transition-all duration-300"
            style={{ height: "4px" }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-end justify-center gap-1 h-24">
      {frequencies.length > 0
        ? frequencies.map((freq, i) => (
            <div
              key={i}
              className="w-1.5 rounded-full transition-all duration-75"
              style={{
                height: `${Math.max(4, freq * 96)}px`,
                backgroundColor: `hsl(${200 + freq * 60}, 80%, ${50 + volume * 20}%)`,
              }}
            />
          ))
        : Array.from({ length: 32 }).map((_, i) => (
            <div
              key={i}
              className="w-1.5 bg-primary/30 rounded-full animate-pulse"
              style={{ height: `${8 + Math.sin(i * 0.5) * 8}px` }}
            />
          ))}
    </div>
  );
}
