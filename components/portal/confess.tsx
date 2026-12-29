"use client";
import { Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, draft, message } from "@/lib/api";

const areas = [["sexual", "Sexual struggles"], ["addictions", "Addictions and habits"], ["spiritual", "Spiritual struggles"], ["emotional", "Emotional struggles"], ["relationships", "Relationships"], ["personal", "Personal struggles"], ["other", "Other"]];
type Consultant = { id: string; displayName: string; bio: string; languages: string[]; available: boolean };

export function Confess() {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [body, setBody] = useState("");
  const [who, setWho] = useState("");
  const [people, setPeople] = useState<Consultant[]>([]);
  const [savedId, setSavedId] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const chip = (on: boolean) => `btn flex items-center gap-2 ${on ? "raised text-primary" : "well"}`;
  const ready = [picked.length > 0, body.trim().length >= 10, true][step] && !busy;

  // Effects also run when a cached screen is shown again, so a new draft is always picked up.
  useEffect(() => {
    if (!draft.text.trim() && !draft.area) return;
    setBody(draft.text);
    setPicked(draft.area ? [draft.area] : []);
    setStep(0);
    setSavedId("");
    setNote("");
    draft.text = draft.area = "";
  }, []);

  useEffect(() => {
    api<Consultant[]>("/consultants").then((all) => setPeople(all.filter((c) => c.available)), (e) => setNote(message(e)));
  }, []);

  async function submit() {
    setBusy(true);
    setNote("");
    let id = savedId;
    try {
      // Saved once, so a retry only repeats the matching.
      if (!id) {
        id = (await api<{ id: string }>("/confessions", "POST", { categories: picked, body: body.trim() })).id;
        setSavedId(id);
      }
      await api(`/confessions/${id}/assign`, "POST", who ? { consultantId: who } : {});
      setStep(3);
    } catch (error) {
      setNote(`${id ? "Your case is saved. " : ""}${message(error)}`);
    }
    setBusy(false);
  }

  if (step === 3) return <p className="well rounded-2xl p-6 text-sm">Your case was sent. It opens in <Link href="/me/messages" className="underline">Messages</Link> once the consultant accepts.</p>;
  return (
    <section className="space-y-5">
      <h1 className="text-2xl">{["What are you struggling with?", "Tell us in your own words", "Choose your support"][step]}</h1>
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
        {[{ id: "", displayName: "Match me", bio: "We suggest a suitable, available consultant", languages: [] as string[] }, ...people].map((c) => (
          <button key={c.id} aria-pressed={who === c.id} onClick={() => setWho(c.id)} className={`block w-full rounded-2xl p-4 text-left ${who === c.id ? "raised" : "well"}`}>
            <span className="text-sm">{c.displayName}</span><span className="mt-1 block text-xs text-muted">{c.bio} {c.languages.join(", ")}</span>
          </button>
        ))}
        <p className="text-xs text-muted">No fee is charged in this version.</p>
      </>)}
      <p role="status" className="text-xs text-primary">{note}</p>
      <div className="flex justify-between">
        <button onClick={() => setStep(step - 1)} disabled={step === 0} className="btn disabled:invisible">Back</button>
        <button onClick={() => (step === 2 ? submit() : setStep(step + 1))} disabled={!ready} className="raised btn disabled:opacity-35">{step === 2 ? "Submit" : "Continue"}</button>
      </div>
    </section>
  );
}
