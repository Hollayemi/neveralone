"use client";
import { useEffect, useState, type FormEvent } from "react";
import { api, message } from "@/lib/api";
import { useSite } from "@/lib/site";

const amounts: Record<string, number[]> = { NGN: [1000, 5000, 20000], USD: [5, 20, 50] };
const symbol: Record<string, string> = { NGN: "₦", USD: "$" };

export function Donate() {
  const site = useSite();
  const [currency, setCurrency] = useState("NGN");
  const [amount, setAmount] = useState("5000");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  // Set when Paystack sends the giver back.
  useEffect(() => {
    const reference = new URLSearchParams(window.location.search).get("reference");
    if (!reference) return;
    api<{ paid: boolean }>("/donations/verify", "POST", { reference }).then(
      (r) => setNote(r.paid ? "Thank you. Your gift has been received." : "We have not received this gift yet. Refresh this page to check again."),
      (e) => setNote(message(e)),
    );
  }, []);

  async function give(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email")).trim();
    setBusy(true);
    setNote("");
    try {
      const { url } = await api<{ url: string }>("/donations", "POST", { currency, amount: Math.round(Number(amount) * 100), ...(email && { email }) });
      window.location.assign(url);
    } catch (error) {
      setNote(message(error));
      setBusy(false);
    }
  }

  if (site.donationsEnabled !== "true") return <p className="text-sm text-muted">Donations are not open at the moment.</p>;
  return (
    <form onSubmit={give} className="raised space-y-4 rounded-2xl p-6 text-left">
      <p className="text-sm leading-7 text-muted">{site.donationNote}</p>
      <div className="flex gap-2">
        {Object.keys(amounts).map((c) => (
          <button type="button" key={c} aria-pressed={currency === c} onClick={() => { setCurrency(c); setAmount(String(amounts[c][1])); }} className={`btn ${currency === c ? "raised text-primary" : "well"}`}>{c === "NGN" ? "Naira" : "US dollars"}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {amounts[currency].map((a) => <button type="button" key={a} onClick={() => setAmount(String(a))} className={`btn ${amount === String(a) ? "bg-primary text-white" : "well"}`}>{symbol[currency]}{a.toLocaleString("en")}</button>)}
      </div>
      <label className="block text-xs text-muted">Amount ({currency})<input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" min={currency === "NGN" ? 100 : 1} step="0.01" required className="well mt-1 w-full rounded-xl px-4 py-2.5 text-sm" /></label>
      <label className="block text-xs text-muted">Email for a receipt (optional, not kept by us)<input name="email" type="email" className="well mt-1 w-full rounded-xl px-4 py-2.5 text-sm" /></label>
      <button disabled={busy} className="btn w-full bg-primary text-white disabled:opacity-40">Give</button>
      <p role="status" className="text-center text-xs text-primary">{note}</p>
    </form>
  );
}
