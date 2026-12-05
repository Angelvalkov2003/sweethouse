import { jwtVerify, SignJWT } from "jose";

/** Edge/Node-safe JWT helpers (used by proxy.ts and the server). */
export const SESSION_COOKIE = "sh_admin";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function key(secret: string) {
  return new TextEncoder().encode(secret);
}

export async function signSession(secret: string): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .setSubject("admin")
    .sign(key(secret));
}

export async function verifySessionToken(token: string | undefined, secret: string): Promise<boolean> {
  if (!token || !secret || secret.length < 32) return false;
  try {
    const { payload } = await jwtVerify(token, key(secret), { algorithms: ["HS256"] });
    return payload.role === "admin" && payload.sub === "admin";
  } catch {
    return false;
  }
}
