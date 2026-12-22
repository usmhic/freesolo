import * as SecureStore from "expo-secure-store";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";

/**
 * Resolves the FreeSolo API base URL.
 *
 * EXPO_PUBLIC_API_URL wins when set — point it at a local API (e.g.
 * http://192.168.x.x:8080 so simulators and LAN devices can reach your machine)
 * or at a staging deploy. Otherwise we use the production API, which is what
 * every shipped build should talk to.
 */
function resolveApiUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  return "https://api.freesolo.osas.cloud";
}

export const API_URL = resolveApiUrl().replace(/\/+$/, "");

const SESSION_KEY = "freesolo_session_token";

export const getToken   = (): Promise<string | null> => SecureStore.getItemAsync(SESSION_KEY);
export const setToken   = (t: string): Promise<void>  => SecureStore.setItemAsync(SESSION_KEY, t);
export const clearToken = (): Promise<void>            => SecureStore.deleteItemAsync(SESSION_KEY);

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit & { params?: Record<string, string> } = {}
): Promise<{ data: T | null; error: string | null; status: number }> {
  try {
    const token = await getToken();
    let url = `${API_URL}${path}`;
    if (options.params) {
      const qs = new URLSearchParams(options.params).toString();
      url += `?${qs}`;
    }
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers as Record<string, string> ?? {}),
      },
    });
    const json = await res.json().catch(() => ({})) as Record<string, unknown>;
    if (!res.ok) {
      // The API answers errors as { status, error, message }; message is the readable one.
      const message = (json.message as string) || (json.error as string) || "Something went wrong";
      return { data: null, error: message, status: res.status };
    }
    return { data: (json.data ?? json) as T, error: null, status: res.status };
  } catch {
    return { data: null, error: "Network error — check your connection", status: 0 };
  }
}

type AuthResult = { error: string | null };

/** Sends a sign-in code to the email address (POST /api/auth/otp/send). */
export async function requestOtp(email: string): Promise<AuthResult> {
  const { error } = await apiFetch("/api/auth/otp/send", { method: "POST", body: JSON.stringify({ email }) });
  return { error };
}

/** Exchanges the emailed code for a session token and keeps it (POST /api/auth/otp/verify). */
export async function verifyOtp(email: string, code: string): Promise<AuthResult> {
  const { data, error } = await apiFetch<{ token?: string }>("/api/auth/otp/verify", {
    method: "POST",
    body: JSON.stringify({ email, code }),
  });
  if (error) return { error };
  if (!data?.token) return { error: "The server did not return a session" };
  await setToken(data.token);
  return { error: null };
}

/**
 * Signs in with Google or Apple in a browser tab. The API's OAuth callback
 * redirects back to this app's deep link with ?token=… (see AuthController).
 */
export async function signInWithSocial(provider: "google" | "apple"): Promise<AuthResult> {
  const returnUrl = Linking.createURL("auth");
  const { data, error } = await apiFetch<{ url?: string }>(
    `/api/auth/oauth/${provider}/authorize?redirect_uri=${encodeURIComponent(returnUrl)}`,
  );
  if (error || !data?.url) return { error: error ?? "Sign-in is not available right now" };
  const result = await WebBrowser.openAuthSessionAsync(data.url, returnUrl);
  if (result.type !== "success") return { error: "Sign-in was cancelled" };
  const token = Linking.parse(result.url).queryParams?.token;
  if (typeof token !== "string" || !token) return { error: "The server did not return a session" };
  await setToken(token);
  return { error: null };
}

export async function signOut() {
  await apiFetch("/api/auth/signout", { method: "POST" });
  await clearToken();
}

export async function uploadFile(uri: string, type = "general"): Promise<{ url: string; key: string } | null> {
  const token = await getToken();
  const formData = new FormData();
  const filename  = uri.split("/").pop() ?? "upload.jpg";
  const ext       = filename.split(".").pop()?.toLowerCase() ?? "jpg";
  const mimeType  = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";

  formData.append("file", { uri, name: filename, type: mimeType } as unknown as Blob);
  formData.append("type", type);

  try {
    const res  = await fetch(`${API_URL}/api/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const json = await res.json() as Record<string, unknown>;
    const data = json.data as Record<string, unknown> | undefined;
    if (!data?.url || !data?.key) return null;
    return { url: data.url as string, key: data.key as string };
  } catch {
    return null;
  }
}

export async function uploadImage(uri: string, type = "general"): Promise<string | null> {
  const result = await uploadFile(uri, type);
  return result?.url ?? null;
}
