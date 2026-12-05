"use server";

import { redirect } from "next/navigation";
import { isLoginBlocked, recordLoginAttempt } from "@/lib/auth/login-limit";
import { createSession, destroySession } from "@/lib/auth/session";
import { currentIpHash, safeEqual } from "@/lib/security";
import { adminPassword, adminSessionSecret } from "@/lib/server-env";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!adminPassword || !adminSessionSecret || adminSessionSecret.length < 32) {
    return { error: "Админът не е настроен: попълни ADMIN_PASSWORD и ADMIN_SESSION_SECRET в .env.local." };
  }
  const ipHash = await currentIpHash();
  if (await isLoginBlocked(ipHash)) {
    return { error: "Твърде много грешни опити. Опитай отново след 15 минути." };
  }
  const password = String(formData.get("password") ?? "");
  const ok = password.length > 0 && safeEqual(password, adminPassword);
  await recordLoginAttempt(ipHash, ok);
  if (!ok) {
    await new Promise((r) => setTimeout(r, 400));
    return { error: "Грешна парола." };
  }
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}
