import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// NEXT_PUBLIC_API_URL overrides (set it in Vercel to the deployed backend).
// Fallback is the production backend so a missing env var never sends
// production traffic to localhost; local dev sets the env var to
// http://localhost:5000 in .env.local.
export const API_ORIGIN = (process.env.NEXT_PUBLIC_API_URL || "https://kii-lagbe-server.vercel.app").replace(/\/+$/, "");

export const authClient = createAuthClient({
  baseURL: API_ORIGIN,
  // Cross-origin session cookies: always send credentials with auth requests.
  fetchOptions: { credentials: "include" },
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;

/** Fetch a Better Auth JWT (used as Bearer token; backend verifies via JWKS). */
export async function getAccessToken(): Promise<string | null> {
  try {
    const res = await (authClient as unknown as { getToken?: () => Promise<{ data?: { token?: string } }> }).getToken?.();
    return res?.data?.token || null;
  } catch { return null; }
}
