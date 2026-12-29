import { PaymentResult } from "@/components/portal/payment-result";
import { SessionGate } from "@/components/portal/session";

export default function PayPage() {
  return (
    <main className="mx-auto max-w-md px-5 py-20 text-center">
      <SessionGate><PaymentResult /></SessionGate>
    </main>
  );
}
