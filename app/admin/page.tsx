import { AdminDashboard } from "@/components/admin/dashboard";
import { SessionGate } from "@/components/portal/session";

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <SessionGate><AdminDashboard /></SessionGate>
    </main>
  );
}
