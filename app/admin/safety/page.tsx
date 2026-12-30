import { SafetyReports } from "@/components/admin/safety";
import { SessionGate } from "@/components/portal/session";

export default function SafetyPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-8">
      <SessionGate><SafetyReports /></SessionGate>
    </main>
  );
}
