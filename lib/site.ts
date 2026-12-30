"use client";
import { useEffect, useState } from "react";
import { api } from "./api";

export type Site = {
  emergencyNumber: string; emergencyNote: string; helplinePhone: string; supportEmail: string; announcement: string;
  donationNote: string; donationsEnabled: string; coverMonths: string; timezone: string; pushKey: string;
};

// Safe values until the server answers, so an emergency number is always on screen.
const fallback: Site = {
  emergencyNumber: "08147702684",
  emergencyNote: "In immediate danger, call emergency services or go to someone you trust.",
  helplinePhone: "", 
  supportEmail: "support@notalone.org", 
  announcement: "", 
  donationNote: "", 
  donationsEnabled: "true",
  coverMonths: "2", 
  timezone: "Africa/Lagos", 
  pushKey: "",
};

export function useSite() {
  const [site, setSite] = useState(fallback);
  useEffect(() => { api<Site>("/site").then(setSite, () => undefined); }, []);
  return site;
}

export const tel = (number: string) => `tel:${number.replace(/[^\d+]/g, "")}`;
