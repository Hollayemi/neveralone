import type { Metadata } from "next";
import { Donate } from "@/components/donate";
import { Header } from "@/components/header";

export const metadata: Metadata = { title: "Donate | Never Alone" };

export default function DonatePage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-md px-5 pb-20 pt-32 text-center">
        <h1 className="text-3xl">Support the work</h1>
        <p className="mb-8 mt-3 text-sm text-muted">Help us encourage the people who show up for others.</p>
        <Donate />
      </main>
    </>
  );
}
