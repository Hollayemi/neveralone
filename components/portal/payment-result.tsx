"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, message } from "@/lib/api";

export function PaymentResult() {
  const [note, setNote] = useState("Checking your payment");
  const check = useCallback(() => {
    const reference = new URLSearchParams(window.location.search).get("reference");
    api<{ paid: boolean; refunding: boolean }>("/payments/verify", "POST", { reference }).then(
      (r) => setNote(!r.paid ? "We have not received this payment yet."
        : r.refunding ? "This case was already closed or paid for, so your money is being returned."
        : "Payment received. If you do not have a consultant yet, we are matching you now."),
      (e) => setNote(message(e)),
    );
  }, []);
  useEffect(check, [check]);
  return (
    <div className="space-y-5">
      <p role="status" className="text-sm leading-7">{note}</p>
      <div className="flex justify-center gap-3">
        <button onClick={check} className="well btn">Check again</button>
        <Link href="/me/home" className="raised btn">Go to Home</Link>
      </div>
    </div>
  );
}
