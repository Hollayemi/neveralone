"use client";
import { Eye, EyeOff, LogOut, Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { api, message } from "@/lib/api";
import { Reveal } from "../motion";
import { useUser } from "../portal/session";
import { ConsultantForm, type Profile } from "./consultant-form";

type Status = "PENDING" | "APPROVED" | "SUSPENDED";
type Consultant = Profile & { id: string; status: Status; available: boolean; user: { publicId: string }; _count: { assignments: number } };
type Credentials = { publicId: string; password: string; recoveryCode: string };

export function AdminConsultants() {
  const { role } = useUser();
  const [list, setList] = useState<Consultant[]>([]);
  const [filter, setFilter] = useState<Status | "ALL">("ALL");
  const [editing, setEditing] = useState("");
  const [confirm, setConfirm] = useState("");
  const [created, setCreated] = useState<Credentials>();
  const [shown, setShown] = useState(false);
  const [note, setNote] = useState("");

  const load = useCallback(() => api<Consultant[]>("/admin/consultants").then(setList, (e) => setNote(message(e))), []);
  useEffect(() => { if (role === "ADMIN") load(); }, [role, load]);

  if (role !== "ADMIN") return <p className="text-sm text-muted">This page is for administrators.</p>;

  async function run(action: () => Promise<unknown>) {
    setNote("");
    try {
      await action();
      setEditing("");
      setConfirm("");
      await load();
    } catch (error) {
      setNote(message(error));
    }
  }
  const setStatus = (id: string, status: Status) => run(() => api(`/admin/consultants/${id}`, "PATCH", { status }));
  const visible = list.filter((c) => filter === "ALL" || c.status === filter);

  return (
    <Reveal className="space-y-4">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl">Consultants</h1>
        <button onClick={() => api("/auth/logout", "POST").finally(() => window.location.assign("/auth/login"))} className="well btn flex items-center gap-2"><LogOut size={14} />Sign out</button>
      </header>
      <div className="flex flex-wrap items-center gap-2">
        {(["ALL", "PENDING", "APPROVED", "SUSPENDED"] as const).map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)} className={`btn capitalize ${filter === f ? "raised" : "text-muted"}`}>
            {f.toLowerCase()} {f === "ALL" ? list.length : list.filter((c) => c.status === f).length}
          </button>
        ))}
        <button onClick={() => { setEditing("new"); setCreated(undefined); }} className="raised btn ml-auto flex items-center gap-2"><Plus size={14} />Add consultant</button>
      </div>
      <p role="status" className="text-xs text-primary">{note}</p>

      {created && (
        <div className="well space-y-3 rounded-2xl p-5 text-sm">
          <p>Give these to the consultant privately. They are shown only once. Ask them to change the password after signing in.</p>
          <dl className={`space-y-1 break-all transition-[filter] duration-700 ${shown ? "" : "select-none blur-sm"}`} aria-hidden={!shown}>
            <div>ID: {shown ? created.publicId : "Hope-XXXXXX"}</div>
            <div>Temporary password: {shown ? created.password : "XXXXXXXXXXXX"}</div>
            <div>Recovery code: {shown ? created.recoveryCode : "XXXX-XXXX-XXXX-XXXX"}</div>
          </dl>
          <div className="flex gap-3">
            <button onClick={() => setShown(!shown)} className="raised btn flex items-center gap-2">{shown ? <EyeOff size={14} /> : <Eye size={14} />}{shown ? "Hide" : "Reveal"}</button>
            <button onClick={() => { setCreated(undefined); setShown(false); }} className="btn">Done</button>
          </div>
        </div>
      )}

      {editing === "new" && (
        <ConsultantForm onCancel={() => setEditing("")} onSave={(p) => run(async () => setCreated(await api<Credentials>("/admin/consultants", "POST", p)))} />
      )}

      {visible.length === 0 && <p className="text-sm text-muted">No consultants here yet.</p>}
      {visible.map((c) =>
        editing === c.id ? (
          <ConsultantForm key={c.id} initial={c} onCancel={() => setEditing("")} onSave={(p) => run(() => api(`/admin/consultants/${c.id}`, "PATCH", p))} />
        ) : (
          <article key={c.id} className="raised space-y-3 rounded-2xl p-5">
            <div className="flex flex-wrap justify-between gap-2">
              <h2 className="text-base">{c.displayName} <span className="text-xs text-muted">{c.user.publicId}</span></h2>
              <span className="text-xs capitalize text-primary">{c.status.toLowerCase()}</span>
            </div>
            <p className="text-sm leading-6 text-muted">{c.bio}</p>
            <p className="text-xs text-muted">{c.expertise.join(", ")} · {c.languages.join(", ")} · {c._count.assignments} of {c.maxCases} cases · {c.available ? "available" : "not available"}</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setEditing(c.id)} className="well btn">Edit</button>
              {c.status !== "APPROVED" && <button onClick={() => setStatus(c.id, "APPROVED")} className="well btn">{c.status === "PENDING" ? "Approve" : "Reactivate"}</button>}
              {c.status !== "SUSPENDED" && (confirm === c.id ? (
                <>
                  <button onClick={() => setStatus(c.id, "SUSPENDED")} className="raised btn">Confirm: end their open cases</button>
                  <button onClick={() => setConfirm("")} className="btn">Cancel</button>
                </>
              ) : <button onClick={() => setConfirm(c.id)} className="well btn">Suspend</button>)}
            </div>
          </article>
        ),
      )}
    </Reveal>
  );
}
