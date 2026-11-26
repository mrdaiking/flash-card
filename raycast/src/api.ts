import { getPreferenceValues } from "@raycast/api";

export type Card = { id: number; deck_id: number; deck_name: string; front: string; back: string; example: string; is_favorite: number };
export type Deck = { id: number; name: string };

async function req<T>(path: string, method = "GET", body?: unknown, token?: string): Promise<T> {
  const { appUrl } = getPreferenceValues<{ appUrl: string }>();
  const r = await fetch(appUrl.replace(/\/$/, "") + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!r.ok) throw new Error(((await r.json().catch(() => ({}))) as { error?: string }).error ?? `HTTP ${r.status}`);
  return (r.status === 204 ? undefined : await r.json()) as T;
}

// ponytail: log in on every call (one extra tiny request), no token cache. Cache in LocalStorage if it ever feels slow.
export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const { pin } = getPreferenceValues<{ pin: string }>();
  const { token } = await req<{ token: string }>("/api/auth", "POST", { pin });
  return req<T>(path, method, body, token);
}
