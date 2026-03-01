"use client";

import { useRef, useCallback, useState } from "react";

export function useAudioAnalyzer() {
  const [volume, setVolume] = useState(0);
  const [frequencies, setFrequencies] = useState<number[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const rafRef = useRef<number | null>(null);

  const start = useCallback((stream: MediaStream) => {
    const audioContext = new AudioContext();
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.8;

    const source = audioContext.createMediaStreamSource(stream);
    source.connect(analyser);

    audioContextRef.current = audioContext;
    analyserRef.current = analyser;
    sourceRef.current = source;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const freqArray = new Uint8Array(bufferLength);

    const tick = () => {
      analyser.getByteTimeDomainData(dataArray);
      analyser.getByteFrequencyData(freqArray);

      // Compute RMS volume (0-1)
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = (dataArray[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / bufferLength);
      setVolume(Math.min(1, rms * 3)); // amplify for visual impact

      // Take a subset of frequencies for visualization
      const freqBars = 32;
      const step = Math.floor(bufferLength / freqBars);
      const bars: number[] = [];
      for (let i = 0; i < freqBars; i++) {
        bars.push(freqArray[i * step] / 255);
      }
      setFrequencies(bars);

      rafRef.current = requestAnimationFrame(tick);
    };

    tick();
  }, []);

  const stop = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    sourceRef.current?.disconnect();
    audioContextRef.current?.close();
    audioContextRef.current = null;
    analyserRef.current = null;
    sourceRef.current = null;
    setVolume(0);
    setFrequencies([]);
  }, []);

  return { volume, frequencies, start, stop };
}
