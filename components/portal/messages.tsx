"use client";
import { ArrowLeft, ArrowUp, Flag } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, message } from "@/lib/api";
import { useLive } from "@/lib/live";
import { useUser } from "./session";

type Conversation = { id: string; status: string; consultant: { displayName: string }; confession: { coveredUntil: string | null; user: { publicId: string } }; _count: { messages: number } };
type Message = { id: string; mine: boolean; body: string; deliveredAt: string | null; readAt: string | null };

export function Messages() {
  const { publicId } = useUser();
  const [list, setList] = useState<Conversation[]>([]);
  const [open, setOpen] = useState("");
  const [chat, setChat] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [report, setReport] = useState<string>();
  const openRef = useRef("");
  const clientId = useRef("");
  const [now] = useState(() => Date.now());
  const current = list.find((c) => c.id === open);
  const name = (c: Conversation) => (c.confession.user.publicId === publicId ? c.consultant.displayName : c.confession.user.publicId);

  const loadList = useCallback(() => api<Conversation[]>("/conversations").then(setList, (e) => setNote(message(e))), []);
  const loadChat = useCallback(async (id: string) => {
    const rows = await api<Message[]>(`/conversations/${id}/messages`);
    if (openRef.current !== id) return;
    setChat(rows);
    await api(`/conversations/${id}/read`, "POST");
    await loadList();
  }, [loadList]);

  const socket = useLive({
    connect: () => { if (openRef.current) loadChat(openRef.current); else loadList(); },
    "message:new": (m: Message & { conversationId: string }) => {
      if (!m.mine) socket.current?.emit("message:delivered", { conversationId: m.conversationId });
      if (m.conversationId !== openRef.current) return void loadList();
      setChat((old) => [...old.filter((x) => x.id !== m.id), m]);
      if (!m.mine) socket.current?.emit("conversation:read", { conversationId: m.conversationId });
    },
    "message:delivered": (e) => receipt(e),
    "conversation:read": (e) => receipt(e),
    "conversation:closed": () => loadList(),
  });
  function receipt({ conversationId }: { conversationId: string }) {
    if (conversationId === openRef.current) api<Message[]>(`/conversations/${conversationId}/messages`).then(setChat);
  }

  useEffect(() => {
    // Set when arriving from a case.
    const wanted = new URLSearchParams(window.location.search).get("c");
    if (wanted) {
      openRef.current = wanted;
      setOpen(wanted);
      loadChat(wanted).catch((e) => setNote(message(e)));
    }
    loadList();
  }, [loadList, loadChat]);

  function choose(id: string) {
    openRef.current = id;
    setOpen(id);
    setChat([]); setText(""); setNote(""); setReport(undefined);
    if (id) loadChat(id).catch((e) => setNote(message(e)));
  }

  async function send() {
    if (!text.trim() || !socket.current) return;
    // Reused on retry, so the message is not saved twice.
    clientId.current ||= crypto.randomUUID();
    try {
      const reply = await socket.current.timeout(5000).emitWithAck("message:send", { conversationId: open, body: text.trim(), clientId: clientId.current });
      if (!reply.ok) return setNote(reply.error);
      clientId.current = "";
      setText(""); setNote("");
    } catch {
      setNote("Not sent. Check your connection and try again.");
    }
  }

  async function sendReport() {
    try {
      await api(`/conversations/${open}/report`, "POST", { reason: report });
      setReport(undefined);
      setNote("Report sent for review. If you are in danger, contact local emergency services now.");
    } catch (error) {
      setNote(message(error));
    }
  }

  const mineToClose = current && current.confession.user.publicId === publicId;
  const ends = current?.confession.coveredUntil ? new Date(current.confession.coveredUntil) : null;
  const ended = !!ends && ends.getTime() < now;

  async function closeConversation() {
    if (!window.confirm("Close this case? You can read the messages, but no one can write here again, and any time left is not refunded.")) return;
    try {
      await api(`/conversations/${open}/close`, "POST");
      await loadList();
    } catch (error) {
      setNote(message(error));
    }
  }

  return (
    <section className="grid h-[calc(100svh-11rem)] gap-4 md:grid-cols-[14rem_1fr]">
      <ul className={`space-y-2 overflow-y-auto ${open ? "hidden md:block" : ""}`}>
        {list.length === 0 && <li className="text-xs text-muted">No conversations yet. One opens when a consultant accepts a case.</li>}
        {list.map((c) => (
          <li key={c.id}>
            <button onClick={() => choose(c.id)} className={`w-full rounded-2xl p-4 text-left ${c.id === open ? "raised" : "well"}`}>
              <span className="flex justify-between text-sm">{name(c)}{c._count.messages > 0 && <span className="text-xs text-primary">{c._count.messages} new</span>}</span>
              {c.status !== "ACTIVE" && <span className="text-xs text-muted">Closed</span>}
            </button>
          </li>
        ))}
      </ul>
      {current && (
        <div className="flex min-h-0 flex-col rounded-3xl bg-panel p-3">
          <header className="flex items-center gap-3 px-2 pb-3 text-sm">
            <button onClick={() => choose("")} className="md:hidden" aria-label="Back to conversations"><ArrowLeft size={16} /></button>
            <h1 className="flex-1 text-sm">{name(current)}</h1>
            {mineToClose && current.status === "ACTIVE" && <button onClick={closeConversation} className="text-xs text-muted">Close case</button>}
            <button onClick={() => setReport(report === undefined ? "" : undefined)} aria-label="Report"><Flag size={15} /></button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto p-2">
            {chat.map((m) => (
              <div key={m.id} className={`w-fit max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${m.mine ? "ml-auto bg-primary/15" : "well"}`}>
                <p className="whitespace-pre-wrap break-words">{m.body}</p>
                {m.mine && <span className="mt-1 block text-right text-[10px] text-muted">{m.readAt ? "Read" : m.deliveredAt ? "Delivered" : "Sent"}</span>}
              </div>
            ))}
          </div>
          {report !== undefined && (
            <div className="flex gap-2 pb-2">
              <input value={report} onChange={(e) => setReport(e.target.value)} placeholder="What happened?" aria-label="Report reason" className="well min-w-0 flex-1 rounded-full px-4 text-sm" />
              <button onClick={sendReport} className="raised btn">Report</button>
            </div>
          )}
          <p role="status" className="px-2 text-xs text-muted">{note}</p>
          {current.status === "ACTIVE" && ended && (
            <p className="well mt-2 rounded-2xl p-4 text-xs leading-6 text-muted">The paid period has ended. You can still read everything, and <Link href="/me/help" className="underline">urgent help</Link> stays free. {mineToClose && <Link href="/me/home" className="underline">Renew to keep writing.</Link>}</p>
          )}
          {current.status === "ACTIVE" && !ended && (
            <form onSubmit={(e) => { e.preventDefault(); send(); }} className="well mt-2 flex items-center gap-2 rounded-full p-1.5 pl-4">
              <input value={text} maxLength={2000} onChange={(e) => { setText(e.target.value); clientId.current = ""; }} aria-label="Message" placeholder="Write a message" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
              <button aria-label="Send" className="raised grid size-9 place-items-center rounded-full"><ArrowUp size={16} /></button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
