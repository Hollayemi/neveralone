"use client";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, message } from "@/lib/api";

type Plan = { id: string; goal: string; everyDays: number; active: boolean };
type Case = { id: string; categories: string[]; status: string };
type Reflection = { weekStart: string; hard: string; helped: string; goal: string };

const answers = [["DOING_WELL", "Doing well"], ["SOME_DIFFICULTY", "Some difficulty"], ["TEMPTED", "Feeling tempted"], ["SETBACK", "I had a setback"], ["WANT_TO_TALK", "I want to talk"], ["PREFER_NOT_TO_ANSWER", "Prefer not to answer"]];
const questions = [["hard", "What was hard?"], ["helped", "What helped?"], ["goal", "One goal for next week"]] as const;
const card = "raised block rounded-2xl p-5";
const input = "well w-full rounded-xl px-4 py-2.5 text-sm";

export function Plans() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [cases, setCases] = useState<Case[]>([]);
  const [week, setWeek] = useState<{ weekStart: string; items: Reflection[] }>();
  const [urgent, setUrgent] = useState(false);
  const [note, setNote] = useState("");
  const load = useCallback(() => Promise.all([
    api<Plan[]>("/restoration-plans/me").then(setPlans),
    api<Case[]>("/confessions/me").then((c) => setCases(c.filter((x) => !["WITHDRAWN", "CLOSED"].includes(x.status)))),
    api<{ weekStart: string; items: Reflection[] }>("/reflections").then(setWeek),
  ]).catch((e) => setNote(message(e))), []);
  useEffect(() => { load(); }, [load]);
  const run = (action: () => Promise<unknown>, done = "") => action().then(load).then(() => setNote(done)).catch((e) => setNote(message(e)));
  const thisWeek = week?.items.find((r) => r.weekStart === week.weekStart);

  async function checkIn(plan: string, response: string) {
    try {
      const { consultantTold } = await api<{ consultantTold: boolean }>(`/restoration-plans/${plan}/check-ins`, "POST", { response });
      const needs = ["TEMPTED", "SETBACK", "WANT_TO_TALK"].includes(response);
      setUrgent(needs);
      setNote(consultantTold ? "Saved. Your consultant has been told." : "Saved. Thank you for being honest.");
    } catch (error) {
      setNote(message(error));
    }
  }

  function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    run(async () => {
      await api("/restoration-plans", "POST", { confessionId: data.get("case"), goal: data.get("goal"), everyDays: Number(data.get("days")) });
      form.reset();
    });
  }

  function reflect(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    run(() => api("/reflections", "PUT", Object.fromEntries(questions.map(([k]) => [k, data.get(k)]))), "Reflection saved.");
  }

  return (
    <div className="space-y-4 border-t border-white/10 pt-6">
      {plans.length > 0 && <h2 className="text-lg">Plans</h2>}
      {plans.map((p) => (
        <div key={p.id} className={card}>
          <p className="text-sm">{p.goal}</p>
          <p className="my-3 text-xs text-muted">{p.active ? `Check in every ${p.everyDays} days. How are you doing?` : "Paused. No reminders are sent."}</p>
          <div className="flex flex-wrap gap-2">
            {p.active && answers.map(([value, label]) => <button key={value} className="well btn" onClick={() => checkIn(p.id, value)}>{label}</button>)}
            <button onClick={() => run(() => api(`/restoration-plans/${p.id}`, "PATCH", { active: !p.active }))} className="btn text-muted">{p.active ? "Pause plan" : "Resume plan"}</button>
          </div>
        </div>
      ))}
      <p role="status" className="text-xs text-primary">{note}</p>
      {urgent && <Link href="/me/help" className="btn inline-block bg-primary text-white">Talk to someone now</Link>}
      {cases.length > 0 && (
        <details className={card}>
          <summary className="cursor-pointer text-sm">New plan</summary>
          <form onSubmit={create} className="mt-3 space-y-3">
            <select name="case" aria-label="Case" className={input}>{cases.map((c) => <option key={c.id} value={c.id}>{c.categories.join(", ")}</option>)}</select>
            <input name="goal" required minLength={5} maxLength={500} placeholder="Your goal" aria-label="Goal" className={input} />
            <label className="block text-xs text-muted">Days between check-ins<input name="days" type="number" min={1} max={30} defaultValue={3} className={`${input} mt-1`} /></label>
            <button className="well btn">Create plan</button>
          </form>
        </details>
      )}
      {week && (
        <details className={card}>
          <summary className="cursor-pointer text-sm">Weekly reflection{thisWeek ? " (saved this week)" : ""}</summary>
          <form key={thisWeek ? "saved" : "new"} onSubmit={reflect} className="mt-3 space-y-3">
            {questions.map(([key, label]) => (
              <label key={key} className="block text-xs text-muted">{label}<textarea name={key} rows={2} maxLength={key === "goal" ? 500 : 1000} defaultValue={thisWeek?.[key]} className={`${input} mt-1`} /></label>
            ))}
            <button className="well btn">Save</button>
          </form>
          {week.items.filter((r) => r.weekStart !== week.weekStart).map((r) => (
            <p key={r.weekStart} className="mt-3 text-xs leading-6 text-muted">Week of {r.weekStart}: {r.goal}</p>
          ))}
        </details>
      )}
    </div>
  );
}
