import { BookOpen, Home, LifeBuoy, MessageCircle, PenLine, Route, UserRound } from "lucide-react";
import Link from "next/link";
import { Reveal } from "../motion";
import { Confess } from "./confess";
import { Messages } from "./messages";
import { SessionGate } from "./session";
import { Account, Journey, Overview, Resources } from "./views";

export const tabs = [
  ["home", "Home", Home], ["confess", "Confess", PenLine], ["messages", "Messages", MessageCircle],
  ["journey", "My journey", Route], ["resources", "Resources", BookOpen], ["account", "Account", UserRound],
] as const;
export type Tab = (typeof tabs)[number][0];

const views = { home: Overview, confess: Confess, messages: Messages, journey: Journey, resources: Resources, account: Account };

export function Shell({ tab }: { tab: Tab }) {
  const View = views[tab];
  return (
    <div className="min-h-svh pb-24 md:pb-0 md:pl-52">
      <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-white/5 bg-panel p-2 md:inset-y-0 md:right-auto md:w-52 md:flex-col md:justify-start md:gap-1 md:border-r md:border-t-0 md:p-4">
        <Link href="/" className="mb-6 hidden px-3 font-medium md:block">Never Alone</Link>
        {tabs.map(([id, label, Icon]) => (
          <Link key={id} href={`/me/${id}`} aria-current={id === tab ? "page" : undefined} aria-label={label}
            className={`flex items-center gap-3 rounded-full px-3 py-2 text-xs ${id === tab ? "raised" : "text-muted hover:text-text"}`}>
            <Icon size={17} strokeWidth={1.5} /><span className="hidden md:inline">{label}</span>
          </Link>
        ))}
      </nav>
      <main className="mx-auto max-w-4xl px-5 py-7">
        <div className="mb-7 flex items-center justify-between gap-4 text-xs text-muted">
          <span />
          <Link href="/safety" className="flex items-center gap-2"><LifeBuoy size={14} />Help and safety</Link>
        </div>
        <SessionGate><Reveal><View /></Reveal></SessionGate>
      </main>
    </div>
  );
}
