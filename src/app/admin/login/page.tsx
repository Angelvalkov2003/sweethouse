import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { isAdmin } from "@/lib/auth/session";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Вход" };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="flex min-h-dvh items-center justify-center px-5 py-12">
      <div className="w-full max-w-sm">
        <Logo variant="primary" className="mx-auto w-28" />
        <div className="panel mt-8 bg-petal">
          <h1 className="text-h3">Вход в админ панела</h1>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
