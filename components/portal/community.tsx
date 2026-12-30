"use client";
import { PartyPopper, Star } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, message } from "@/lib/api";
import { useLive } from "@/lib/live";

type Celebration = { id: string; days: number; alias: string; mine: boolean; cheered: boolean; cheers: number };
type Testimony = { id: string; body: string; rating: number | null; status: string; alias: string; mine: boolean; amened: boolean; amens: number };

export function Celebrations({ limit }: { limit?: number }) {
  const [items, setItems] = useState<Celebration[]>([]);
  const load = useCallback(() => api<Celebration[]>("/celebrations").then(setItems, () => undefined), []);
  useEffect(() => { load(); }, [load]);
  useLive({ celebration: load });
  return (
    <div className="space-y-2">
      {items.length === 0 && <p className="text-sm text-muted">No celebrations yet. Yours could be the first.</p>}
      {items.slice(0, limit).map((c) => (
        <div key={c.id} className="raised flex items-center gap-3 rounded-2xl p-4 text-sm">
          <PartyPopper size={18} className="text-primary" />
          <p className="flex-1">{c.mine ? "You" : c.alias} reached {c.days} days</p>
          <button disabled={c.mine || c.cheered} onClick={() => api(`/celebrations/${c.id}/cheer`, "POST").then(load, () => undefined)}
            className={`btn ${c.cheered ? "text-primary" : "well"}`}>{c.mine ? `${c.cheers} celebrating` : c.cheered ? `Celebrated · ${c.cheers}` : `Celebrate · ${c.cheers}`}</button>
        </div>
      ))}
    </div>
  );
}

export function Community() {
  const [view, setView] = useState<"testimonies" | "celebrations">("testimonies");
  const [items, setItems] = useState<Testimony[]>([]);
  const [rating, setRating] = useState(0);
  const [note, setNote] = useState("");
  const load = useCallback(() => api<Testimony[]>("/testimonies").then(setItems, (e) => setNote(message(e))), []);
  useEffect(() => { load(); }, [load]);
  const run = (action: () => Promise<unknown>) => action().then(load).catch((e) => setNote(message(e)));

  async function share(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await api("/testimonies", "POST", { body: new FormData(form).get("body"), ...(rating && { rating }) });
      form.reset();
      setRating(0);
      setNote("Thank you. It will appear once it has been reviewed.");
      await load();
    } catch (error) {
      setNote(message(error));
    }
  }

  return (
    <section className="space-y-4">
      <h1 className="text-2xl">Testimonies</h1>
      <div className="flex gap-2">
        {(["testimonies", "celebrations"] as const).map((v) => <button key={v} aria-pressed={view === v} onClick={() => setView(v)} className={`btn capitalize ${view === v ? "raised text-primary" : "well"}`}>{v === "testimonies" ? "Reviews and testimonies" : v}</button>)}
      </div>
      {view === "celebrations" ? <Celebrations /> : (<>
        <form onSubmit={share} className="raised space-y-3 rounded-2xl p-5">
          <textarea name="body" required minLength={20} maxLength={2000} rows={3} placeholder="What has God done? How has the support helped?" aria-label="Your testimony" className="well w-full rounded-xl p-4 text-sm" />
          <div className="flex items-center justify-between">
            <span className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} of 5`} aria-pressed={rating === n}><Star size={18} className={n <= rating ? "fill-primary text-primary" : "text-muted"} /></button>
            ))}</span>
            <button className="raised btn">Share</button>
          </div>
          <p className="text-xs text-muted">Shown under your community name. Leave out anything that identifies you or someone else.</p>
        </form>
        <p role="status" className="text-xs text-primary">{note}</p>
        {items.map((t) => (
          <article key={t.id} className="well space-y-2 rounded-2xl p-5 text-sm">
            {t.rating && <p aria-label={`${t.rating} of 5 stars`} className="text-primary">{"★".repeat(t.rating)}</p>}
            <p className="whitespace-pre-wrap break-words leading-7">{t.body}</p>
            <div className="flex items-center gap-3 text-xs text-muted">
              <span className="flex-1">{t.mine ? "You" : t.alias}{t.status !== "APPROVED" && ` · ${t.status === "PENDING" ? "waiting for review" : "not published"}`}</span>
              {t.mine ? <button onClick={() => run(() => api(`/testimonies/${t.id}`, "DELETE"))}>Remove</button>
                : <button disabled={t.amened} onClick={() => run(() => api(`/testimonies/${t.id}/amen`, "POST"))} className={t.amened ? "text-primary" : ""}>Amen · {t.amens}</button>}
            </div>
          </article>
        ))}
      </>)}
    </section>
  );
}
