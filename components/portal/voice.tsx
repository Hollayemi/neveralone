"use client";
import { Mic, Play, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { download, message } from "@/lib/api";

const MAX_SECONDS = 90;
// MP4 plays on the most devices, so it is tried first.
const FORMATS = ["audio/mp4", "audio/webm;codecs=opus", "audio/ogg;codecs=opus"];

export function Recorder({ onSend, onError }: { onSend: (audio: Blob, seconds: number) => Promise<unknown>; onError: (note: string) => void }) {
  const [seconds, setSeconds] = useState<number>();
  const recorder = useRef<MediaRecorder>(null);
  const cancelled = useRef(false);

  useEffect(() => () => { cancelled.current = true; if (recorder.current?.state === "recording") recorder.current.stop(); }, []);

  async function start() {
    try {
      const format = FORMATS.find((f) => MediaRecorder.isTypeSupported(f));
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream, { mimeType: format, audioBitsPerSecond: 48_000 });
      const chunks: Blob[] = [];
      const began = Date.now();
      const timer = setInterval(() => {
        const elapsed = Math.round((Date.now() - began) / 1000);
        setSeconds(elapsed);
        if (elapsed >= MAX_SECONDS && r.state === "recording") r.stop();
      }, 500);
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = () => {
        clearInterval(timer);
        stream.getTracks().forEach((t) => t.stop());
        setSeconds(undefined);
        if (cancelled.current) return;
        const length = Math.max(1, Math.round((Date.now() - began) / 1000));
        onSend(new Blob(chunks, { type: r.mimeType || format }), length).catch((e) => onError(message(e)));
      };
      cancelled.current = false;
      recorder.current = r;
      r.start();
      setSeconds(0);
    } catch {
      onError("Allow the microphone to send a voice note.");
    }
  }

  return seconds === undefined ? (
    <button type="button" onClick={start} aria-label="Record a voice note" className="grid size-9 place-items-center rounded-full"><Mic size={16} /></button>
  ) : (
    <button type="button" onClick={() => recorder.current?.stop()} aria-label="Stop and send" className="flex items-center gap-2 rounded-full bg-rose-800/70 px-3 py-2 text-xs"><Square size={12} />{seconds}s</button>
  );
}

export function VoiceNote({ path, seconds }: { path: string; seconds: number }) {
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  if (url) return <audio src={url} controls autoPlay className="h-9 max-w-full" />;
  return (
    <button onClick={() => download(path).then((b) => setUrl(URL.createObjectURL(b)), () => setFailed(true))} className="flex items-center gap-2">
      <Play size={14} />{failed ? "Could not load" : `Voice note · ${seconds}s`}
    </button>
  );
}
