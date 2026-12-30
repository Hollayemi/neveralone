"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, message } from "@/lib/api";
import { useLive } from "@/lib/live";

type Case = {
  id: string; status: "OFFERED" | "ACTIVE"; coveredUntil: string | null;
  confession: { categories: string[]; user: { publicId: string } };
  checkIns: { goal: string; response: string; note: string | null; createdAt: string }[];
  journeys: { title: string; days: { day: string; status: string }[] }[];
};
type Waiting = { id: string; kind: "TALK" | "PRAY"; status: "WAITING" | "ACTIVE"; publicId: string; createdAt: string };
type Me = {
  available: boolean; onCall: boolean; replyHours: number; shifts: number[]; conductAccepted: boolean;
  notifyEmail: string; notifyPhone: string; emailAlerts: boolean; smsAlerts: boolean; activeCases: number; helpSessions: number;
};

export const conduct = [
  "Keep everything you are told confidential, except where someone is in danger.",
  "Never ask who the person is, and never move them to private contact.",
  "Never ask for money or gifts, and never start a romantic relationship.",
  "Listen without judgement. Do not promise healing or replace medical care.",
  "Reply within the time you state, or tell an administrator you cannot.",
  "Report at once any sign that the person is under 18 or at risk of harm.",
];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const blocks = [0, 3, 6, 9, 12, 15, 18, 21];
const colour: Record<string, string> = { CLEAN: "bg-primary", TEMPTED: "bg-amber-600", RELAPSED: "bg-rose-600" };
const input = "well w-full rounded-xl px-4 py-2.5 text-sm";

