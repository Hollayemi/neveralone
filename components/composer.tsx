"use client";
import { ArrowUp, LifeBuoy, ChevronDown, MessageCircle, PenLine, Route } from "lucide-react";
import Link from "next/link";
import { draft } from "@/lib/api";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { destination, useSession } from "@/lib/session";

const nodes = [
  [PenLine, "Speak privately", "left-0 top-4", "/privacy"],
  [MessageCircle, "Talk to a consultant", "left-0 bottom-4", "/how-it-works"],
  [Route, "Follow your plan", "right-0 top-4", "/how-it-works"],
  [LifeBuoy, "Need urgent help?", "right-0 bottom-4", "/safety"],
] as const;

export function Composer() {
  const router = useRouter();
  const user = useSession();

  // Held in memory only. Nothing is sent until the confession form is submitted.
  function keep(form: HTMLFormElement) {
    const data = new FormData(form);
    draft.text = String(data.get("text") ?? "");
    draft.area = String(data.get("area") ?? "");
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    keep(e.currentTarget);
    e.currentTarget.reset();
    router.push(user ? destination(user.role) : "/auth/register");
  }
  return (
    <div className="relative mx-auto w-full max-w-6xl px-5">
      <svg className="absolute inset-0 hidden h-full w-full stroke-white/10 xl:block" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden>
        {["M-20 45L5 13H22", "M-20 55L5 77H22", "M120 45L95 13H78", "M120 55L95 77H78"].map((d) => (
          <path key={d} d={d} strokeWidth="2" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      {nodes.map(([Icon, label, pos, href]) => (
        <Link href={href} key={label} className={`absolute hidden w-44 flex-col items-center gap-2 text-xs text-muted xl:flex ${pos}`}>
          <span className="raised grid size-11 place-items-center rounded-full text-text"><Icon size={17} strokeWidth={1.5} /></span>
          {label}
        </Link>
      ))}
      <form onSubmit={submit} onChange={(e) => keep(e.currentTarget)}
        className="relative mx-auto max-w-2xl rounded-3xl bg-panel p-3 shadow-2xl shadow-black/60">
        <textarea name="text" maxLength={5000}  aria-label="What is on your heart?" placeholder="What is on your heart?"
          className="raised w-full resize-none h-[clamp(8rem,24svh,15rem)] rounded-2xl p-5 text-base !shadow-none outline-none placeholder:text-muted focus:border-primary/40" />
        <div className="mt-3 flex items-center justify-between gap-3 px-1 pb-1">
          <label className="raised btn relative flex items-center">
            <select name="area" aria-label="Area of struggle" className="appearance-none bg-transparent pr-6 outline-none [&>option]:bg-panel">
              <option value="">Choose an area</option>
              {[["spiritual", "Spiritual"], ["emotional", "Emotional"], ["relationships", "Relationships"], ["addictions", "Habits and addictions"], ["sexual", "Sexual"], ["personal", "Personal"], ["other", "Other"]].map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <ChevronDown size={14} className="pointer-events-none absolute right-4" />
          </label>
          <button className="raised grid size-10 place-items-center rounded-full" aria-label="Continue"><ArrowUp size={17} /></button>
        </div>
      </form>
    </div>
  );
}
