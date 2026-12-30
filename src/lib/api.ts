import { authClient } from "./auth-client";
const API_URL = process.env.NEXT_PUBLIC_API_URL;


export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body.message ?? `Request failed with status ${res.status}`);
  }
  return body;
}
export async function apiGetAuth<T>(path: string): Promise<T> {
  const { data, error } = await authClient.token();
  if (error || !data) throw new Error("Please log in first");

  const res = await fetch(`${API_URL}${path}`, {
    headers: { Authorization: `Bearer ${data.token}` },
  });

  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.message ?? `Request failed with status ${res.status}`);
  return body;
}