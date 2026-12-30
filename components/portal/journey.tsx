/* eslint-disable react-hooks/set-state-in-effect */
"use client";
import { confetti } from "../confetti";
import { CalendarPlus, ChevronLeft, ChevronRight, PartyPopper, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, message } from "@/lib/api";
import { Plans } from "./plans";

export type Journey = {
  id: string; title: string; shareWithConsultant: boolean; today: string; earliest: string; todayStatus: Status | null;
  current: number; best: number; shownUp: number; milestone: number | null; next: number | null; shared: boolean;
};
type Status = "CLEAN" | "TEMPTED" | "RELAPSED";
type Day = { day: string; status: Status; note: string | null };

export const marks: [Status, string, string][] = [
  ["CLEAN", "Stayed clean", "bg-primary text-white"],
  ["TEMPTED", "Tempted, stood firm", "bg-amber-700/70 text-white"],
  ["RELAPSED", "Relapsed", "bg-rose-800/70 text-white"],
];

const shiftMonth = (month: string, by: number) => {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);
};

// A repeating entry in the phone's own calendar. The wording gives nothing away.
function addToCalendar(time: string) {
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
  const start = `${stamp.slice(0, 8)}T${time.replace(":", "")}00`;
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//quiet//EN", "BEGIN:VEVENT", `UID:${crypto.randomUUID()}`, `DTSTAMP:${stamp}`,
    `DTSTART:${start}`, "RRULE:FREQ=DAILY", "SUMMARY:A quiet moment", "BEGIN:VALARM", "TRIGGER:PT0M", "ACTION:DISPLAY", "DESCRIPTION:A quiet moment", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  Object.assign(document.createElement("a"), { href: url, download: "reminder.ics" }).click();
  URL.revokeObjectURL(url);
}

