"use client";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, message } from "@/lib/api";
import { money } from "../portal/pay";
import { useUser } from "../portal/session";

type Overview = {
  waiting: number; openReports: number; safeguarding: string[]; timezone: string; coverage: number[]; onCallNow: number;
  activity: { id: string; displayName: string; replyHours: number; activeCases: number; helpSessions: number; messages: number }[];
};
type Testimony = { id: string; body: string; rating: number | null };
type Payment = { reference: string; currency: string; amount: number; paidAt: string; refundStatus: string; refundReason: string | null; confession: { status: string; user: { publicId: string } } | null };
type Donations = { totals: { currency: string; amount: number; gifts: number }[] };

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const fields: [string, string][] = [
  ["emergencyNumber", "Emergency number"], ["emergencyNote", "Emergency message"], ["helplinePhone", "Helpline phone"],
  ["supportEmail", "Support email"], ["announcement", "Announcement on the home tab"], ["donationNote", "Donation message"],
  ["donationsEnabled", "Donations open (true or false)"], ["coverMonths", "Months a payment covers"],
  ["offerHours", "Hours before an unanswered offer moves on"], ["helpEscalateMinutes", "Minutes before an urgent request goes to everyone"],
  ["timezone", "Site time zone"],
];
const input = "well w-full rounded-xl px-4 py-2.5 text-sm";

export function AdminOverview() {
  const { role } = useUser();
  const [data, setData] = useState<Overview>();
  const [settings, setSettings] = useState<Record<string, string>>();
  const [testimonies, setTestimonies] = useState<Testimony[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [donations, setDonations] = useState<Donations>();
  const [note, setNote] = useState("");
  const load = useCallback(() => Promise.all([
    api<Overview>("/admin/overview").then(setData),
    api<Record<string, string>>("/admin/site").then(setSettings),
    api<Testimony[]>("/admin/testimonies").then(setTestimonies),
    api<Payment[]>("/admin/payments").then(setPayments),
    api<Donations>("/admin/donations").then(setDonations),
  ]).catch((e) => setNote(message(e))), []);
  useEffect(() => { if (role === "ADMIN") load(); }, [role, load]);
  if (role !== "ADMIN" || !data) return null;
  const run = (action: () => Promise<unknown>, done = "Saved.") => action().then(load).then(() => setNote(done)).catch((e) => setNote(message(e)));
  const uncovered = data.coverage.filter((n) => n === 0).length;

  function saveSettings(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    run(() => api("/admin/site", "PUT", Object.fromEntries(fields.map(([k]) => [k, form.get(k)]))));
  }

  return (
    <div className="mb-10 space-y-8">
      <p role="status" className="text-xs text-primary">{note}</p>
      <section className="grid grid-cols-3 gap-3 text-center">
        {[[data.waiting, "cases waiting"], [data.openReports, "open reports"], [data.onCallNow, "on call now"]].map(([n, label]) => (
          <div key={label} className="raised rounded-2xl p-4"><p className="text-2xl">{n}</p><p className="text-xs text-muted">{label}</p></div>
        ))}
      </section>
      <div className="flex gap-3"><Link href="/admin/safety" className="raised btn">Safety reports</Link><Link href="/me/groups" className="well btn">Prayer groups</Link></div>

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

      <section className="space-y-2">
        <h2 className="text-xl">Consultants in the last 30 days</h2>
        <p className="text-xs text-muted">Use this to decide whom to honour from the donations.</p>
        {data.activity.map((a) => (
          <p key={a.id} className="well rounded-xl p-3 text-sm">{a.displayName}<span className="block text-xs text-muted">{a.activeCases} active cases · {a.messages} messages sent · {a.helpSessions} urgent requests answered · replies within {a.replyHours}h</span></p>
        ))}
        {donations && <p className="text-sm">Donations received: {donations.totals.length ? donations.totals.map((t) => `${money(t)} from ${t.gifts} gifts`).join(", ") : "none yet"}</p>}
      </section>

      {testimonies.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-xl">Testimonies to review</h2>
          {testimonies.map((t) => (
            <article key={t.id} className="raised space-y-3 rounded-2xl p-4 text-sm">
              <p className="whitespace-pre-wrap">{t.body}</p>
              <div className="flex gap-3">
                <button onClick={() => run(() => api(`/admin/testimonies/${t.id}`, "PATCH", { status: "APPROVED" }))} className="raised btn">Publish</button>
                <button onClick={() => run(() => api(`/admin/testimonies/${t.id}`, "PATCH", { status: "REJECTED" }))} className="well btn">Reject</button>
              </div>
            </article>
          ))}
        </section>
      )}

      <details>
        <summary className="cursor-pointer text-xl">Payments and refunds ({payments.length})</summary>
        <div className="mt-3 space-y-2">
          {payments.map((p) => (
            <div key={p.reference} className="well flex flex-wrap items-center gap-3 rounded-xl p-3 text-xs">
              <p className="flex-1">{money(p)} · {p.confession?.user.publicId ?? "deleted account"} · {new Date(p.paidAt).toLocaleDateString()} · case {p.confession?.status.toLowerCase().replaceAll("_", " ") ?? "removed"}
                {p.refundStatus !== "NONE" && <span className="block text-primary">Refund {p.refundStatus.toLowerCase()}: {p.refundReason}</span>}</p>
              {["NONE", "FAILED", "NEEDED"].includes(p.refundStatus) && (
                <button onClick={() => { const reason = window.prompt("Reason for the refund"); if (reason) run(() => api(`/admin/payments/${p.reference}/refund`, "POST", { reason }), "Refund requested."); }} className="btn">Refund</button>
              )}
            </div>
          ))}
        </div>
      </details>

      <details>
        <summary className="cursor-pointer text-xl">Site settings</summary>
        {settings && (
          <form onSubmit={saveSettings} className="mt-3 space-y-3">
            {fields.map(([key, label]) => <label key={key} className="block text-xs text-muted">{label}<input name={key} defaultValue={settings[key]} className={`${input} mt-1`} /></label>)}
            <button className="raised btn">Save settings</button>
          </form>
        )}
      </details>

      <section className="space-y-2">
        <h2 className="text-xl">Safeguarding officers</h2>
        <p className="text-xs text-muted">Only they can read a reported conversation. Every reading is logged.</p>
        {data.safeguarding.map((id) => (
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
