/* eslint-disable react-hooks/set-state-in-effect */
"use client";
import { Download } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

type InstallEvent = Event & { prompt: () => Promise<void> };

// The browser offers installation once, early, so it is kept here until a button asks for it.
let offer: InstallEvent | null = null;
const listeners = new Set<() => void>();
const set = (value: InstallEvent | null) => { offer = value; listeners.forEach((l) => l()); };
const subscribe = (listener: () => void) => { listeners.add(listener); return () => void listeners.delete(listener); };

export function ServiceWorker() {
  useEffect(() => {
    const keep = (e: Event) => { e.preventDefault(); set(e as InstallEvent); };
    const done = () => set(null);
    window.addEventListener("beforeinstallprompt", keep);
    window.addEventListener("appinstalled", done);
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => undefined);
    return () => {
      window.removeEventListener("beforeinstallprompt", keep);
      window.removeEventListener("appinstalled", done);
    };
  }, []);
  return null;
}

export function InstallApp({ className = "raised rounded-2xl p-5" }: { className?: string }) {
  const prompt = useSyncExternalStore(subscribe, () => offer, () => null);
  const [ios, setIos] = useState(false);
  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches;
    setIos(!standalone && /iPad|iPhone|iPod/.test(navigator.userAgent));
  }, []);
  if (!prompt && !ios) return null;
  return (
    <div className={`${className} space-y-2 text-sm`}>
      {prompt ? <button onClick={async () => { await prompt.prompt(); set(null); }} className="raised btn inline-flex items-center gap-2"><Download size={14} />Install the app</button>
        : <p className="text-xs leading-6 text-muted">To install: open the Share menu in Safari and choose “Add to Home Screen”.</p>}
    </div>
  );
}
