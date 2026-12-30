"use client";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, message } from "@/lib/api";
import { NamePicker } from "./name-picker";
import { ConsentFields } from "./portal/session";
import { destination } from "@/lib/session";
import { Reveal } from "./motion";

export type Mode = "login" | "register" | "recover";
const titles = { login: ["Welcome back", "Sign in"], register: ["Create your account", "Create account"], recover: ["Recover your account", "Set new password"] };

function Field({ label, name, secret, min, auto }: { label: string; name: string; secret?: boolean; min?: number; auto?: string }) {
  const [shown, setShown] = useState(false);
  return (
    <label className="block text-xs text-muted">{label}
      <span className="well mt-2 flex rounded-xl focus-within:!border-primary/50">
        <input required name={name} autoComplete={auto} minLength={min} type={secret && !shown ? "password" : "text"} autoCapitalize="none" spellCheck={false}
          className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-sm text-text outline-none" />
        {secret && (
          <button type="button" onClick={() => setShown(!shown)} aria-pressed={shown} aria-label={`Show ${label.toLowerCase()}`} className="px-3 hover:text-text">
            {shown ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </span>
    </label>
  );
}

export function AuthForm({ mode }: { mode: Mode }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ signInName: string; code: string }>();
  const [shown, setShown] = useState(false);
  const [title, action] = titles[mode];
  const router = useRouter();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const password = String(data.get("password"));
    const loginName = String(data.get("loginName") ?? "").trim();
    if (mode !== "login" && password !== data.get("confirm")) return setNote("The passwords do not match.");
    setBusy(true);
    try {
      if (mode === "login") {
        const { user } = await api<{ user: { role: string } }>("/auth/login", "POST", { loginName, password });
        router.push(destination(user.role));
      } else if (mode === "register") {
        const res = await api<{ recoveryCode: string }>("/auth/register", "POST", {
          loginName, password, birthDate: data.get("birthDate"), consent: data.get("consent") === "on",
        });
        setDone({ signInName: loginName.toLowerCase(), code: res.recoveryCode });
      } else {
        const res = await api<{ recoveryCode: string; signInName: string }>("/auth/recover", "POST", { password, recoveryCode: data.get("code") });
        setDone({ signInName: res.signInName, code: res.recoveryCode });
      }
    } catch (error) {
      setNote(message(error));
    }
    setBusy(false);
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-5 py-14">
      <Link href="/" className="mb-7 flex items-center gap-2 text-xs text-muted hover:text-text"><ArrowLeft size={14} />Never Alone</Link>
      <Reveal className="w-full max-w-sm rounded-3xl bg-panel p-7 shadow-2xl shadow-black/60">
        <h1 className="mb-7 text-center text-2xl">{done ? "Save these details" : title}</h1>
        {done ? (
          <div className="space-y-5 text-center">
            <p className="text-xs text-muted">Sign in with<span className="mt-1 block text-base text-text">{done.signInName}</span></p>
            <p className={`well break-all rounded-xl p-4 text-sm tracking-wider transition-[filter] duration-700 ${shown ? "" : "select-none blur-sm"}`} aria-hidden={!shown}>
              {shown ? done.code : "XXXX-XXXX-XXXX-XXXX"}
            </p>
            <button type="button" onClick={() => setShown(!shown)} className="raised btn inline-flex items-center gap-2">
              {shown ? <EyeOff size={14} /> : <Eye size={14} />}{shown ? "Hide code" : "Reveal code"}
            </button>
            <p className="text-xs leading-relaxed text-muted">Write down both. This code is shown once and replaces any earlier one.</p>
            <Link href={mode === "register" ? destination() : "/auth/login"} className="raised btn inline-block">I have saved them, continue</Link>
          </div>
        ) : (
          <form onSubmit={submit} onChange={() => setNote("")} className="space-y-4">
            {mode === "register" && <NamePicker />}
            {mode === "login" && <Field label="Sign-in name (older accounts: your Hope ID)" name="loginName" auto="username" />}
            {mode === "recover" && <Field label="Recovery code" name="code" secret />}
            <Field label={mode === "recover" ? "New password" : "Password"} name="password" secret min={mode === "login" ? undefined : 10} auto={mode === "login" ? "current-password" : "new-password"} />
            {mode !== "login" && <Field label="Confirm password (at least 10 characters)" name="confirm" secret auto="new-password" />}
            {mode === "register" && <ConsentFields />}
            <button disabled={busy} className="raised btn !mt-7 w-full disabled:opacity-40">{action}</button>
          </form>
        )}
        <p role="status" className="mt-4 text-center text-xs text-primary">{note}</p>
        <div className="mt-3 flex justify-center gap-5 text-xs text-muted">
          {mode === "login" && <Link href="/auth/recover">Forgot name or password?</Link>}
          <Link href={mode === "login" ? "/auth/register" : "/auth/login"}>{mode === "login" ? "Create an account" : "Sign in instead"}</Link>
        </div>
      </Reveal>
    </main>
  );
}
