const STORAGE_KEY = "accessToken";

export type SessionRole = "admin" | "manager";

export function readAccessToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return window.localStorage.getItem(STORAGE_KEY);
}

export function saveAccessToken(token: string): void {
  window.localStorage.setItem(STORAGE_KEY, token);
}

export function clearAccessToken(): void {
  window.localStorage.removeItem(STORAGE_KEY);
}

export function readAccessRole(): SessionRole | null {
  const token = readAccessToken();
  const part = token?.split(".")[1];
  if (!part) {
    return null;
  }
  try {
    const payload = JSON.parse(decodeBase64Url(part)) as { role?: unknown };
    if (payload.role === "admin" || payload.role === "manager") {
      return payload.role;
    }
    return null;
  } catch {
    return null;
  }
}

function decodeBase64Url(value: string): string {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  return atob(padded);
}
