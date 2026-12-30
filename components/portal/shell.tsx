"use client";
import { HandHeart, HeartHandshake, LifeBuoy, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Reveal } from "../motion";
import { Community } from "./community";
import { Confess } from "./confess";
import { Groups } from "./groups";
import { HelpNow } from "./help";
import { Journey } from "./journey";
import { Messages } from "./messages";
import { NotificationBell } from "./notifications";
import { SessionGate } from "./session";
import { tabs, type Tab } from "./tabs";
import { Account, Overview, Resources } from "./views";

const views = { home: Overview, confess: Confess, messages: Messages, journey: Journey, groups: Groups, community: Community, help: HelpNow, resources: Resources, account: Account };
// A phone has room for these. The rest sit under "More".
const PRIMARY = 4;

export function Shell({ tab }: { tab: Tab }) {
  const View = views[tab];
  const [more, setMore] = useState(false);
  const link = ([id, label, Icon]: (typeof tabs)[number], extra = "") => (
    <Link key={id} href={`/me/${id}`} onClick={() => setMore(false)} aria-current={id === tab ? "page" : undefined} aria-label={label}
      className={`flex items-center gap-3 rounded-full px-3 py-2 text-xs ${id === tab ? "raised" : "text-muted hover:text-text"} ${extra}`}>
      <Icon size={17} strokeWidth={1.5} /><span className="hidden md:inline">{label}</span>
    </Link>
  );
  return (
    <div className="min-h-svh pb-24 md:pb-0 md:pl-52">
      {more && (
        <div className="raised fixed inset-x-3 bottom-20 z-30 grid grid-cols-2 gap-2 rounded-2xl p-3 md:hidden">
          {tabs.slice(PRIMARY).map(([id, label, Icon]) => (
            <Link key={id} href={`/me/${id}`} onClick={() => setMore(false)} className="well flex items-center gap-2 rounded-xl px-3 py-3 text-xs"><Icon size={15} />{label}</Link>
          ))}
        </div>
      )}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-white/5 bg-panel p-2 pb-[max(.5rem,env(safe-area-inset-bottom))] md:inset-y-0 md:right-auto md:w-52 md:flex-col md:justify-start md:gap-1 md:overflow-y-auto md:border-r md:border-t-0 md:p-4">
        <Link href="/" className="mb-6 hidden px-3 font-medium md:block">Never Alone</Link>
        {tabs.map((t, i) => link(t, i >= PRIMARY ? "!hidden md:!flex" : ""))}
        <button onClick={() => setMore(!more)} aria-expanded={more} aria-label="More" className="px-3 py-2 text-muted md:hidden">{more ? <X size={17} /> : <Menu size={17} />}</button>
        <Link href="/donate" className="mt-4 hidden items-center gap-3 px-3 py-2 text-xs text-muted hover:text-text md:flex"><HandHeart size={17} strokeWidth={1.5} />Donate</Link>
      </nav>
      <main className="mx-auto max-w-4xl px-5 py-7">
        <SessionGate>
          <div className="mb-7 flex items-center justify-between gap-3 text-xs text-muted">
            <Link href="/me/help" className="btn flex items-center gap-2 bg-primary text-white"><HeartHandshake size={14} />I need someone now</Link>
            <span className="flex items-center gap-4">
              <NotificationBell />
              <Link href="/safety" aria-label="Help and safety" className="flex items-center gap-2"><LifeBuoy size={14} /><span className="hidden sm:inline">Safety</span></Link>
            </span>
          </div>
          <Reveal><View /></Reveal>
        </SessionGate>
      </main>
    </div>
  );
}
