"use client";
import { CalendarClock, HandCoins, HeartHandshake, LayoutDashboard, LogOut, Settings, Users } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, message } from "@/lib/api";
import { useUser } from "../portal/session";
import { AdminCases } from "./cases";
import { AdminConsultants } from "./consultants";
import { Activity, Money, Rota, SiteSettings, Testimonies, type Overview, type Testimony } from "./overview";
import { SafetyReports } from "./safety";

const SECTIONS = [
  ["home", "Overview", LayoutDashboard],
  ["people", "Consultants", Users],
  ["community", "Community", HeartHandshake],
  ["money", "Money", HandCoins],
  ["rota", "Help rota", CalendarClock],
  ["settings", "Settings", Settings],
] as const;
type Section = (typeof SECTIONS)[number][0];

export function AdminDashboard() {
  const { role } = useUser();
  const [section, setSection] = useState<Section>("home");
  const [data, setData] = useState<Overview>();
  const [testimonies, setTestimonies] = useState<Testimony[]>([]);
  const [payments, setPayments] = useState<{ ok: boolean; mode: string; message: string }>();
  const [note, setNote] = useState("");

  const load = useCallback(() => Promise.all([
    api<Overview>("/admin/overview").then(setData),
    api<Testimony[]>("/admin/testimonies").then(setTestimonies),
  ]).then(() => undefined, (e) => setNote(message(e))), []);

  // The section is kept in the address, so a reload or the back button lands in the same place.
  useEffect(() => {
    const read = () => {
      const wanted = window.location.hash.slice(1) as Section;
      setSection(SECTIONS.some(([id]) => id === wanted) ? wanted : "home");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  useEffect(() => { if (role === "ADMIN") load(); }, [role, section, load]);
  useEffect(() => { if (role === "ADMIN") api<{ ok: boolean; mode: string; message: string }>("/admin/payments/check").then(setPayments, () => undefined); }, [role]);

  if (role !== "ADMIN") return <p className="text-sm text-muted">This page is for administrators.</p>;

  const uncovered = data?.coverage.filter((n) => n === 0).length ?? 0;
  const badges: Partial<Record<Section, number>> = {
    people: data?.waiting,
    community: (data?.openReports ?? 0) + testimonies.length,
    settings: payments && !payments.ok ? 1 : 0,
  };
  const attention: [boolean, Section, string][] = [
    [!!data?.openReports, "community", `${data?.openReports} safety report${data?.openReports === 1 ? "" : "s"} to review`],
    [!!data?.waiting, "people", `${data?.waiting} case${data?.waiting === 1 ? "" : "s"} waiting for a consultant`],
    [!!payments && !payments.ok, "settings", `Payments are not working: ${payments?.message}`],
    [!!testimonies.length, "community", `${testimonies.length} testimon${testimonies.length === 1 ? "y" : "ies"} to review`],
    [uncovered > 0, "rota", `${uncovered} of 168 hours have nobody on call`],
  ];

  return (
    <div className="gap-8 md:flex">
      <aside className="md:w-44 md:shrink-0">
        <div className="mb-4 flex items-center justify-between md:block">
          <h1 className="text-xl">Admin</h1>
          <button onClick={() => api("/auth/logout", "POST").finally(() => window.location.assign("/auth/login"))} className="flex items-center gap-2 text-xs text-muted md:hidden"><LogOut size={14} />Sign out</button>
        </div>
        <nav aria-label="Admin sections" className="flex gap-2 overflow-x-auto p-1 md:sticky md:top-6 md:flex-col">
          {SECTIONS.map(([id, label, Icon]) => (
            <a key={id} href={`#${id}`} aria-current={section === id ? "page" : undefined}
              className={`btn flex shrink-0 items-center gap-2 ${section === id ? "raised text-primary" : "text-muted"}`}>
              <Icon size={15} />{label}
              {!!badges[id] && <span className="ml-auto rounded-full bg-rose-800 px-1.5 text-[10px] leading-4 text-white">{badges[id]}</span>}
            </a>
          ))}
          <button onClick={() => api("/auth/logout", "POST").finally(() => window.location.assign("/auth/login"))} className="btn hidden items-center gap-2 text-muted md:flex"><LogOut size={15} />Sign out</button>
        </nav>
      </aside>

      <div className="mt-6 min-w-0 flex-1 space-y-8 md:mt-0">
        <p role="status" className="text-xs text-primary">{note}</p>
        {section === "home" && data && (<>
          <section className="grid grid-cols-3 gap-3 text-center">
            {([[data.waiting, "cases waiting", "people"], [data.openReports, "open reports", "community"], [data.onCallNow, "on call now", "rota"]] as const).map(([n, label, to]) => (
              <a key={label} href={`#${to}`} className="raised rounded-2xl p-4"><p className="text-2xl">{n}</p><p className="text-xs text-muted">{label}</p></a>
            ))}
          </section>
          <section className="space-y-2">
            <h2 className="text-lg">Needs your attention</h2>
            {attention.filter(([show]) => show).map(([, to, text]) => <a key={text} href={`#${to}`} className="well block rounded-xl p-4 text-sm">{text}</a>)}
            {!attention.some(([show]) => show) && <p className="text-sm text-muted">Nothing is waiting on you.</p>}
          </section>
        </>)}
        {section === "people" && (<>
          <AdminCases />
          <AdminConsultants />
          {data && <Activity data={data} />}
        </>)}
        {section === "community" && (<>
          <Testimonies items={testimonies} onChange={load} />
          <SafetyReports />
          <Link href="/me/groups" className="raised btn inline-block">Open prayer groups</Link>
        </>)}
        {section === "money" && <Money />}
        {section === "rota" && data && <Rota data={data} />}
        {section === "settings" && data && <SiteSettings safeguarding={data.safeguarding} onChange={load} payments={payments} onCheck={setPayments} />}
      </div>
    </div>
  );
}