function Calendar({ journey, onChange }: { journey: Journey; onChange: () => void }) {
  const [month, setMonth] = useState(journey.today.slice(0, 7));
  const [days, setDays] = useState<Day[]>([]);
  const [picked, setPicked] = useState(journey.today);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const load = useCallback(() => api<Day[]>(`/journeys/${journey.id}/days?month=${month}`).then(setDays, (e) => setNote(message(e))), [journey.id, month]);
  useEffect(() => { load(); }, [load]);
  const byDay = new Map(days.map((d) => [d.day, d]));
  const saved = byDay.get(picked);
  useEffect(() => { setText(saved?.note ?? ""); }, [picked, saved?.note]);

  const first = new Date(`${month}-01T00:00:00Z`);
  const blanks = (first.getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const editable = picked >= journey.earliest && picked <= journey.today;

  async function mark(status: Status) {
    try {
      await api(`/journeys/${journey.id}/days/${picked}`, "PUT", { status, note: text });
      setNote(status === "RELAPSED" ? "Thank you for being honest. You are not starting from nothing." : "Saved.");
      await load();
      onChange();
    } catch (error) {
      setNote(message(error));
    }
  }

  async function celebrate() {
    try {
      const { alias } = await api<{ alias: string }>(`/journeys/${journey.id}/celebrate`, "POST");
      confetti();
      setNote(`Shared as ${alias}. Everyone can celebrate with you.`);
      onChange();
    } catch (error) {
      setNote(message(error));
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3 text-center">
        {[[journey.current, "day streak"], [journey.best, "best streak"], [journey.shownUp, "days you showed up"]].map(([n, label]) => (
          <div key={label} className="well rounded-2xl p-3"><p className="text-2xl">{n}</p><p className="text-[11px] text-muted">{label}</p></div>
        ))}
      </div>
      {journey.milestone && (
        <div className="raised flex flex-wrap items-center gap-3 rounded-2xl border !border-primary/50 p-5 text-sm">
          <PartyPopper className="text-primary" />
          <p className="flex-1">Well done. {journey.milestone} days of walking in freedom.</p>
          {journey.shared ? <Link href="/me/community" className="well btn">See the celebration</Link>
            : <button onClick={celebrate} className="btn bg-primary text-white">Celebrate with everyone</button>}
          {!journey.shared && <p className="w-full text-xs text-muted">Others see only your community name and the number of days.</p>}
        </div>
      )}
      {journey.next && <p className="text-xs text-muted">Next celebration at {journey.next} days.</p>}

      <div className="rounded-3xl bg-panel p-4">
        <div className="mb-3 flex items-center justify-between text-sm">
          <button onClick={() => setMonth(shiftMonth(month, -1))} aria-label="Previous month"><ChevronLeft size={18} /></button>
          {first.toLocaleDateString("en", { month: "long", year: "numeric", timeZone: "UTC" })}
          <button onClick={() => setMonth(shiftMonth(month, 1))} disabled={month >= journey.today.slice(0, 7)} aria-label="Next month" className="disabled:opacity-30"><ChevronRight size={18} /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs">
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} className="text-muted">{d}</span>)}
          {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
          {Array.from({ length }, (_, i) => {
            const date = `${month}-${String(i + 1).padStart(2, "0")}`;
            const status = byDay.get(date)?.status;
            return (
              <button key={date} onClick={() => setPicked(date)} disabled={date > journey.today} aria-pressed={picked === date}
                aria-label={`${date}${status ? `, ${marks.find((m) => m[0] === status)![1]}` : ""}`}
                className={`aspect-square rounded-full disabled:opacity-25 ${marks.find((m) => m[0] === status)?.[2] ?? "well"} ${picked === date ? "ring-2 ring-white/70" : ""}`}>
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>

      <div className="raised space-y-3 rounded-2xl p-5">
        <p className="text-sm">{picked === journey.today ? "How was today?" : picked}</p>
        {editable ? (<>
          <div className="flex flex-wrap gap-2">
            {marks.map(([value, label, colour]) => <button key={value} onClick={() => mark(value)} aria-pressed={saved?.status === value} className={`btn ${saved?.status === value ? colour : "well"}`}>{label}</button>)}
          </div>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={1000} placeholder="A private note. It saves when you choose above." aria-label="Note" className="well w-full rounded-xl p-3 text-sm" />
        </>) : <p className="text-xs text-muted">{saved ? marks.find((m) => m[0] === saved.status)![1] : "Not marked."} Only the last 7 days can be changed. {saved?.note}</p>}
        {(journey.todayStatus === "RELAPSED" || saved?.status === "RELAPSED") && (
          <Link href="/me/help" className="btn inline-block bg-primary text-white">Talk to someone now</Link>
        )}
        <p role="status" className="text-xs text-primary">{note}</p>
      </div>
    </div>
  );
}

export function Journey() {
  const [journeys, setJourneys] = useState<Journey[]>();
  const [open, setOpen] = useState("");
  const [adding, setAdding] = useState(false);
  const [time, setTime] = useState("20:00");
  const [note, setNote] = useState("");
  const load = useCallback(() => api<Journey[]>("/journeys").then(setJourneys, (e) => setNote(message(e))), []);
  useEffect(() => { load(); }, [load]);
  const journey = journeys?.find((j) => j.id === open) ?? journeys?.[0];
  const run = (action: () => Promise<unknown>) => action().then(load).catch((e) => setNote(message(e)));

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    try {
      const { id } = await api<{ id: string }>("/journeys", "POST", { title: data.get("title"), shareWithConsultant: data.get("share") === "on" });
      await load();
      setOpen(id);
      setAdding(false);
    } catch (error) {
      setNote(message(error));
    }
  }

  return (
    <section className="space-y-5">
      <h1 className="text-2xl">My journey</h1>
      {journeys && (<>
        <div className="flex flex-wrap gap-2">
          {journeys.map((j) => <button key={j.id} onClick={() => setOpen(j.id)} aria-pressed={j.id === journey?.id} className={`btn ${j.id === journey?.id ? "raised text-primary" : "well"}`}>{j.title}</button>)}
          {journeys.length > 0 && journeys.length < 5 && <button onClick={() => setAdding(!adding)} className="btn text-muted">+ New calendar</button>}
        </div>
        {(adding || journeys.length === 0) && (
          <form onSubmit={create} className="raised space-y-3 rounded-2xl p-5">
            <p className="text-sm">Start a private calendar</p>
            <p className="text-xs text-muted">It is separate from anything you confess. Name it so that only you know what it means.</p>
            <input name="title" required minLength={2} maxLength={60} placeholder="For example: Walking free" aria-label="Calendar name" className="well w-full rounded-xl px-4 py-2.5 text-sm" />
            <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" name="share" />Let my consultant see it and hear when I relapse</label>
            <button className="raised btn">Start</button>
          </form>
        )}
        {journey && (<>
          <Calendar key={journey.id} journey={journey} onChange={load} />
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={journey.shareWithConsultant} onChange={(e) => run(() => api(`/journeys/${journey.id}`, "PATCH", { shareWithConsultant: e.target.checked }))} />
              Shared with my consultant
            </label>
            <span className="flex items-center gap-2">
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Reminder time" className="well rounded-lg px-2 py-1" />
              <button onClick={() => addToCalendar(time)} className="well btn flex items-center gap-2"><CalendarPlus size={13} />Add to my phone calendar</button>
            </span>
            <button onClick={() => window.confirm("Delete this calendar and everything in it?") && run(() => api(`/journeys/${journey.id}`, "DELETE"))} className="flex items-center gap-1"><Trash2 size={13} />Delete</button>
          </div>
        </>)}
      </>)}
      <p role="status" className="text-xs text-primary">{note}</p>
      <Plans />
    </section>
  );
}
