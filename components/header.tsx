"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Cormorant_Garamond } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSession } from "@/lib/session";
import { Reveal } from "./motion";

const wordmark = Cormorant_Garamond({ subsets: ["latin"], weight: "600" });

const links = [["Home", "/"], ["How it works", "/how-it-works"], ["Privacy", "/privacy"], ["Safety", "/safety"], ["Questions", "/questions"]];

export function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const user = useSession();
  const nav = links.map(([label, href]) => (
    <Link key={href} href={href} onClick={() => setOpen(false)}
      aria-current={path === href ? "page" : undefined}
      className={path === href ? "underline underline-offset-4" : "text-muted transition-colors hover:text-text"}>{label}</Link>
  ));
  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-white/5 bg-ink/80 px-5 py-4 backdrop-blur-md md:px-12">
      <Reveal className="grid grid-cols-[1fr_auto] items-center text-[13px] md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="flex items-center gap-2.5 justify-self-start">
          <Image src="/logo.png" alt="" width={28} height={28} className="size-7 object-contain" preload />
          <span className={`${wordmark.className} text-[22px] leading-none tracking-wide`}>Never Alone</span>
        </Link>
        <nav className="hidden gap-7 md:flex">{nav}</nav>
        <div className="flex items-center justify-end gap-5">
          {user === undefined ? null : user ? (
            <Link href={user.role === "ADMIN" ? "/admin" : "/me/home"} className="raised btn">My account</Link>
          ) : (
            <>
              <Link href="/auth/login">Sign in</Link>
              <Link href="/auth/register" className="raised btn hidden sm:block">Create account</Link>
            </>
          )}
          <button type="button" className="md:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </Reveal>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.4 }} className="raised mt-4 flex flex-col gap-4 rounded-2xl p-5 text-sm md:hidden">{nav}</motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}