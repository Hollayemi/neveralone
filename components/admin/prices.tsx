"use client";
import { useEffect, useState } from "react";
import { api, message } from "@/lib/api";
import { money, type Price } from "../portal/pay";
import { useUser } from "../portal/session";

export function AdminPrices() {
  const { role } = useUser();
  const [prices, setPrices] = useState<Price[]>([]);
  const [note, setNote] = useState("");
  useEffect(() => { api<Price[]>("/payments/prices").then(setPrices, (e) => setNote(message(e))); }, []);
  if (role !== "ADMIN") return null;

  async function save(currency: string, value: string) {
    const amount = Math.round(Number(value) * 100);
    try {
      await api("/admin/prices", "PUT", { currency, amount });
      setPrices((all) => all.map((p) => (p.currency === currency ? { currency, amount } : p)));
      setNote(`${currency} fee is now ${money({ currency, amount })}.`);
    } catch (error) {
      setNote(message(error));
    }
  }

  return (
    <section className="mt-10 space-y-3">
      <h2 className="text-xl">Commitment fee</h2>
      {prices.map((p) => (
        <form key={p.currency} onSubmit={(e) => { e.preventDefault(); save(p.currency, String(new FormData(e.currentTarget).get("value"))); }} className="raised flex items-center gap-3 rounded-2xl p-4 text-sm">
          <label className="flex flex-1 items-center gap-3">{p.currency === "NGN" ? "Nigeria (NGN)" : "Outside Nigeria (USD)"}
            <input name="value" type="number" min={1} step="0.01" required defaultValue={p.amount / 100} className="well w-32 rounded-xl px-3 py-2" />
          </label>
          <button className="well btn">Save</button>
        </form>
      ))}
      <p role="status" className="text-xs text-primary">{note}</p>
    </section>
  );
}
