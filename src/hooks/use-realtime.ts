"use client";

import { useRef, useState, useCallback } from "react";
import { TranscriptEntry } from "@/lib/speech-analytics";

export type ConnectionStatus = "disconnected" | "connecting" | "connected";

interface RealtimeEvents {
  onTranscript?: (entry: TranscriptEntry) => void;
  onStatusChange?: (status: ConnectionStatus) => void;
}

export function useRealtime(events?: RealtimeEvents) {
  const [status, setStatus] = useState<ConnectionStatus>("disconnected");
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const dcRef = useRef<RTCDataChannel | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  // Track partial transcripts by item_id
  const pendingUserTranscript = useRef<Map<string, string>>(new Map());
  const pendingAssistantTranscript = useRef<Map<string, string>>(new Map());

  const updateStatus = useCallback(
    (s: ConnectionStatus) => {
      setStatus(s);
      events?.onStatusChange?.(s);
    },
    [events]
  );

  const addTranscript = useCallback(
    (entry: TranscriptEntry) => {
      setTranscripts((prev) => [...prev, entry]);
      events?.onTranscript?.(entry);
    },
    [events]
  );

  const sendTextMessage = useCallback((text: string) => {
    const dc = dcRef.current;
    if (!dc || dc.readyState !== "open") return;

    const event = {
      type: "conversation.item.create",
      item: {
        type: "message",
        role: "user",
        content: [
          {
            type: "input_text",
            text,
          },
        ],
      },
    };
    dc.send(JSON.stringify(event));

    // Trigger a response
    dc.send(JSON.stringify({ type: "response.create" }));
  }, []);

  const connect = useCallback(async (): Promise<MediaStream | null> => {
    updateStatus("connecting");

    try {
      // 1. Get ephemeral token
      const tokenRes = await fetch("/api/session", { method: "POST" });
      if (!tokenRes.ok) throw new Error("Failed to get session token");
      const { client_secret } = await tokenRes.json();
      const ephemeralKey = client_secret.value;

      // 2. Create peer connection
      const pc = new RTCPeerConnection();
      pcRef.current = pc;

      // 3. Set up audio playback for AI voice
      const audioEl = document.createElement("audio");
      audioEl.autoplay = true;
      audioElRef.current = audioEl;

      pc.ontrack = (event) => {
        audioEl.srcObject = event.streams[0];
      };

      // 4. Get microphone
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const audioTrack = stream.getTracks()[0];
      pc.addTrack(audioTrack, stream);

      // 5. Set up data channel for events
      const dc = pc.createDataChannel("oai-events");
      dcRef.current = dc;

      dc.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          handleServerEvent(msg);
        } catch {
          // ignore non-JSON
        }
      };

      // 6. Create offer and connect to OpenAI
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const sdpRes = await fetch(
        "https://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview-2024-12-17",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${ephemeralKey}`,
            "Content-Type": "application/sdp",
          },
          body: offer.sdp,
        }
      );

      if (!sdpRes.ok) throw new Error("Failed to connect to OpenAI Realtime");

      const answerSdp = await sdpRes.text();
      await pc.setRemoteDescription({ type: "answer", sdp: answerSdp });

      pc.oniceconnectionstatechange = () => {
        if (
          pc.iceConnectionState === "disconnected" ||
          pc.iceConnectionState === "failed"
        ) {
          disconnect();
        }
      };

      updateStatus("connected");
      return stream;
    } catch (error) {
      console.error("Connection error:", error);
      updateStatus("disconnected");
      return null;
    }
  }, [updateStatus]);

  const handleServerEvent = useCallback(
    (msg: Record<string, unknown>) => {
      const type = msg.type as string;

      switch (type) {
        case "conversation.item.input_audio_transcription.completed": {
          const transcript = msg.transcript as string;
          const itemId = msg.item_id as string;
          if (transcript?.trim()) {
            pendingUserTranscript.current.delete(itemId);
            addTranscript({
              role: "user",
              text: transcript.trim(),
              timestamp: Date.now(),
            });
          }
          break;
        }

        case "response.audio_transcript.delta": {
          const itemId = msg.item_id as string;
          const delta = msg.delta as string;
          if (delta) {
            const existing =
              pendingAssistantTranscript.current.get(itemId) || "";
            pendingAssistantTranscript.current.set(itemId, existing + delta);
          }
          break;
        }

        case "response.audio_transcript.done": {
          const itemId = msg.item_id as string;
          const transcript = msg.transcript as string;
          pendingAssistantTranscript.current.delete(itemId);
          if (transcript?.trim()) {
            addTranscript({
              role: "assistant",
              text: transcript.trim(),
              timestamp: Date.now(),
            });
          }
          break;
        }
      }
    },
    [addTranscript]
  );

  const disconnect = useCallback(() => {
    dcRef.current?.close();
    pcRef.current?.close();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioElRef.current?.remove();

    dcRef.current = null;
    pcRef.current = null;
    streamRef.current = null;
    audioElRef.current = null;
    pendingUserTranscript.current.clear();
    pendingAssistantTranscript.current.clear();

    updateStatus("disconnected");
  }, [updateStatus]);

  const clearTranscripts = useCallback(() => {
    setTranscripts([]);
  }, []);

  return {
    status,
    transcripts,
    connect,
    disconnect,
    clearTranscripts,
    sendTextMessage,
  };
}
