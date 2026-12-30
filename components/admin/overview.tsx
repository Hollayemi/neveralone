"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, message } from "@/lib/api";
import { money } from "../portal/pay";
import { AdminPrices } from "./prices";

export type Overview = {
  waiting: number; openReports: number; safeguarding: string[]; timezone: string; coverage: number[]; onCallNow: number;
  activity: { id: string; displayName: string; replyHours: number; activeCases: number; helpSessions: number; messages: number }[];
};
export type Testimony = { id: string; body: string; rating: number | null };
type Payment = { reference: string; currency: string; amount: number; paidAt: string; confession: { status: string; user: { publicId: string } } | null };
type Donations = { totals: { currency: string; amount: number; gifts: number }[] };
type PaymentCheck = { ok: boolean; mode: string; message: string };

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const groups: [string, [string, string][]][] = [
  ["Emergency and support", [["emergencyNumber", "Emergency number"], ["emergencyNote", "Emergency message"], ["helplinePhone", "Helpline phone"], ["supportEmail", "Support email"]]],
  ["Messages to everyone", [["announcement", "Announcement on the home tab"], ["donationNote", "Donation message"], ["donationsEnabled", "Donations open (true or false)"]]],
  ["Timing", [["coverMonths", "Months a payment covers"], ["offerHours", "Hours before an unanswered offer moves on"], ["helpEscalateMinutes", "Minutes before an urgent request goes to everyone"], ["timezone", "Site time zone"]]],
];
const input = "well w-full rounded-xl px-4 py-2.5 text-sm";

export function Rota({ data }: { data: Overview }) {
  const uncovered = data.coverage.filter((n) => n === 0).length;
  return (
    <section className="space-y-2">
      <h2 className="text-xl">Urgent help rota</h2>
      <p className="text-xs text-muted">{uncovered === 0 ? "Every hour of the week has someone committed." : `${uncovered} of 168 hours have nobody committed. Ask consultants to add those hours.`} Times are {data.timezone}.</p>
      <div className="overflow-x-auto">
        <div className="grid min-w-[36rem] grid-cols-[3rem_repeat(24,1fr)] gap-0.5 text-center text-[10px] text-muted">
          <span />{Array.from({ length: 24 }, (_, h) => <span key={h}>{h}</span>)}
          {days.map((d, i) => [<span key={d}>{d}</span>, ...Array.from({ length: 24 }, (_, h) => {
            const n = data.coverage[i * 24 + h];
            return <span key={`${d}${h}`} title={`${d} ${h}:00, ${n} on call`} className={`h-5 rounded-sm ${n === 0 ? "bg-rose-900/60" : n === 1 ? "bg-primary/60 text-white" : "bg-primary text-white"}`}>{n}</span>;
          })])}
        </div>
      </div>
    </section>
  );
}

export function Activity({ data }: { data: Overview }) {
  return (
    <section className="space-y-2">
      <h2 className="text-xl">Consultants in the last 30 days</h2>
      <p className="text-xs text-muted">Use this to decide whom to honour from the donations.</p>
      {data.activity.map((a) => (
        <p key={a.id} className="well rounded-xl p-3 text-sm">{a.displayName}<span className="block text-xs text-muted">{a.activeCases} active cases · {a.messages} messages sent · {a.helpSessions} urgent requests answered · replies within {a.replyHours}h</span></p>
      ))}
    </section>
  );
}

export function Testimonies({ items, onChange }: { items: Testimony[]; onChange: () => void }) {
  const [note, setNote] = useState("");
  const review = (id: string, status: "APPROVED" | "REJECTED") => api(`/admin/testimonies/${id}`, "PATCH", { status }).then(onChange, (e) => setNote(message(e)));
  return (
    <section className="space-y-2">
      <h2 className="text-xl">Testimonies to review</h2>
      <p role="status" className="text-xs text-primary">{note}</p>
      {items.length === 0 && <p className="text-sm text-muted">None waiting.</p>}
      {items.map((t) => (
        <article key={t.id} className="raised space-y-3 rounded-2xl p-4 text-sm">
          <p className="whitespace-pre-wrap break-words">{t.body}</p>
          <div className="flex gap-3">
            <button onClick={() => review(t.id, "APPROVED")} className="raised btn">Publish</button>
            <button onClick={() => review(t.id, "REJECTED")} className="well btn">Reject</button>
          </div>
        </article>
      ))}
    </section>
  );
}