export function ConsultantCases() {
  const router = useRouter();
  const [cases, setCases] = useState<Case[]>([]);
  const [waiting, setWaiting] = useState<Waiting[]>([]);
  const [me, setMe] = useState<Me>();
  const [shifts, setShifts] = useState<number[]>([]);
  const [body, setBody] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const load = useCallback(() => Promise.all([
    api<Case[]>("/consultant/assignments").then(setCases),
    api<Waiting[]>("/consultant/help").then(setWaiting),
  ]).catch((e) => setNote(message(e))), []);
  const loadMe = useCallback(() => api<Me>("/consultant/me").then((m) => { setMe(m); setShifts(m.shifts); }, (e) => setNote(message(e))), []);
  useEffect(() => { load(); loadMe(); }, [load, loadMe]);
  useLive({ "help:new": load, "help:changed": load, notification: load });

  const run = (action: () => Promise<unknown>) => action().catch((e) => setNote(message(e)));
  const save = (patch: object, done = "Saved.") => run(async () => {
    const m = await api<Me>("/consultant/me", "PATCH", patch);
    setMe(m);
    setShifts(m.shifts);
    setNote(done);
    await load();
  });

  function contacts(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    save({
      notifyEmail: String(d.get("email")).trim(), notifyPhone: String(d.get("phone")).replace(/\s/g, ""),
      emailAlerts: d.get("emailAlerts") === "on", smsAlerts: d.get("smsAlerts") === "on", replyHours: Number(d.get("reply")),
    });
  }
  const block = (day: number, from: number) => [0, 1, 2].map((h) => day * 24 + from + h);
  const toggleBlock = (hours: number[]) => setShifts((s) => (hours.every((h) => s.includes(h)) ? s.filter((h) => !hours.includes(h)) : [...new Set([...s, ...hours])]));

  return (
    <div className="space-y-4">
      {me && !me.conductAccepted && (
        <div className="raised space-y-3 rounded-2xl border !border-primary/50 p-5 text-sm">
          <h2>Code of conduct</h2>
          <ul className="list-disc space-y-1 pl-5 text-xs leading-6 text-muted">{conduct.map((c) => <li key={c}>{c}</li>)}</ul>
          <button onClick={() => save({ acceptConduct: true })} className="btn bg-primary text-white">I accept. I can now receive cases</button>
        </div>
      )}

      {waiting.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm text-primary">Needs someone now</h2>
          {waiting.map((w) => (
            <div key={w.id} className="raised flex flex-wrap items-center gap-3 rounded-2xl border !border-primary/50 p-4 text-sm">
              <p className="flex-1">{w.publicId}<span className="ml-2 text-xs text-muted">{w.kind === "PRAY" ? "wants prayer" : "wants to talk"} · since {new Date(w.createdAt).toLocaleTimeString()}</span></p>
              {w.status === "ACTIVE" ? <Link href={`/me/help?id=${w.id}`} className="raised btn">Continue</Link>
                : <button onClick={() => run(async () => { await api(`/consultant/help/${w.id}/accept`, "POST"); router.push(`/me/help?id=${w.id}`); })} className="btn bg-primary text-white">I will answer</button>}
            </div>
          ))}
        </div>
      )}

      {me && (
        <div className="flex flex-wrap gap-2">
          <button aria-pressed={me.available} onClick={() => save({ available: !me.available }, me.available ? "You will not receive new cases." : "You can now receive cases.")} className={`btn ${me.available ? "raised text-primary" : "well"}`}>{me.available ? "Taking new cases" : "Not taking cases"}</button>
          <button aria-pressed={me.onCall} onClick={() => save({ onCall: !me.onCall }, me.onCall ? "You are off call." : "You are on call for urgent requests.")} className={`btn ${me.onCall ? "raised text-primary" : "well"}`}>{me.onCall ? "On call now" : "Off call"}</button>
        </div>
      )}
      <p role="status" className="text-xs text-primary">{note}</p>

      <h2 className="text-sm">Your cases</h2>
      {cases.length === 0 && <p className="text-xs text-muted">No cases at the moment.</p>}
      {cases.map((c) => (
        <div key={c.id} className="raised space-y-3 rounded-2xl p-5 text-sm">
          <p>{c.confession.user.publicId}<span className="ml-2 text-xs text-muted">{c.confession.categories.join(", ")}</span></p>
          {c.journeys.map((j) => (
            <p key={j.title} className="flex flex-wrap items-center gap-1 text-xs text-muted">{j.title}:
              {[...j.days].reverse().map((d) => <span key={d.day} title={`${d.day} ${d.status.toLowerCase()}`} className={`size-3 rounded-full ${colour[d.status]}`} />)}
            </p>
          ))}
          {c.checkIns.map((i) => <p key={i.createdAt} className="text-xs text-muted">{new Date(i.createdAt).toLocaleDateString()}: {i.response.replaceAll("_", " ").toLowerCase()}{i.note && `. ${i.note}`}</p>)}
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

      {me && (
        <details className="raised rounded-2xl p-5">
          <summary className="cursor-pointer text-sm">Alerts and on-call hours</summary>
          <form key={`${me.notifyEmail}${me.notifyPhone}`} onSubmit={contacts} className="mt-4 space-y-3">
            <label className="block text-xs text-muted">Email for alerts<input name="email" type="email" defaultValue={me.notifyEmail} className={`${input} mt-1`} /></label>
            <label className="block text-xs text-muted">Phone for SMS alerts, with country code<input name="phone" type="tel" defaultValue={me.notifyPhone} placeholder="+234..." className={`${input} mt-1`} /></label>
            <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" name="emailAlerts" defaultChecked={me.emailAlerts} />Email me</label>
            <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" name="smsAlerts" defaultChecked={me.smsAlerts} />Send me an SMS</label>
            <label className="block text-xs text-muted">I reply within this many hours<input name="reply" type="number" min={1} max={72} defaultValue={me.replyHours} className={`${input} mt-1`} /></label>
            <button className="well btn">Save</button>
          </form>
          <p className="mt-5 text-xs text-muted">Hours I commit to being on call (site time). You are alerted for urgent requests during these hours.</p>
          <div className="mt-2 grid grid-cols-[3rem_repeat(8,1fr)] gap-1 text-center text-[10px] text-muted">
            <span />{blocks.map((b) => <span key={b}>{String(b).padStart(2, "0")}h</span>)}
            {days.map((d, i) => [<span key={d} className="self-center">{d}</span>, ...blocks.map((b) => {
              const on = block(i, b).every((h) => shifts.includes(h));
              return <button type="button" key={`${d}${b}`} aria-pressed={on} aria-label={`${d} ${b}:00 to ${b + 3}:00`} onClick={() => toggleBlock(block(i, b))} className={`h-7 rounded ${on ? "bg-primary" : "well"}`} />;
            })])}
          </div>
          <button onClick={() => save({ shifts })} className="well btn mt-3">Save hours</button>
          <p className="mt-4 text-xs text-muted">{me.activeCases} active cases · {me.helpSessions} urgent requests answered</p>
        </details>
      )}
    </div>
  );
}
