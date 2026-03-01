const FILLER_WORDS = [
  "um", "uh", "ah", "er", "like", "you know", "so", "basically",
  "actually", "right", "i mean", "sort of", "kind of", "literally",
  "honestly", "obviously", "anyway", "well",
];

const HEDGING_PHRASES = [
  "i think maybe", "sort of", "kind of", "i guess", "i suppose",
  "maybe", "probably", "might be", "could be", "not sure but",
  "i feel like", "it seems like",
];

export interface TranscriptEntry {
  role: "user" | "assistant";
  text: string;
  timestamp: number;
}

export interface SessionStats {
  fillerWords: Record<string, number>;
  totalFillerCount: number;
  hedgingPhrases: string[];
  wordCount: number;
  speakingDurationMs: number;
  wordsPerMinute: number;
  turnCount: number;
}

export function detectFillerWords(text: string): Record<string, number> {
  const lower = text.toLowerCase();
  const counts: Record<string, number> = {};

  for (const filler of FILLER_WORDS) {
    const regex = new RegExp(`\\b${filler}\\b`, "gi");
    const matches = lower.match(regex);
    if (matches) {
      counts[filler] = matches.length;
    }
  }

  return counts;
}

export function detectHedgingPhrases(text: string): string[] {
  const lower = text.toLowerCase();
  return HEDGING_PHRASES.filter((phrase) => lower.includes(phrase));
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function computeSessionStats(
  transcripts: TranscriptEntry[]
): SessionStats {
  const userTranscripts = transcripts.filter((t) => t.role === "user");

  const allUserText = userTranscripts.map((t) => t.text).join(" ");
  const fillerWords = detectFillerWords(allUserText);
  const totalFillerCount = Object.values(fillerWords).reduce(
    (sum, c) => sum + c,
    0
  );
  const hedgingPhrases = detectHedgingPhrases(allUserText);
  const wordCount = countWords(allUserText);

  let speakingDurationMs = 0;
  if (userTranscripts.length >= 2) {
    speakingDurationMs =
      userTranscripts[userTranscripts.length - 1].timestamp -
      userTranscripts[0].timestamp;
  } else if (userTranscripts.length === 1) {
    // Estimate from word count (~150 WPM)
    speakingDurationMs = (wordCount / 150) * 60 * 1000;
  }

  const speakingMinutes = speakingDurationMs / 60000;
  const wordsPerMinute =
    speakingMinutes > 0 ? Math.round(wordCount / speakingMinutes) : 0;

  return {
    fillerWords,
    totalFillerCount,
    hedgingPhrases,
    wordCount,
    speakingDurationMs,
    wordsPerMinute,
    turnCount: userTranscripts.length,
  };
}
