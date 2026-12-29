"use client";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, message } from "@/lib/api";
import { ConsultantCases } from "./consultant";
import { PayButton } from "./pay";
import { useUser } from "./session";

const card = "raised block rounded-2xl p-5";
type Case = { id: string; categories: string[]; status: string; createdAt: string; assignments: { id: string; status: string }[] };
type Plan = { id: string; goal: string; everyDays: number; active: boolean };

function useCases() {
  const [cases, setCases] = useState<Case[]>([]);
  const [error, setError] = useState("");
  const load = useCallback(() => api<Case[]>("/confessions/me").then(setCases, (e) => setError(message(e))), []);
  useEffect(() => { load(); }, [load]);
  return { cases, load, error, setError };
}

export function Overview() {
  const { publicId, role } = useUser();
  const { cases, load, error, setError } = useCases();
  const open = (c: Case) => !["WITHDRAWN", "CLOSED"].includes(c.status);
  return (
    <section className="space-y-8">
      <h1 className="text-2xl">Welcome, {publicId}</h1>
      <blockquote className="well rounded-2xl p-6 text-sm leading-7">
        The Lord is nigh unto them that are of a broken heart; and saveth such as be of a contrite spirit.
        <footer className="mt-2 text-xs text-muted">Psalm 34:18, King James Version</footer>
      </blockquote>
      {role === "CONSULTANT" && <ConsultantCases />}
      <div className="grid gap-4 sm:grid-cols-2">
        {[["confess", "Share a struggle"], ["messages", "Your conversations"]].map(([to, t]) => (
          <Link key={to} href={`/me/${to}`} className={`${card} text-sm`}>{t}</Link>
        ))}
      </div>
      <div className="space-y-3 border-t border-white/10 pt-8">
        <h2 className="text-lg">Your cases</h2>
        {cases.length === 0 && <p className="text-sm text-muted">Nothing shared yet.</p>}
      {cases.map((c) => (
        <div key={c.id} className={`${card} !flex flex-wrap items-center justify-between gap-3 text-sm`}>
          <span>{c.categories.join(", ")}<span className="block text-xs text-muted">{c.status.replaceAll("_", " ").toLowerCase()}</span></span>
          <span className="flex flex-wrap items-center justify-end gap-2">
          {c.status === "AWAITING_PAYMENT" && <PayButton getId={async () => c.id} />}
          {c.assignments.filter((a) => a.status === "ACTIVE").map((a) => <Link key={a.id} href={`/me/messages?c=${a.id}`} className="raised btn">Open messages</Link>)}
          {open(c) && <button onClick={() => api(`/confessions/${c.id}/withdraw`, "POST").then(load, (e) => setError(message(e)))} className="well btn">Withdraw</button>}
          </span>
        </div>
      ))}
      </div>
      <p role="status" className="text-xs text-primary">{error}</p>
    </section>
  );
}

const answers = [["DOING_WELL", "Doing well"], ["SOME_DIFFICULTY", "Some difficulty"], ["TEMPTED", "Feeling tempted"], ["SETBACK", "I had a setback"], ["WANT_TO_TALK", "I want to talk"], ["PREFER_NOT_TO_ANSWER", "Prefer not to answer"]];

export function Journey() {
  const { cases } = useCases();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [note, setNote] = useState("");
  const load = useCallback(() => api<Plan[]>("/restoration-plans/me").then(setPlans, (e) => setNote(message(e))), []);
  useEffect(() => { load(); }, [load]);

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    try {
      await api("/restoration-plans", "POST", { confessionId: data.get("case"), goal: data.get("goal"), everyDays: Number(data.get("days")) });
      form.reset();
      await load();
    } catch (error) {
      setNote(message(error));
    }
  }
  const input = "well w-full rounded-xl px-4 py-2.5 text-sm";

  return (
    <section className="space-y-4">
      <h1 className="text-2xl">My journey</h1>
      {plans.map((p) => (
        <div key={p.id} className={card}>
          <p className="text-sm">{p.goal}</p>
          <p className="my-3 text-xs text-muted">Check in every {p.everyDays} days. How are you doing?</p>
          <div className="flex flex-wrap gap-2">
            {answers.map(([value, label]) => (
              <button key={value} className="well btn" onClick={() => api(`/restoration-plans/${p.id}/check-ins`, "POST", { response: value }).then(() => setNote("Check-in saved. Thank you for being honest."), (e) => setNote(message(e)))}>{label}</button>
            ))}
          </div>
        </div>
      ))}
      <p role="status" className="text-xs text-primary">{note}</p>
      {cases.length > 0 ? (
        <form onSubmit={create} className={`${card} space-y-3`}>
          <h2 className="text-sm">New plan</h2>
          <select name="case" aria-label="Case" className={input}>
            {cases.map((c) => <option key={c.id} value={c.id}>{c.categories.join(", ")}</option>)}
          </select>
          <input name="goal" required minLength={5} maxLength={500} placeholder="Your goal" aria-label="Goal" className={input} />
          <input name="days" type="number" min={1} max={30} defaultValue={3} aria-label="Days between check-ins" className={input} />
          <button className="well btn">Create plan</button>
        </form>
      ) : <p className="text-sm text-muted">Share a struggle first, then make a plan for it.</p>}
    </section>
  );
}

export function Resources() {
  return (
    <section className="space-y-3">
      <h1 className="text-2xl">Resources</h1>
      {[["A prayer when you cannot find words", "Sit quietly. Name one thing you are carrying. Ask God for help with today only."], ["After a setback", "Pause without punishing yourself. Note what happened before it, and tell someone you trust."], ["When to seek professional help", "If struggles affect your safety, sleep, health or daily life, speak to a qualified professional as well."]].map(([t, b]) => (
        <details key={t} className={card}><summary className="cursor-pointer text-sm">{t}</summary><p className="mt-3 text-sm leading-7 text-muted">{b}</p></details>
      ))}
    </section>
  );
}

export function Account() {
  const { publicId } = useUser();
  const [note, setNote] = useState("");
  const leave = async (path: string, body?: unknown) => {
    try {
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
      <div className={card}><h2 className="text-sm">{publicId}</h2><p className="mt-1 text-xs text-muted">Your anonymous ID.</p></div>
      <form onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); leave("/auth/change-password", { currentPassword: d.get("current"), password: d.get("next") }); }} className={`${card} space-y-3`}>
        <h2 className="text-sm">Change password</h2>
        <input name="current" type="password" required placeholder="Current password" aria-label="Current password" className="well w-full rounded-xl px-4 py-2.5 text-sm" />
        <input name="next" type="password" required minLength={10} placeholder="New password" aria-label="New password" className="well w-full rounded-xl px-4 py-2.5 text-sm" />
        <button className="well btn">Change and sign in again</button>
      </form>
      <div className="flex flex-wrap gap-3">
        <button onClick={() => leave("/auth/logout")} className="raised btn">Sign out</button>
        <button onClick={() => leave("/auth/logout-all")} className="well btn">Sign out everywhere</button>
      </div>
      <p role="status" className="text-xs text-primary">{note}</p>
    </section>
  );
}
