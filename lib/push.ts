"use client";
import { api } from "./api";

export const pushSupported = () => typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

const bytes = (key: string) => Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

export async function currentSubscription() {
  if (!pushSupported()) return null;
  const registration = await navigator.serviceWorker.getRegistration();
  return (await registration?.pushManager.getSubscription()) ?? null;
}

const send = (sub: PushSubscription) => {
  const { endpoint, keys } = sub.toJSON();
  return api("/notifications/subscriptions", "POST", { endpoint, p256dh: keys?.p256dh, auth: keys?.auth });
};

export async function enablePush(key: string) {
  if (!key) throw new Error("Notifications are not set up on this server yet.");
  if ((await Notification.requestPermission()) !== "granted") throw new Error("Notifications are blocked in your browser settings.");
  const registration = await navigator.serviceWorker.ready;
  const sub = (await registration.pushManager.getSubscription()) ?? (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(key) }));
  await send(sub);
}

export async function disablePush() {
  const sub = await currentSubscription();
  if (!sub) return;
  await api("/notifications/subscriptions", "DELETE", { endpoint: sub.endpoint }).catch(() => undefined);
  await sub.unsubscribe();
}
