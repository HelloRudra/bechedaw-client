type AuthError = { status?: number; message?: string } | null | undefined;

// Turns an auth error into a message that tells the truth
export function authErrorMessage(error: AuthError, fallback: string) {
  if (!error) return fallback;
  if (!error.status) return "Could not reach the server. Check your connection and try again.";
  if (error.status === 403) return `Request blocked for security reasons (${error.message ?? "forbidden"}). Reload the page and try again.`;
  if (error.status >= 500) return "The server had a problem. Please try again in a moment.";
  return error.message || fallback;
}

export const NETWORK_ERROR = "Could not reach the server. Check your connection and try again.";
