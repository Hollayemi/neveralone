"use client";
import { useCallback, useEffect, useState } from "react";
import { api, message } from "@/lib/api";
import { useUser } from "../portal/session";

type Case = { id: string; categories: string[]; createdAt: string; user: { publicId: string }; assignments: { consultantId: string }[] };
type Consultant = { id: string; displayName: string; status: string; available: boolean; maxCases: number; expertise: string[]; _count: { assignments: number } };

export function AdminCases() {
  const { role } = useUser();
  const [cases, setCases] = useState<Case[]>([]);
  const [consultants, setConsultants] = useState<Consultant[]>([]);
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    try {
      const [waiting, all] = await Promise.all([api<Case[]>("/admin/cases"), api<Consultant[]>("/admin/consultants")]);
      setCases(waiting);
      setConsultants(all.filter((c) => c.status === "APPROVED" && c.available && c._count.assignments < c.maxCases));
    } catch (error) {
      setNote(message(error));
    }
  }, []);
  useEffect(() => { if (role === "ADMIN") load(); }, [role, load]);
  if (role !== "ADMIN") return null;

  async function match(id: string, consultantId: string) {
    try {
      await api(`/admin/cases/${id}/assign`, "POST", { consultantId });
      setNote("Offered. The conversation opens when the consultant accepts.");
    } catch (error) {
      setNote(message(error));
    }
    await load();
  }

  return (
    <section className="mt-10 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xl">Waiting for a consultant</h2>
        <button onClick={load} className="well btn">Refresh</button>
      </div>
      <p role="status" className="text-xs text-primary">{note}</p>
      {cases.length === 0 && <p className="text-sm text-muted">No cases are waiting.</p>}
      {cases.map((c) => (
        <article key={c.id} className="raised flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5 text-sm">
          <div>
            {c.user.publicId}
            <p className="text-xs text-muted">{c.categories.join(", ")} · {new Date(c.createdAt).toLocaleDateString()}</p>
          </div>
          <select value="" onChange={(e) => match(c.id, e.target.value)} aria-label={`Match ${c.user.publicId}`} className="well rounded-full px-4 py-2 text-xs">
            <option value="" disabled>Match with consultant</option>
            {consultants.filter((k) => !c.assignments.some((a) => a.consultantId === k.id)).map((k) => (
              <option key={k.id} value={k.id}>{k.displayName} ({k.expertise.join(", ")}; {k._count.assignments}/{k.maxCases})</option>
            ))}
          </select>
        </article>
      ))}
    </section>
  );
}
