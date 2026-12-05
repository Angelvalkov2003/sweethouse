import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminSessionSecret } from "@/lib/server-env";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession, verifySessionToken } from "./jwt";

export async function createSession() {
  const token = await signSession(adminSessionSecret);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value, adminSessionSecret);
}

/**
 * Must be called at the top of every admin page, Server Action and Route Handler.
 * The proxy is only the first line of defence.
 */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}

/** For Route Handlers: returns false instead of redirecting. */
export async function checkAdmin(): Promise<boolean> {
  return isAdmin();
}
