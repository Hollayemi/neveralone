"use client";
import { Flag, MessageCircle, PartyPopper, Send, Trash2 } from "lucide-react";
import { motion, MotionConfig } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, message } from "@/lib/api";
import { useLive } from "@/lib/live";
import { confetti, confettiFrom } from "../confetti";

type Celebration = { id: string; days: number; alias: string; mine: boolean; cheered: boolean; cheers: number; comments: number };
type Comment = { id: string; alias: string; body: string; mine: boolean; removable: boolean };

const QUICK = ["Congratulations! 🎉", "So proud of you 👏", "Praying with you 🙏", "Keep going 💪"];

export function Celebrations({ limit }: { limit?: number }) {
  const [items, setItems] = useState<Celebration[]>([]);
  const [open, setOpen] = useState("");
  // Bumped when something changes, so an open comment list loads again.
  const [version, setVersion] = useState(0);
  const load = useCallback(() => api<Celebration[]>("/celebrations").then(setItems, () => undefined), []);
  useEffect(() => { load(); }, [load]);
  useLive({
    celebration: () => { load(); confetti(undefined, 60); },
    "celebration:changed": () => { load(); setVersion((v) => v + 1); },
  });

  // The person being celebrated gets their own burst, once, the first time they see it.
  const own = items.find((c) => c.mine)?.id;
  useEffect(() => {
    if (!own) return;
    try {
      if (localStorage.getItem("celebrated") === own) return;
      localStorage.setItem("celebrated", own);
    } catch {
      return;
    }
    confetti();
  }, [own]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-3">
        {items.length === 0 && <p className="text-sm text-muted">No celebrations yet. Yours could be the first.</p>}
        {items.slice(0, limit).map((c) => (
          <motion.article key={c.id} initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", bounce: 0.45 }} className={`raised space-y-3 rounded-2xl p-4 text-sm ${c.mine ? "!border-primary/60" : ""}`}>
            <div className="flex items-center gap-3">
              <button onClick={(e) => confettiFrom(e.currentTarget, 40)} aria-label="Throw confetti"
                className="grid size-12 shrink-0 place-items-center rounded-full bg-primary/20 leading-none">
                <span className="text-center"><span className="block text-base font-medium">{c.days}</span><span className="text-[10px] text-muted">days</span></span>
              </button>
              <p className="min-w-0 flex-1">{c.mine ? "You" : c.alias} reached {c.days} days<span className="block text-xs text-muted">{c.cheers === 1 ? "1 person is celebrating" : `${c.cheers} people are celebrating`}</span></p>
            </div>
            <div className="flex flex-wrap gap-2">
              {!c.mine && (
                <motion.button whileTap={{ scale: 0.85 }} aria-pressed={c.cheered}
                  onClick={(e) => { confettiFrom(e.currentTarget); if (!c.cheered) api(`/celebrations/${c.id}/cheer`, "POST").then(load, () => undefined); }}
                  className={`btn flex items-center gap-2 ${c.cheered ? "text-primary" : "bg-primary text-white"}`}>
                  <PartyPopper size={14} />{c.cheered ? "Celebrated" : "Celebrate"}
                </motion.button>
              )}
              <button onClick={() => setOpen(open === c.id ? "" : c.id)} aria-expanded={open === c.id} className="well btn flex items-center gap-2">
                <MessageCircle size={14} />{c.comments === 1 ? "1 comment" : `${c.comments} comments`}
              </button>
            </div>
            {open === c.id && <Comments celebration={c} version={version} onChange={load} />}
          </motion.article>
        ))}
      </div>
    </MotionConfig>
  );
}

function Comments({ celebration, version, onChange }: { celebration: Celebration; version: number; onChange: () => void }) {
  const [rows, setRows] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const sending = useRef(false);
  const path = `/celebrations/${celebration.id}/comments`;
  const load = useCallback(() => api<Comment[]>(path).then(setRows, (e) => setNote(message(e))), [path]);
  useEffect(() => { load(); }, [load, version]);

  const run = async (action: () => Promise<unknown>) => {
    setNote("");
    try {
      await action();
      await load();
      onChange();
      return true;
    } catch (error) {
      setNote(message(error));
      return false;
    }
  };

  async function send(body: string, from: Element) {
    if (!body.trim() || sending.current) return;
    sending.current = true;
    if (await run(() => api(path, "POST", { body: body.trim() }))) {
      // Only the draft that was sent is cleared, so a one-tap message leaves your typing alone.
      setText((draft) => (draft.trim() === body.trim() ? "" : draft));
      confettiFrom(from, 30);
    }
    sending.current = false;
  }

  return (
    <div className="space-y-2">
      <ul className="max-h-60 space-y-2 overflow-y-auto">
        {rows.map((m) => (
          <li key={m.id} className="well flex items-start gap-2 rounded-xl p-3">
            <p className="min-w-0 flex-1 break-words"><span className="block text-xs text-primary">{m.mine ? "You" : m.alias}</span>{m.body}</p>
            {!m.mine && <button aria-label="Report comment" onClick={() => { const reason = window.prompt("What is wrong with this comment?"); if (reason) run(() => api(`${path}/${m.id}/report`, "POST", { reason })).then((ok) => ok && setNote("Report sent for review.")); }} className="text-muted"><Flag size={13} /></button>}
            {m.removable && <button aria-label="Remove comment" onClick={() => run(() => api(`${path}/${m.id}`, "DELETE"))} className="text-muted"><Trash2 size={13} /></button>}
          </li>
        ))}
      </ul>
      {!celebration.mine && (
        <div className="flex flex-wrap gap-2">
          {QUICK.map((q) => <button key={q} onClick={(e) => send(q, e.currentTarget)} className="well btn">{q}</button>)}
        </div>
      )}
      <form onSubmit={(e) => { e.preventDefault(); send(text, e.currentTarget); }} className="well flex items-center gap-2 rounded-full p-1.5 pl-4">
        <input value={text} maxLength={300} onChange={(e) => setText(e.target.value)} aria-label="Comment"
          placeholder={celebration.mine ? "Say thank you" : "Write your congratulations"} className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        <button aria-label="Post comment" className="raised grid size-9 place-items-center rounded-full"><Send size={14} /></button>
      </form>
      <p role="status" className="text-xs text-primary">{note}</p>
    </div>
  );
}
