import Link from "next/link";
import { SafetyReports } from "@/components/admin/safety";
import { SessionGate } from "@/components/portal/session";

export default function SafetyPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-4 px-5 py-8">
      <SessionGate>
        <Link href="/me/home" className="well btn mb-4 inline-block">Back</Link>
        <SafetyReports />
      </SessionGate>
    </main>
  );
}
