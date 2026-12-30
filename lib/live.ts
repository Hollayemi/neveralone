"use client";
import { useEffect, useRef } from "react";
import { io, type Socket } from "socket.io-client";
import { API_URL, getToken, refresh } from "./api";

// One connection shared by every screen that listens.
let socket: Socket | undefined;
let listeners = 0;

function open() {
  if (!socket) {
    const s = io(API_URL, { auth: (cb) => cb({ token: getToken() }), autoConnect: false });
    let retried = false;
    // A server disconnect usually means the access token expired.
    const reconnect = () => refresh().then((ok) => ok && listeners > 0 && s.connect());
    s.on("connect", () => (retried = false));
    s.on("disconnect", (reason) => reason === "io server disconnect" && reconnect());
    s.on("connect_error", (e) => {
      if (e.message === "Unauthorized" && !retried) { retried = true; reconnect(); }
    });
    socket = s;
  }
  listeners += 1;
  if (!socket.connected) socket.connect();
  return socket;
}

function close() {
  listeners -= 1;
  if (listeners <= 0) { listeners = 0; socket?.disconnect(); }
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export function useLive(handlers: Record<string, (data: any) => void>) {
  const latest = useRef(handlers);
  const ref = useRef<Socket>(null);
  useEffect(() => { latest.current = handlers; });
  useEffect(() => {
    const s = open();
    ref.current = s;
    const bound = Object.keys(latest.current).map((name) => {
      const fn = (data: unknown) => latest.current[name]?.(data);
      s.on(name, fn);
      return [name, fn] as const;
    });
    return () => {
      for (const [name, fn] of bound) s.off(name, fn);
      close();
    };
  }, []);
  return ref;
}
