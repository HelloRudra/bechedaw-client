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
export type FieldError = { field: string; message: string };

export class ApiRequestError extends Error {
  errors: FieldError[];

  constructor(message: string, errors: FieldError[] = []) {
    super(message);
    this.errors = errors;
  }
}

// POST / PATCH / DELETE with the login token attached
export async function apiSend<T = unknown>(
  method: "POST" | "PATCH" | "PUT" | "DELETE",
  path: string,
  body?: unknown
): Promise<T> {
  const { data, error } = await authClient.token();
  if (error || !data) throw new ApiRequestError("Please log in first");

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${data.token}`,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiRequestError(json.message ?? `Request failed with status ${res.status}`, json.errors ?? []);
  }
  return json;
}