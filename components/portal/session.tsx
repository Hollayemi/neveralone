"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type FormEvent } from "react";
import { api, message } from "@/lib/api";

type User = { publicId: string; role: "USER" | "CONSULTANT" | "ADMIN"; safeguarding: boolean; needsConsent?: boolean };
const Context = createContext<User>({ publicId: "", role: "USER", safeguarding: false });
export const useUser = () => useContext(Context);

export function ConsentFields() {
  return (
    <>
      <label className="block text-xs text-muted">Date of birth
        <input name="birthDate" type="date" required className="well mt-2 w-full rounded-xl px-4 py-2.5 text-sm text-text" />
        <span className="mt-1 block">You must be 18 or older. We check your age and do not keep the date.</span>
      </label>
      <label className="flex items-start gap-3 text-xs leading-relaxed text-muted">
        <input name="consent" type="checkbox" required className="mt-1" />
        <span>I agree to the <Link href="/terms" target="_blank" className="underline">terms</Link> and <Link href="/privacy" target="_blank" className="underline">privacy policy</Link>, and consent to Never Alone processing what I share about my faith, health and sex life to support me.</span>
      </label>
    </>
  );
}

export function SessionGate({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>();
  const [note, setNote] = useState("");
  const router = useRouter();
  const load = useCallback(() => api<User>("/auth/me").then(setUser, () => router.replace("/auth/login")), [router]);
  useEffect(() => { load(); }, [load]);

  async function confirm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    try {
      await api("/account/confirm", "POST", { birthDate: data.get("birthDate"), consent: data.get("consent") === "on" });
      await load();
    } catch (error) {
      setNote(message(error));
    }
  }

  if (!user) return <p className="text-sm text-muted">Loading</p>;
  if (user.needsConsent) {
    return (
      <form onSubmit={confirm} className="mx-auto max-w-sm space-y-4 rounded-3xl bg-panel p-6 text-left">
        <h1 className="text-xl">Before you continue</h1>
        <ConsentFields />
        <button className="raised btn w-full">Continue</button>
        <p role="status" className="text-xs text-primary">{note}</p>
      </form>
    );
  }
  return <Context value={user}>{children}</Context>;
}
