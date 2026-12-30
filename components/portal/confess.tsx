"use client";
import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { api, draft } from "@/lib/api";
import { PayButton } from "./pay";

const areas = [["sexual", "Sexual struggles"], ["addictions", "Addictions and habits"], ["spiritual", "Spiritual struggles"], ["emotional", "Emotional struggles"], ["relationships", "Relationships"], ["personal", "Personal struggles"], ["other", "Other"]];
export function Confess() {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [body, setBody] = useState("");
  const [savedId, setSavedId] = useState("");
  const chip = (on: boolean) => `btn flex items-center gap-2 ${on ? "raised text-primary" : "well"}`;
  const ready = [picked.length > 0, body.trim().length >= 10][step];

  // Effects also run when a cached screen is shown again, so a new draft is always picked up.
  useEffect(() => {
    if (!draft.text.trim() && !draft.area) return;
    setBody(draft.text);
    setPicked(draft.area ? [draft.area] : []);
    setStep(0);
    setSavedId("");
    draft.text = draft.area = "";
  }, []);

  // Saved once, so trying payment again does not create a second case.
  async function save() {
    if (savedId) return savedId;
    const { id } = await api<{ id: string }>("/confessions", "POST", { categories: picked, body: body.trim() });
    setSavedId(id);
    return id;
  }

  return (
    <section className="space-y-5">
      <h1 className="text-2xl">{["What are you struggling with?", "Tell us in your own words", "Commitment fee"][step]}</h1>
      <p className="text-xs text-muted">Step {step + 1} of 3</p>
      {step === 0 && (
        <div className="flex flex-wrap gap-3">
          {areas.map(([a, label]) => (
            <button key={a} aria-pressed={picked.includes(a)} className={chip(picked.includes(a))}
              onClick={() => setPicked(picked.includes(a) ? picked.filter((x) => x !== a) : [...picked, a])}>
              {picked.includes(a) && <Check size={13} />}{label}
            </button>
          ))}
        </div>
      )}
      {step === 1 && (<>
        <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={9} aria-label="Your confession" className="well w-full rounded-2xl p-5 text-sm outline-none" />
        <p className="text-xs text-muted">Leave out real names, addresses and phone numbers.</p>
      </>)}
      {step === 2 && (<>
        <p className="text-sm leading-7 text-muted">A small fee shows commitment to the journey. After payment we match you with an available consultant automatically. It covers two months, starting when your consultant accepts. Urgent help is always free.</p>
        <p className="text-xs text-muted">In immediate danger, do not wait. Contact local emergency services or someone you trust.</p>
        <PayButton getId={save} />
      </>)}
      <div className="flex justify-between">
        <button onClick={() => setStep(step - 1)} disabled={step === 0 || !!savedId} className="btn disabled:invisible">Back</button>
        {step < 2 && <button onClick={() => setStep(step + 1)} disabled={!ready} className="raised btn disabled:opacity-35">Continue</button>}
      </div>
    </section>
  );
}
