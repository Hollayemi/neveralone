"use client";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, message } from "@/lib/api";
import { currentSubscription, disablePush, enablePush, pushSupported } from "@/lib/push";
import { useSite } from "@/lib/site";
import { verseFor } from "@/lib/verses";
import { InstallApp } from "../install";
import { Celebrations } from "./celebrations";
import { conduct, ConsultantCases } from "./consultant";
import type { Journey } from "./journey";
import { marks } from "./journey";
import { PayButton } from "./pay";
import { useUser } from "./session";

const card = "raised block rounded-2xl p-5";
const input = "well w-full rounded-xl px-4 py-2.5 text-sm";
type Case = { id: string; categories: string[]; status: string; createdAt: string; coveredUntil: string | null; assignments: { id: string; status: string }[] };

const RENEW_WINDOW = 14 * 86_400_000;

function useCases() {
  const [cases, setCases] = useState<Case[]>([]);
  const [error, setError] = useState("");
  const load = useCallback(() => api<Case[]>("/confessions/me").then(setCases, (e) => setError(message(e))), []);
  useEffect(() => { load(); }, [load]);
  return { cases, load, error, setError };
}

// One verse, one short prayer, one tap.
function DailyMinute() {
  const verse = verseFor();
  const [journeys, setJourneys] = useState<Journey[]>([]);
  const load = useCallback(() => api<Journey[]>("/journeys").then(setJourneys, () => undefined), []);
  useEffect(() => { load(); }, [load]);
  return (
    <div className="well space-y-4 rounded-2xl p-6">
      <blockquote className="text-sm leading-7">{verse.text}<footer className="mt-2 text-xs text-muted">{verse.ref}, King James Version</footer></blockquote>
      <p className="text-sm text-muted">{verse.prayer}</p>
      {journeys.map((j) => (
        <div key={j.id} className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3 text-xs">
          <span className="mr-auto">{j.title} · {j.current} day streak</span>
          {j.todayStatus ? <Link href="/me/journey" className="text-primary">{marks.find((m) => m[0] === j.todayStatus)![1]} today</Link>
            : marks.map(([value, label]) => <button key={value} className="raised btn" onClick={() => api(`/journeys/${j.id}/days/${j.today}`, "PUT", { status: value }).then(load, () => undefined)}>{label}</button>)}
          {j.milestone && !j.shared && <Link href="/me/journey" className="w-full text-primary">You reached {j.milestone} days. Celebrate it.</Link>}
        </div>
      ))}
      {journeys.length === 0 && <Link href="/me/journey" className="text-xs underline">Start a calendar to keep track of your walk</Link>}
    </div>
  );
}

export function Overview() {
  const { publicId, role } = useUser();
  const site = useSite();
  const { cases, load, error, setError } = useCases();
  const [now] = useState(() => Date.now());
  const open = (c: Case) => !["WITHDRAWN", "CLOSED"].includes(c.status);
  const renewable = (c: Case) => open(c) && !!c.coveredUntil && new Date(c.coveredUntil).getTime() < now + RENEW_WINDOW;
  return (
    <section className="space-y-8">
      <h1 className="text-2xl">Welcome, {publicId}</h1>
      {site.announcement && <p className="raised rounded-2xl p-4 text-sm">{site.announcement}</p>}
      {role === "CONSULTANT" && <ConsultantCases />}
      <DailyMinute />
      <div className="space-y-3">
        <div className="flex items-center justify-between"><h2 className="text-lg">Celebrating together</h2><Link href="/me/community" className="text-xs text-muted">See all</Link></div>
        <Celebrations limit={3} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {[["confess", "Share a struggle"], ["messages", "Your conversations"], ["groups", "Pray with others"], ["help", "I need someone now"]].map(([to, t]) => (
          <Link key={to} href={`/me/${to}`} className={`${card} text-sm`}>{t}</Link>
        ))}
      </div>
      {/* A consultant's own cases are listed above, so this would only read as a second, empty list. */}
      {(role !== "CONSULTANT" || cases.length > 0) && <div className="space-y-3 border-t border-white/10 pt-8">
        <h2 className="text-lg">{role === "CONSULTANT" ? "What you have shared" : "Your cases"}</h2>
        {cases.length === 0 && <p className="text-sm text-muted">Nothing shared yet.</p>}
        {cases.map((c) => (
          <div key={c.id} className={`${card} !flex flex-wrap items-center justify-between gap-3 text-sm`}>
            <span>{c.categories.join(", ")}<span className="block text-xs text-muted">{c.status.replaceAll("_", " ").toLowerCase()}</span>
              {open(c) && c.coveredUntil && <span className="block text-xs text-muted">{new Date(c.coveredUntil).getTime() > now ? "Covered until" : "Ended"} {new Date(c.coveredUntil).toLocaleDateString()}</span>}
            </span>
            <span className="flex flex-wrap items-center justify-end gap-2">
              {c.status === "AWAITING_PAYMENT" && <PayButton getId={async () => c.id} />}
              {renewable(c) && <PayButton label="Renew" getId={async () => c.id} />}
              {c.assignments.filter((a) => a.status === "ACTIVE").map((a) => <Link key={a.id} href={`/me/messages?c=${a.id}`} className="raised btn">Open messages</Link>)}
              {open(c) && <button onClick={() => window.confirm(c.status === "AWAITING_PAYMENT" ? "Withdraw this case?" : "Withdraw this case? Your payment will not be refunded.") && api(`/confessions/${c.id}/withdraw`, "POST").then(load, (e) => setError(message(e)))} className="well btn">Withdraw</button>}
            </span>
          </div>
        ))}
      </div>}
      <p role="status" className="text-xs text-primary">{error}</p>
    </section>
  );
}

