"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, message } from "@/lib/api";
import { useUser } from "../portal/session";
import { VoiceNote } from "../portal/voice";

type Report = {
  id: string; kind: "conversation" | "group" | "help" | "comment"; reason: string; reporter: string; canRead: boolean; createdAt: string;
  reported: { publicId: string; consultant: string | null } | null; resolvedAt: string | null; resolution: string | null;
};
type Line = { reported: boolean; body: string; createdAt: string; voice: { id: string; seconds: number } | null };

export function SafetyReports() {
  const { role, safeguarding } = useUser();
  const allowed = role === "ADMIN" || safeguarding;
  const [reports, setReports] = useState<Report[]>([]);
  const [context, setContext] = useState<Record<string, Line[]>>({});
  const [note, setNote] = useState("");
  const load = useCallback(() => api<Report[]>("/safety/reports").then(setReports, (e) => setNote(message(e))), []);
  useEffect(() => { if (allowed) load(); }, [allowed, load]);
  if (!allowed) return <p className="text-sm text-muted">This page is for safeguarding.</p>;

  function resolve(e: FormEvent<HTMLFormElement>, id: string) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    api(`/safety/reports/${id}/resolve`, "POST", { resolution: d.get("resolution"), action: d.get("action") }).then(load, (err) => setNote(message(err)));
  }

  return (
    <section className="space-y-3">
      <h2 className="text-xl">Safety reports</h2>
      <p role="status" className="text-xs text-primary">{note}</p>
      {reports.length === 0 && <p className="text-sm text-muted">No reports.</p>}
      {reports.map((r) => (
        <article key={r.id} className={`raised space-y-3 rounded-2xl p-5 text-sm ${r.resolvedAt ? "opacity-60" : ""}`}>
          <p>{r.reason}</p>
          <p className="text-xs text-muted">{r.kind} · {new Date(r.createdAt).toLocaleString()} · from {r.reporter} · about {r.reported ? `${r.reported.consultant ?? "user"} (${r.reported.publicId})` : "a deleted account"}</p>
          {r.canRead && <button onClick={() => api<Line[]>(`/safety/reports/${r.id}/context`).then((c) => setContext((x) => ({ ...x, [r.id]: c })), (e) => setNote(message(e)))} className="well btn">Read the conversation</button>}
          {context[r.id]?.map((l, i) => <div key={i} className={`well rounded-xl p-3 text-xs ${l.reported ? "!border-rose-700" : ""}`}><span className="text-muted">{l.reported ? "Reported account" : "Other"}: </span>{l.voice ? <span className="mt-1 block"><VoiceNote path={`/safety/reports/${r.id}/audio/${l.voice.id}`} seconds={l.voice.seconds} /></span> : l.body}</div>)}
          {r.resolvedAt ? <p className="text-xs text-primary">{r.resolution}</p> : (
            <form onSubmit={(e) => resolve(e, r.id)} className="flex flex-wrap gap-2">
              <input name="resolution" required minLength={3} maxLength={1000} placeholder="What was done" aria-label="What was done" className="well min-w-48 flex-1 rounded-full px-4" />
              <select name="action" aria-label="Action" className="well rounded-full px-3 py-2 text-xs">
                <option value="NONE">No account action</option>
                {r.kind === "group" && <option value="REMOVE_FROM_GROUP">Remove from the group</option>}
                <option value="SUSPEND">Suspend the reported account</option>
              </select>
              <button className="raised btn">Resolve</button>
            </form>
          )}
        </article>
      ))}
    </section>
  );
}