export function Money() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [donations, setDonations] = useState<Donations>();
  const [note, setNote] = useState("");
  useEffect(() => {
    Promise.all([api<Payment[]>("/admin/payments").then(setPayments), api<Donations>("/admin/donations").then(setDonations)]).catch((e) => setNote(message(e)));
  }, []);
  return (
    <div className="space-y-8">
      <p role="status" className="text-xs text-primary">{note}</p>
      <section className="space-y-2">
        <h2 className="text-xl">Donations</h2>
        {donations?.totals.length === 0 && <p className="text-sm text-muted">None yet.</p>}
        {donations?.totals.map((t) => <p key={t.currency} className="raised rounded-2xl p-4 text-sm">{money(t)} from {t.gifts} {t.gifts === 1 ? "gift" : "gifts"}</p>)}
      </section>
      <AdminPrices />
      <section className="space-y-2">
        <h2 className="text-xl">Payments</h2>
        <p className="text-xs text-muted">Payments are not refundable. The latest 100 are listed.</p>
        {payments.length === 0 && <p className="text-sm text-muted">No payments yet.</p>}
        {payments.map((p) => (
          <p key={p.reference} className="well rounded-xl p-3 text-xs">{money(p)} · {p.confession?.user.publicId ?? "deleted account"} · {new Date(p.paidAt).toLocaleDateString()} · case {p.confession?.status.toLowerCase().replaceAll("_", " ") ?? "removed"}</p>
        ))}
      </section>
    </div>
  );
}

export function SiteSettings({ safeguarding, onChange, payments, onCheck }: {
  safeguarding: string[]; onChange: () => void; payments?: PaymentCheck; onCheck: (result: PaymentCheck) => void;
}) {
  const [settings, setSettings] = useState<Record<string, string>>();
  const [note, setNote] = useState("");
  const [testing, setTesting] = useState(false);
  const load = useCallback(() => api<Record<string, string>>("/admin/site").then(setSettings, (e) => setNote(message(e))), []);
  useEffect(() => { load(); }, [load]);
  const run = (action: () => Promise<unknown>) => action().then(() => { setNote("Saved."); load(); onChange(); }, (e) => setNote(message(e)));

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    run(() => api("/admin/site", "PUT", Object.fromEntries(groups.flatMap(([, fields]) => fields).map(([k]) => [k, form.get(k)]))));
  }

  async function test() {
    setTesting(true);
    await api<PaymentCheck>("/admin/payments/check").then(onCheck, (e) => setNote(message(e)));
    setTesting(false);
  }

  return (
    <div className="space-y-8">
      <section className="raised space-y-3 rounded-2xl p-5">
        <h2 className="text-lg">Payment connection</h2>
        {payments && <p className={`text-sm ${payments.ok ? "text-primary" : "text-rose-300"}`}>{payments.message}</p>}
        <button onClick={test} disabled={testing} className="well btn">{testing ? "Testing" : "Test connection"}</button>
      </section>
      {settings && (
        <form onSubmit={save} className="space-y-5">
          {groups.map(([title, fields]) => (
            <fieldset key={title} className="space-y-3">
              <legend className="mb-2 text-lg">{title}</legend>
              {fields.map(([key, label]) => <label key={key} className="block text-xs text-muted">{label}<input name={key} defaultValue={settings[key]} className={`${input} mt-1`} /></label>)}
            </fieldset>
          ))}
          <button className="raised btn">Save settings</button>
        </form>
      )}
      <p role="status" className="text-xs text-primary">{note}</p>
      <section className="space-y-2">
        <h2 className="text-lg">Safeguarding officers</h2>
        <p className="text-xs text-muted">Only they can read or hear a reported conversation. Every reading is logged.</p>
        {safeguarding.map((id) => (
          <p key={id} className="flex items-center gap-3 text-sm">{id}<button onClick={() => run(() => api("/admin/safeguarding", "POST", { publicId: id, value: false }))} className="btn text-muted">Remove</button></p>
        ))}
        <form onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget; run(() => api("/admin/safeguarding", "POST", { publicId: String(new FormData(form).get("id")).trim(), value: true })); form.reset(); }} className="flex gap-2">
          <input name="id" required placeholder="Hope-123456" aria-label="Account ID" className={input} />
          <button className="well btn">Add</button>
        </form>
      </section>
    </div>
  );
}
