export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5002";

// Kept in memory only. The refresh token stays in an HttpOnly cookie.
let token = "";
let pending: Promise<boolean> | undefined;
export const getToken = () => token;

async function request(path: string, method: string, body?: unknown) {
  return fetch(`${API_URL}/api/v1${path}`, {
    method,
    credentials: "include",
    headers: { ...(body ? { "content-type": "application/json" } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
}

// The API ends a session if a refresh token is replayed, so allow one refresh at a time, across tabs too.
export function refresh() {
  const run = async () => {
    const res = await request("/auth/refresh", "POST");
    token = res.ok ? (await res.json()).accessToken : "";
    return res.ok;
  };
  pending ??= ((navigator.locks ? navigator.locks.request("na-refresh", run) : run()) as Promise<boolean>).finally(() => (pending = undefined));
  return pending;
}

export async function api<T = void>(path: string, method = "GET", body?: unknown): Promise<T> {
  const open = ["/auth/login", "/auth/register", "/auth/recover"].includes(path);
  let res = await request(path, method, body);
  if (res.status === 401 && !open && (await refresh())) res = await request(path, method, body);
  const data = res.status === 204 ? undefined : await res.json().catch(() => undefined);
  if (!res.ok) throw new Error(res.status === 429 ? "Too many attempts. Wait a minute and try again." : [data?.message].flat()[0] ?? "Something went wrong");
  if (data?.accessToken) token = data.accessToken;
  if (path.startsWith("/auth/logout") || path === "/auth/change-password") token = "";
  return data as T;
}

// For recordings, which are sent and received as raw bytes rather than JSON.
async function raw(path: string, init: RequestInit) {
  const go = () => fetch(`${API_URL}/api/v1${path}`, {
    ...init, credentials: "include", headers: { ...init.headers, authorization: `Bearer ${token}` },
  });
  let res = await go();
  if (res.status === 401 && (await refresh())) res = await go();
  if (!res.ok) {
    const data = await res.json().catch(() => undefined);
    throw new Error([data?.message].flat()[0] ?? "Something went wrong");
  }
  return res;
}
export const upload = (path: string, body: Blob) => raw(path, { method: "POST", body, headers: { "content-type": body.type.split(";")[0] } }).then((r) => r.json());
export const download = (path: string) => raw(path, { method: "GET" }).then((r) => r.blob());

export const message = (error: unknown) =>
  error instanceof TypeError ? "Could not reach the server." : (error as Error).message;

// Text typed on the home page, held in memory until the confession form opens.
export const draft = { text: "", area: "" };
