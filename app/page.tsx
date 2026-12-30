import { Composer } from "@/components/composer";
import { EmergencyLine } from "@/components/emergency";
import { InstallApp } from "@/components/install";
import { Header } from "@/components/header";
import { Reveal } from "@/components/motion";
import { StartButton } from "@/components/start-button";

const line = "M0 8H18L28 56H72L82 8H100";

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex min-h-svh flex-col overflow-x-clip pb-4 pt-[clamp(5rem,12svh,8rem)] text-center">
        <Reveal className="px-5">
          <h1 className="text-[clamp(1.75rem,5.5svh,2.8rem)] leading-tight">You don’t have to fight alone</h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">Say what is on your heart. Find Christian support without judgement.</p>
        </Reveal>
        <div className="relative mt-3 flex h-20 shrink-0 items-end justify-center">
          <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 80" preserveAspectRatio="none" fill="none" aria-hidden>
            <path d={line} className="stroke-white/10" strokeWidth="3" vectorEffect="non-scaling-stroke" />
            <linearGradient id="glow" gradientUnits="userSpaceOnUse" y1="0" y2="0">
              <stop offset="0" stopColor="#7fa79b" stopOpacity="0" />
              <stop offset=".5" stopColor="#b5d6cc" />
              <stop offset="1" stopColor="#7fa79b" stopOpacity="0" />
              <animate attributeName="x1" values="-30;100" dur="7s" repeatCount="indefinite" />
              <animate attributeName="x2" values="0;130" dur="7s" repeatCount="indefinite" />
            </linearGradient>
            <path d={line} stroke="url(#glow)" strokeWidth="2" vectorEffect="non-scaling-stroke"
              className="drop-shadow-[0_0_6px_#7fa79b] motion-reduce:hidden" />
          </svg>
          <StartButton className="relative mb-0.5" />
        </div>
        <Reveal delay={0.3} className="flex flex-1 items-center py-6"><Composer /></Reveal>
        <InstallApp className="mx-auto mb-3 px-5" />
        <EmergencyLine className="px-5 text-xs text-muted" />
      </main>
    </>
  );
}
