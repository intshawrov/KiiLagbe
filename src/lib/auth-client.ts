import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const API_ORIGIN = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");

export const authClient = createAuthClient({
  baseURL: API_ORIGIN,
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
