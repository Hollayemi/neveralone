"use client";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";

type User = { publicId: string; role: "USER" | "CONSULTANT" | "ADMIN" };
const Context = createContext<User>({ publicId: "", role: "USER" });
export const useUser = () => useContext(Context);

export function SessionGate({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>();
  const router = useRouter();
  useEffect(() => {
    api<User>("/auth/me").then(setUser, () => router.replace("/auth/login"));
  }, [router]);
  return user ? <Context value={user}>{children}</Context> : <p className="text-sm text-muted">Loading</p>;
}