export function Resources() {
  return (
    <section className="space-y-3">
      <h1 className="text-2xl">Resources</h1>
      {[["A prayer when you cannot find words", "Sit quietly. Name one thing you are carrying. Ask God for help with today only."], ["When you are being tempted", "Change where you are. Put the device down or leave the room. Breathe slowly, pray one sentence, and ask for someone with the button at the top of this screen."], ["After a setback", "Pause without punishing yourself. Note what happened before it, and tell someone you trust."], ["When to seek professional help", "If struggles affect your safety, sleep, health or daily life, speak to a qualified professional as well."]].map(([t, b]) => (
        <details key={t} className={card}><summary className="cursor-pointer text-sm">{t}</summary><p className="mt-3 text-sm leading-7 text-muted">{b}</p></details>
      ))}
    </section>
  );
}

type Settings = { alias: string; timezone: string; reminderHour: number | null; notifyMessages: boolean; notifyReminders: boolean; notifyCommunity: boolean };

function NotificationSettings({ settings, save, note }: { settings: Settings; save: (patch: object) => void; note: (text: string) => void }) {
  const site = useSite();
  const [pushed, setPushed] = useState(false);
  useEffect(() => { currentSubscription().then((s) => setPushed(!!s)); }, []);
  async function toggle() {
    try {
      await (pushed ? disablePush() : enablePush(site.pushKey));
      setPushed(!pushed);
      note(pushed ? "Push is off on this device." : "Push is on. The wording never says what you are going through.");
    } catch (error) {
      note(message(error));
    }
  }
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return (
    <div className={`${card} space-y-3`}>
      <h2 className="text-sm">Notifications</h2>
      {pushSupported() ? <button onClick={toggle} className="well btn">{pushed ? "Turn off push on this device" : "Turn on push on this device"}</button>
        : <p className="text-xs text-muted">To get push notifications on an iPhone, add the app to your home screen first.</p>}
      {([["notifyMessages", "Messages and replies"], ["notifyReminders", "Daily reminder and plan check-ins"], ["notifyCommunity", "Celebrations and community"]] as const).map(([key, label]) => (
        <label key={key} className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" checked={settings[key]} onChange={(e) => save({ [key]: e.target.checked })} />{label}</label>
      ))}
      <label className="block text-xs text-muted">Daily quiet moment at
        <select value={settings.reminderHour ?? ""} onChange={(e) => save({ reminderHour: e.target.value === "" ? null : Number(e.target.value), timezone: zone })} className={`${input} mt-1`}>
          <option value="">No daily reminder</option>
          {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{String(h).padStart(2, "0")}:00</option>)}
        </select>
      </label>
    </div>
  );
}

