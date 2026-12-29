"use client";
import Link from "next/link";
import { useSession } from "@/lib/session";

export function StartButton({ className = "" }: { className?: string }) {
  const user = useSession();
  const [href, label] = !user
    ? ["/auth/register", "Start privately"]
    : user.role === "ADMIN"
      ? ["/admin", "Open admin"]
      : ["/me/confess", "Share what is on your heart"];
  return <Link href={href} className={`raised btn ${className}`}>{label}</Link>;
}
