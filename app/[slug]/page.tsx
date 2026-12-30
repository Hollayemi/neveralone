import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmergencyLine } from "@/components/emergency";
import { Header } from "@/components/header";
import { Reveal } from "@/components/motion";
import { StartButton } from "@/components/start-button";
import { pages } from "@/lib/content";

export const generateStaticParams = () => Object.keys(pages).map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  return { title: `${pages[(await params).slug]?.title} | Never Alone` };
}

export default async function InfoPage({ params }: PageProps<"/[slug]">) {
  const page = pages[(await params).slug];
  if (!page) notFound();
  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-5 pb-20 pt-32">
        <Reveal className="text-center">
          <h1 className="text-3xl">{page.title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">{page.intro}</p>
        </Reveal>
        <div className="mt-12 space-y-4">
          {page.sections.map(([title, text, list]) => (
            <Reveal key={title} className="raised rounded-2xl p-6">
              <h2 className="text-base">{title}</h2>
              <p className="mt-2 text-sm leading-7 text-muted">{text}</p>
              {list && <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted marker:text-primary">{list.map((item) => <li key={item}>{item}</li>)}</ul>}
            </Reveal>
          ))}
        </div>
        <EmergencyLine className="mt-8 text-center text-xs text-muted" />
        <div className="mt-8 text-center"><StartButton className="inline-block" /></div>
      </main>
    </>
  );
}