function Apply() {
  const [status, setStatus] = useState<string | null>();
  const [picked, setPicked] = useState<string[]>([]);
  const [note, setNote] = useState("");
  useEffect(() => { api<{ status: string | null }>("/consultants/applications/me").then((r) => setStatus(r.status), () => undefined); }, []);
  if (status === undefined) return null;
  if (status) return <div className={card}><p className="text-sm">Your consultant application is {status.toLowerCase()}.</p></div>;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    try {
      await api("/consultants/applications", "POST", {
        displayName: d.get("name"), bio: d.get("bio"), expertise: picked,
        languages: [...new Set(String(d.get("languages")).split(",").map((l) => l.trim()).filter(Boolean))],
        acceptConduct: d.get("conduct") === "on",
      });
      setStatus("PENDING");
    } catch (error) {
      setNote(message(error));
    }
  }
  return (
    <details className={card}>
      <summary className="cursor-pointer text-sm">Serve as a consultant</summary>
      <form onSubmit={submit} className="mt-4 space-y-3">
        <input name="name" required minLength={2} maxLength={40} placeholder="Display name" aria-label="Display name" className={input} />
        <textarea name="bio" required minLength={20} maxLength={1000} rows={3} placeholder="Your walk and experience" aria-label="About you" className={input} />
        <div className="flex flex-wrap gap-2">
          {["sexual", "addictions", "spiritual", "emotional", "relationships", "personal", "other"].map((a) => (
            <button type="button" key={a} aria-pressed={picked.includes(a)} onClick={() => setPicked(picked.includes(a) ? picked.filter((x) => x !== a) : [...picked, a])} className={`btn capitalize ${picked.includes(a) ? "raised text-primary" : "well"}`}>{a}</button>
          ))}
        </div>
        <input name="languages" required defaultValue="English" aria-label="Languages, separated by commas" className={input} />
        <ul className="list-disc space-y-1 pl-5 text-xs leading-6 text-muted">{conduct.map((c) => <li key={c}>{c}</li>)}</ul>
        <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" name="conduct" required />I accept this code of conduct</label>
        <button disabled={!picked.length} className="raised btn disabled:opacity-40">Apply</button>
        <p role="status" className="text-xs text-primary">{note}</p>
      </form>
    </details>
  );
}

export function Account() {
  const { publicId, role, safeguarding } = useUser();
  const [settings, setSettings] = useState<Settings>();
  const [note, setNote] = useState("");
  useEffect(() => { api<Settings>("/account").then(setSettings, (e) => setNote(message(e))); }, []);
  const save = (patch: object) => api<Settings>("/account", "PATCH", patch).then((s) => { setSettings(s); setNote("Saved."); }, (e) => setNote(message(e)));
  const leave = async (path: string, body?: unknown) => {
    try {
      // Stop alerts to this device for whoever uses it next.
      if (path.includes("logout") || path.includes("delete")) await disablePush().catch(() => undefined);
      await api(path, "POST", body);
      // A full load clears cached screens from memory.
      window.location.assign("/auth/login");
    } catch (error) {
      setNote(message(error));
    }
  };
  return (
    <section className="space-y-4">
      <h1 className="text-2xl">Account</h1>
      <div className={card}><h2 className="text-sm">{publicId}</h2><p className="mt-1 text-xs text-muted">Your anonymous ID. Consultants see this.</p></div>
      <p role="status" className="text-xs text-primary">{note}</p>
      {settings && (<>
        <form key={settings.alias} onSubmit={(e) => { e.preventDefault(); save({ alias: String(new FormData(e.currentTarget).get("alias")).trim() }); }} className={`${card} space-y-3`}>
          <h2 className="text-sm">Community name</h2>
          <p className="text-xs text-muted">Used in groups, testimonies and celebrations.</p>
          <div className="flex gap-2"><input name="alias" required minLength={3} maxLength={30} defaultValue={settings.alias} aria-label="Community name" className={input} /><button className="well btn">Save</button></div>
        </form>
        <NotificationSettings settings={settings} save={save} note={setNote} />
      </>)}
      <InstallApp />
      {role === "USER" && <Apply />}
      {(role === "ADMIN" || safeguarding) && <Link href={role === "ADMIN" ? "/admin" : "/admin/safety"} className="well btn inline-block">{role === "ADMIN" ? "Administration" : "Safety reports"}</Link>}
      <form onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); leave("/auth/change-password", { currentPassword: d.get("current"), password: d.get("next") }); }} className={`${card} space-y-3`}>
        <h2 className="text-sm">Change password</h2>
        <input name="current" type="password" required placeholder="Current password" aria-label="Current password" className={input} />
        <input name="next" type="password" required minLength={10} placeholder="New password" aria-label="New password" className={input} />
        <button className="well btn">Change and sign in again</button>
      </form>
      <div className="flex flex-wrap gap-3">
        <button onClick={() => leave("/auth/logout")} className="raised btn">Sign out</button>
        <button onClick={() => leave("/auth/logout-all")} className="well btn">Sign out everywhere</button>
      </div>
      <details className={card}>
        <summary className="cursor-pointer text-sm">Delete my account</summary>
        <form onSubmit={(e) => { e.preventDefault(); if (window.confirm("Delete your account for good?")) leave("/account/delete", { password: new FormData(e.currentTarget).get("password") }); }} className="mt-3 space-y-3">
          <p className="text-xs leading-6 text-muted">This removes your cases, messages, calendars, testimonies and group messages. It cannot be undone, and paid time is lost. Payment records are kept without a link to you.</p>
          <input name="password" type="password" required placeholder="Your password" aria-label="Your password" className={input} />
          <button className="btn bg-rose-800/70">Delete for good</button>
        </form>
      </details>
    </section>
  );
}
