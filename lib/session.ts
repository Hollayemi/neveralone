"use client";
import { useEffect, useState } from "react";
import { api, draft } from "./api";

export type User = { publicId: string; role: "USER" | "CONSULTANT" | "ADMIN" };

// undefined while checking, null when signed out.
export function useSession() {
  const [user, setUser] = useState<User | null>();
  useEffect(() => {
    api<User>("/auth/me").then(setUser, () => setUser(null));
  }, []);
  return user;
}

// Where to go once signed in. Anything typed on the home page leads to the confession form.
export const destination = (role?: string) =>
  role === "ADMIN" ? "/admin" : draft.text.trim() || draft.area ? "/me/confess" : "/me/home";
