"use client";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useLive } from "@/lib/live";

type Item = { id: string; title: string; url: string; readAt: string | null; createdAt: string };

// The inbox inside the app. It works even when push is switched off.
export function NotificationBell() {
  const [items, setItems] = useState<Item[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const load = useCallback(() => api<{ items: Item[]; unread: number }>("/notifications").then((r) => {
    setItems(r.items);
    setUnread(r.unread);
    // The number on the installed app's icon, where the device supports it.
    const nav = navigator as Navigator & { setAppBadge?: (n: number) => Promise<void>; clearAppBadge?: () => Promise<void> };
    (r.unread ? nav.setAppBadge?.(r.unread) : nav.clearAppBadge?.())?.catch(() => undefined);
  }, () => undefined), []);
  useEffect(() => { load(); }, [load]);
  useLive({ notification: load });

  function toggle() {
    setOpen(!open);
    if (!open && unread) api("/notifications/read", "POST").then(load, () => undefined);
  }

  return (
    <span className="relative">
      <button onClick={toggle} aria-expanded={open} aria-label={unread ? `${unread} new notifications` : "Notifications"} className="flex items-center gap-1">
        <Bell size={15} />{unread > 0 && <span className="text-primary">{unread}</span>}
      </button>
      {open && (
        <span className="raised absolute right-0 top-7 z-30 block max-h-80 w-64 overflow-y-auto rounded-2xl p-2">
          {items.length === 0 && <span className="block p-3">Nothing yet.</span>}
          {items.map((n) => (
            <Link key={n.id} href={n.url} onClick={() => setOpen(false)} className="block rounded-xl p-3 text-text hover:bg-white/5">
              {n.title}<span className="block text-[10px] text-muted">{new Date(n.createdAt).toLocaleString()}</span>
            </Link>
          ))}
        </span>
      )}
    </span>
  );
}
