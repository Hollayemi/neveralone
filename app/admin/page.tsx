import { AdminCases } from "@/components/admin/cases";
import { AdminConsultants } from "@/components/admin/consultants";
import { AdminOverview } from "@/components/admin/overview";
import { AdminPrices } from "@/components/admin/prices";
import { SessionGate } from "@/components/portal/session";

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-8">
      <SessionGate><AdminOverview /><AdminConsultants /><AdminCases /><AdminPrices /></SessionGate>
    </main>
  );
}
