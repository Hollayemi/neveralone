"use client";
import { tel, useSite } from "@/lib/site";

export function EmergencyLine({ className = "" }: { className?: string }) {
  const site = useSite();
  return (
    <p className={className}>
      Not an emergency service. In immediate danger, call <a href={tel(site.emergencyNumber)} className="underline">{site.emergencyNumber}</a> or go to someone you trust.
      {site.helplinePhone && <> Helpline: <a href={tel(site.helplinePhone)} className="underline">{site.helplinePhone}</a>.</>}
      {site.supportEmail && <> Support: <a href={`mailto:${site.supportEmail}`} className="underline">{site.supportEmail}</a>.</>}
    </p>
  );
}
