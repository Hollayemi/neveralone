"use client";
import { useEffect, useState } from "react";
import { api, message } from "@/lib/api";

export type Price = { currency: string; amount: number };
export const money = ({ currency, amount }: Price) =>
  new Intl.NumberFormat("en", { style: "currency", currency, currencyDisplay: "narrowSymbol" }).format(amount / 100);

export function PayButton({ getId, disabled, label = "Pay" }: { getId: () => Promise<string>; disabled?: boolean; label?: string }) {
  const [prices, setPrices] = useState<Price[]>([]);
  const [currency, setCurrency] = useState("NGN");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => {
    api<Price[]>("/payments/prices").then((p) => { setPrices(p); setCurrency(p[0]?.currency ?? "NGN"); }, (e) => setNote(message(e)));
  }, []);
  const price = prices.find((p) => p.currency === currency);

  async function pay() {
    setBusy(true);
    setNote("");
    try {
      const { url } = await api<{ url: string }>(`/confessions/${await getId()}/pay`, "POST", { currency });
      window.location.assign(url);
    } catch (error) {
      setNote(message(error));
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {prices.length > 1 && (
          <select value={currency} onChange={(e) => setCurrency(e.target.value)} aria-label="Where you are paying from" className="well rounded-full px-4 py-2 text-xs">
            <option value="NGN">Paying from Nigeria</option>
            <option value="USD">Outside Nigeria</option>
          </select>
        )}
        <button onClick={pay} disabled={disabled || busy || !price} className="raised btn disabled:opacity-35">{price ? `${label} ${money(price)}` : label}</button>
      </div>
      <p className="text-xs text-muted">Payments are not refundable.</p>
      <p role="status" className="text-xs text-primary">{note}</p>
    </div>
  );
}
