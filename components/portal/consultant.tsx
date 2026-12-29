"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, message } from "@/lib/api";

type Case = { id: string; status: "OFFERED" | "ACTIVE"; confession: { categories: string[]; user: { publicId: string } } };

export function ConsultantCases() {
  const [cases, setCases] = useState<Case[]>([]);
  const [body, setBody] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const load = useCallback(() => api<Case[]>("/consultant/assignments").then(setCases), []);
  const run = (action: () => Promise<unknown>) => action().catch((e) => setNote(message(e)));
  useEffect(() => { run(load); }, [load]);
  const available = (value: boolean) => run(async () => {
    await api("/consultant/me/availability", "PATCH", { available: value });
    setNote(value ? "You can now receive cases." : "You will not receive new cases.");
  });

  return (
    <div className="space-y-3">
      <h2 className="text-sm">Your cases</h2>
      <div className="flex gap-3">
        <button onClick={() => available(true)} className="raised btn">Available</button>
        <button onClick={() => available(false)} className="well btn">Not available</button>
      </div>
      <p role="status" className="text-xs text-primary">{note}</p>
      {cases.map((c) => (
        <div key={c.id} className="raised space-y-3 rounded-2xl p-5 text-sm">
          <p>{c.confession.user.publicId}<span className="ml-2 text-xs text-muted">{c.confession.categories.join(", ")}</span></p>
          {body[c.id] && <p className="well whitespace-pre-wrap rounded-xl p-4 text-muted">{body[c.id]}</p>}
          {c.status === "OFFERED" ? (
            <div className="flex gap-3">
              {(["accept", "decline"] as const).map((a) => (
                <button key={a} onClick={() => run(async () => { await api(`/consultant/assignments/${c.id}/${a}`, "POST"); await load(); })} className="well btn capitalize">{a}</button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
            <Link href={`/me/messages?c=${c.id}`} className="raised btn">Open messages</Link>
            <button onClick={() => run(async () => { const r = await api<{ body: string }>(`/consultant/assignments/${c.id}`); setBody((b) => ({ ...b, [c.id]: r.body })); })} className="well btn">Read case</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
