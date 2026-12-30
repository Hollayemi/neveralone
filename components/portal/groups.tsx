"use client";
import { ArrowLeft, ArrowUp, Flag, Pin, Trash2, UserMinus } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { api, message, upload } from "@/lib/api";
import { useLive } from "@/lib/live";
import { useUser } from "./session";
import { Recorder, VoiceNote } from "./voice";

type Group = { id: string; name: string; description: string; kind: string; members: number; joined: boolean; unread: number };
type Post = { id: string; name: string; consultant: boolean; mine: boolean; body: string | null; voiceSeconds: number | null; removed: boolean; createdAt: string };
type Room = { id: string; name: string; description: string; pinned: string | null; moderator: boolean; messages: Post[] };
const kinds: Record<string, string> = { PRAYER: "Prayer", DEVOTION: "Devotion", DISCUSSION: "Discussion" };
const input = "well w-full rounded-xl px-4 py-2.5 text-sm";

export function Groups() {
  const { role } = useUser();
  const [groups, setGroups] = useState<Group[]>([]);
  const [search, setSearch] = useState("");
  const [room, setRoom] = useState<Room>();
  const [text, setText] = useState("");
  const [adding, setAdding] = useState(false);
  const [note, setNote] = useState("");
  const openId = useRef("");
  const end = useRef<HTMLDivElement>(null);

  const load = useCallback((q = "") => api<Group[]>(`/groups${q ? `?q=${encodeURIComponent(q)}` : ""}`).then(setGroups, (e) => setNote(message(e))), []);
  const enter = useCallback(async (id: string) => {
    openId.current = id;
    try {
      const found = await api<Room>(`/groups/${id}`);
      if (openId.current === id) setRoom(found);
    } catch (error) {
      setNote(message(error));
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [room?.messages.length]);

  const add = (post: Post) => setRoom((r) => r && { ...r, messages: [...r.messages.filter((m) => m.id !== post.id), post] });
  useLive({
    "group:message": (m: Post & { groupId: string }) => (m.groupId === openId.current ? add(m) : void load(search)),
    "group:removed": (m: { groupId: string }) => m.groupId === openId.current && enter(m.groupId),
  });

  const run = (action: () => Promise<unknown>) => { setNote(""); return action().catch((e) => setNote(message(e))); };
  const leaveRoom = () => { openId.current = ""; setRoom(undefined); setNote(""); load(search); };
  const send = () => room && text.trim() && run(async () => { add(await api<Post>(`/groups/${room.id}/messages`, "POST", { body: text.trim() })); setText(""); });
  const voice = async (audio: Blob, seconds: number) => { if (room) add(await upload(`/groups/${room.id}/voice?seconds=${seconds}`, audio)); };

  function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    run(async () => {
      await api("/groups", "POST", { name: data.get("name"), description: data.get("description"), kind: data.get("kind") });
      setAdding(false);
      await load();
    });
  }

  if (room) {
    const act = (path: string, method = "POST", body?: unknown) => run(async () => { await api(`/groups/${room.id}${path}`, method, body); await enter(room.id); });
    return (
      <section className="flex h-[calc(100svh-13rem)] min-h-96 flex-col rounded-3xl bg-panel p-3">
        <header className="flex items-center gap-3 px-2 pb-2 text-sm">
          <button onClick={leaveRoom} aria-label="Back to groups"><ArrowLeft size={16} /></button>
          <h1 className="flex-1 text-sm">{room.name}<span className="block text-xs text-muted">{room.description}</span></h1>
          {room.moderator && <button aria-label="Pin today's topic" onClick={() => { const pinned = window.prompt("Pinned devotion or topic", room.pinned ?? ""); if (pinned !== null) act("", "PATCH", { pinned }); }}><Pin size={15} /></button>}
          <button onClick={() => run(async () => { await api(`/groups/${room.id}/leave`, "POST"); leaveRoom(); })} className="well btn">Leave</button>
        </header>
        {room.pinned && <p className="well mb-2 whitespace-pre-wrap rounded-xl p-3 text-xs leading-6"><Pin size={12} className="mr-2 inline text-primary" />{room.pinned}</p>}
        <div className="flex-1 space-y-3 overflow-y-auto p-2">
          {room.messages.map((m) => (
            <div key={m.id} className={`w-fit max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${m.mine ? "ml-auto bg-primary/15" : "well"}`}>
              {!m.mine && <p className="text-[11px] text-primary">{m.name}{m.consultant && " · Consultant"}</p>}
              {m.removed ? <p className="text-xs italic text-muted">Removed</p>
                : m.voiceSeconds ? <VoiceNote path={`/groups/${room.id}/messages/${m.id}/audio`} seconds={m.voiceSeconds} />
                : <p className="whitespace-pre-wrap break-words">{m.body}</p>}
              {!m.removed && (
                <span className="mt-1 flex justify-end gap-3 text-muted">
                  {!m.mine && <button aria-label="Report" onClick={() => { const reason = window.prompt("What is wrong with this message?"); if (reason) run(async () => { await api(`/groups/${room.id}/messages/${m.id}/report`, "POST", { reason }); setNote("Report sent for review."); }); }}><Flag size={11} /></button>}
                  {(m.mine || room.moderator) && <button aria-label="Delete" onClick={() => act(`/messages/${m.id}`, "DELETE")}><Trash2 size={11} /></button>}
                  {!m.mine && room.moderator && <button aria-label="Remove this person from the group" onClick={() => window.confirm(`Remove ${m.name} from the group?`) && act(`/messages/${m.id}/remove-member`)}><UserMinus size={11} /></button>}
                </span>
              )}
            </div>
          ))}
          <div ref={end} />
        </div>
        <p role="status" className="px-2 text-xs text-primary">{note}</p>
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="well mt-2 flex items-center gap-2 rounded-full p-1.5 pl-4">
          <input value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} aria-label="Message" placeholder="Pray, share or discuss" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
          <Recorder onSend={voice} onError={setNote} />
          <button aria-label="Send" className="raised grid size-9 place-items-center rounded-full"><ArrowUp size={16} /></button>
        </form>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <h1 className="text-2xl">Prayer and devotion groups</h1>
      <p className="text-xs text-muted">Free for everyone. You appear under your community name. Do not share contact details or anything that identifies you.</p>
      <input value={search} onChange={(e) => { setSearch(e.target.value); load(e.target.value); }} placeholder="Find a group" aria-label="Find a group" className={input} />
      {role !== "USER" && <button onClick={() => setAdding(!adding)} className="well btn">+ Start a group</button>}
      {adding && (
        <form onSubmit={create} className="raised space-y-3 rounded-2xl p-5">
          <input name="name" required minLength={3} maxLength={60} placeholder="Group name" aria-label="Group name" className={input} />
          <input name="description" required minLength={10} maxLength={300} placeholder="What is it for?" aria-label="Description" className={input} />
          <select name="kind" aria-label="Kind" className={input}>{Object.entries(kinds).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <button className="raised btn">Create</button>
        </form>
      )}
      <p role="status" className="text-xs text-primary">{note}</p>
      {groups.length === 0 && <p className="text-sm text-muted">No groups found.</p>}
      {groups.map((g) => (
        <article key={g.id} className="raised flex flex-wrap items-center gap-3 rounded-2xl p-5 text-sm">
          <div className="min-w-0 flex-1">
            <p>{g.name}{g.unread > 0 && <span className="ml-2 text-xs text-primary">{g.unread} new</span>}</p>
            <p className="text-xs text-muted">{g.description}</p>
            <p className="text-[11px] text-muted">{kinds[g.kind]} · {g.members} {g.members === 1 ? "member" : "members"}</p>
          </div>
          {g.joined || role === "ADMIN" ? <button onClick={() => enter(g.id)} className="raised btn">Open</button>
            : <button onClick={() => run(async () => { await api(`/groups/${g.id}/join`, "POST"); await enter(g.id); })} className="btn bg-primary text-white">Join free</button>}
        </article>
      ))}
    </section>
  );
}
