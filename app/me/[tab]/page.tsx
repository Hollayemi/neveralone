import { notFound } from "next/navigation";
import { Shell, tabs, type Tab } from "@/components/portal/shell";

export const generateStaticParams = () => tabs.map(([tab]) => ({ tab }));

export default async function Page({ params }: PageProps<"/me/[tab]">) {
  const { tab } = await params;
  if (!tabs.some(([t]) => t === tab)) notFound();
  return <Shell key={tab} tab={tab as Tab} />;
}
