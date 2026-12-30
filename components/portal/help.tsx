/* eslint-disable react-hooks/set-state-in-effect */
"use client";
import { ArrowUp, Flag, Phone } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, message, upload } from "@/lib/api";
import { useLive } from "@/lib/live";
import { tel, useSite } from "@/lib/site";
import { verseFor } from "@/lib/verses";
import { useUser } from "./session";
import { Recorder, VoiceNote } from "./voice";

type Request = { id: string; status: "WAITING" | "ACTIVE" | "CLOSED"; escalated: boolean; consultant: string | null };
type Line = { id: string; mine: boolean; body: string | null; voiceSeconds: number | null };

export function HelpNow() {
  const { role } = useUser();
  const site = useSite();
  const [request, setRequest] = useState<Request | null>(null);
  const [onDuty, setOnDuty] = useState<number>();
  // Set when a consultant opens a request from their queue.
  const [answering, setAnswering] = useState("");
  const [chat, setChat] = useState<Line[]>([]);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [breathing, setBreathing] = useState("Breathe in");
  const verse = verseFor();
  const id = answering || (request && request.status !== "CLOSED" ? request.id : "");
  const current = useRef("");

  const load = useCallback(() => api<{ request: Request | null; onDuty: number }>("/help/mine").then((r) => { setRequest(r.request); setOnDuty(r.onDuty); }, (e) => setNote(message(e))), []);
  const loadChat = useCallback(() => {
    const wanted = current.current;
    if (wanted) api<Line[]>(`/help/${wanted}/messages`).then((rows) => current.current === wanted && setChat(rows), (e) => setNote(message(e)));
  }, []);

  useEffect(() => {
    setAnswering(new URLSearchParams(window.location.search).get("id") ?? "");
    load();
  }, [load]);
  useEffect(() => { current.current = id; setChat([]); loadChat(); }, [id, loadChat]);
  // A slow poll backs up the live connection, because this screen must not miss a reply.
  useEffect(() => {
    if (!id) return;
    const timer = setInterval(() => { load(); loadChat(); }, 15_000);
    return () => clearInterval(timer);
  }, [id, load, loadChat]);
  useEffect(() => {
    let step = 0;
    const timer = setInterval(() => setBreathing(["Breathe in", "Hold", "Breathe out", "Rest"][++step % 4]), 4000);
    return () => clearInterval(timer);
  }, []);
  useLive({ "help:changed": () => { load(); loadChat(); }, "help:message": () => loadChat() });

  const run = (action: () => Promise<unknown>) => { setNote(""); return action().catch((e) => setNote(message(e))); };
  const ask = (kind: "TALK" | "PRAY") => run(async () => { await api("/help", "POST", { kind }); await load(); });
  const end = () => run(async () => { await api(`/help/${id}/close`, "POST"); setAnswering(""); window.history.replaceState(null, "", "/me/help"); await load(); });
  const send = () => text.trim() && run(async () => { await api(`/help/${id}/messages`, "POST", { body: text.trim() }); setText(""); loadChat(); });
  const report = () => {
    const reason = window.prompt("What happened?");
    if (reason) run(async () => { await api(`/help/${id}/report`, "POST", { reason }); setNote("Report sent for review."); });
  };

  const emergency = (
    <p className="well rounded-2xl p-4 text-xs leading-6 text-muted">
      {site.emergencyNote}{" "}
      <a href={tel(site.emergencyNumber)} className="font-medium text-text underline">Call {site.emergencyNumber}</a>
    </p>
  );

  return (
    <section className="space-y-4">
      <h1 className="text-2xl">{answering ? "You are answering" : "Someone can be with you now"}</h1>
      {!id && (<>
        <p className="text-sm leading-7 text-muted">Tempted, overwhelmed or unable to pray alone? Ask now. It is free, and you do not need to explain first.</p>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => ask("TALK")} className="btn bg-primary text-white">I want to talk</button>
          <button onClick={() => ask("PRAY")} className="raised btn">Pray with me</button>
          {site.helplinePhone && <a href={tel(site.helplinePhone)} className="well btn flex items-center gap-2"><Phone size={13} />Call the helpline</a>}
        </div>
        {role === "USER" && onDuty !== undefined && <p className="text-xs text-muted">{onDuty > 0 ? "A consultant is on duty now." : "Nobody is marked on duty right now. We will ask every consultant, and it may take longer."}</p>}
      </>)}

      {!answering && request?.status === "WAITING" && (
        <div className="raised space-y-4 rounded-2xl p-5 text-center text-sm">
          <p role="status">{request.escalated ? "Still looking. We have asked every consultant and the administrators." : "We are asking the consultants on duty."}</p>
          <p className="mx-auto grid size-28 animate-pulse place-items-center rounded-full bg-primary/20 motion-reduce:animate-none">{breathing}</p>
          <blockquote className="leading-7">{verse.text}<footer className="text-xs text-muted">{verse.ref}</footer></blockquote>
          <p className="text-muted">{verse.prayer}</p>
          <p className="text-xs text-muted">While you wait: stand up, leave the room or the screen you are on, and message someone you trust.</p>
          <div className="flex justify-center gap-3">
            {site.helplinePhone && <a href={tel(site.helplinePhone)} className="raised btn flex items-center gap-2"><Phone size={13} />Call the helpline</a>}
            <button onClick={end} className="well btn">Cancel request</button>
          </div>
        </div>
      )}

      {id && (
        <div className="space-y-3 rounded-3xl bg-panel p-3">
          <header className="flex items-center gap-3 px-2 text-sm">
            <span className="flex-1">{answering ? "Listen first. Pray with them." : request?.consultant ? `${request.consultant} is here` : "Write or record a voice note"}</span>
            <button onClick={report} aria-label="Report"><Flag size={15} /></button>
            <button onClick={end} className="well btn">End</button>
          </header>
          <div className="max-h-[45svh] space-y-3 overflow-y-auto p-2">
            {chat.map((m) => (
              <div key={m.id} className={`w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm ${m.mine ? "ml-auto bg-primary/15" : "well"}`}>
                {m.voiceSeconds ? <VoiceNote path={`/help/${id}/messages/${m.id}/audio`} seconds={m.voiceSeconds} /> : m.body}
              </div>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="well flex items-center gap-2 rounded-full p-1.5 pl-4">
            <input value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} aria-label="Message" placeholder="Write a message" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
            <Recorder key={id} onError={setNote} onSend={async (audio, seconds) => { setNote(""); await upload(`/help/${id}/voice?seconds=${seconds}`, audio); loadChat(); }} />
            <button aria-label="Send" className="raised grid size-9 place-items-center rounded-full"><ArrowUp size={16} /></button>
          </form>
        </div>
      )}
      <p role="status" className="text-xs text-primary">{note}</p>
      {emergency}
    </section>
  );
}
