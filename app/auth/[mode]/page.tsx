import { notFound } from "next/navigation";
import { AuthForm, type Mode } from "@/components/auth-form";

export const generateStaticParams = () => ["login", "register", "recover"].map((mode) => ({ mode }));

export default async function AuthPage({ params }: PageProps<"/auth/[mode]">) {
  const { mode } = await params;
  if (!["login", "register", "recover"].includes(mode)) notFound();
  return <AuthForm key={mode} mode={mode as Mode} />;
}
