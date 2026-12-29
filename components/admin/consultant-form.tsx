"use client";
import { useState, type FormEvent } from "react";

export type Profile = { displayName: string; bio: string; expertise: string[]; languages: string[]; maxCases: number };
export const areas = ["sexual", "addictions", "spiritual", "emotional", "relationships", "personal", "other"];
const input = "well w-full rounded-xl px-4 py-2.5 text-sm";

export function ConsultantForm({ initial, onSave, onCancel }: { initial?: Profile; onSave: (p: Profile) => Promise<void>; onCancel: () => void }) {
  const [picked, setPicked] = useState(initial?.expertise ?? []);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setBusy(true);
    await onSave({
      displayName: String(d.get("name")).trim(),
      bio: String(d.get("bio")).trim(),
      expertise: picked,
      languages: [...new Set(String(d.get("languages")).split(",").map((l) => l.trim()).filter(Boolean))],
      maxCases: Number(d.get("max")),
    });
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="raised space-y-4 rounded-2xl p-5">
      <label className="block text-xs text-muted">Display name<input name="name" required minLength={2} maxLength={40} defaultValue={initial?.displayName} className={`${input} mt-1`} /></label>
      <label className="block text-xs text-muted">About (at least 20 characters)<textarea name="bio" required minLength={20} maxLength={1000} rows={3} defaultValue={initial?.bio} className={`${input} mt-1`} /></label>
      <fieldset>
        <legend className="mb-2 text-xs text-muted">Areas of support</legend>
        <div className="flex flex-wrap gap-2">
          {areas.map((a) => (
            <button type="button" key={a} aria-pressed={picked.includes(a)} onClick={() => setPicked(picked.includes(a) ? picked.filter((x) => x !== a) : [...picked, a])}
              className={`btn capitalize ${picked.includes(a) ? "raised text-primary" : "well"}`}>{a}</button>
          ))}
        </div>
      </fieldset>
      <label className="block text-xs text-muted">Languages, separated by commas<input name="languages" required defaultValue={initial?.languages.join(", ") ?? "English"} className={`${input} mt-1`} /></label>
      <label className="block text-xs text-muted">Most cases at once<input name="max" type="number" min={1} max={50} defaultValue={initial?.maxCases ?? 10} className={`${input} mt-1`} /></label>
      <div className="flex gap-3">
        <button disabled={busy || !picked.length} className="raised btn disabled:opacity-40">Save</button>
        <button type="button" onClick={onCancel} className="btn">Cancel</button>
      </div>
    </form>
  );
}
