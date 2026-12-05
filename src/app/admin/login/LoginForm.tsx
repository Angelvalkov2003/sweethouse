"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { FormAlert, Input } from "@/components/ui/fields";
import { login, type LoginState } from "../actions/auth";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="mt-6 space-y-5">
      {state.error && <FormAlert>{state.error}</FormAlert>}
      <Input label="Парола" name="password" type="password" autoComplete="current-password" required autoFocus />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Влизане…" : "Влез"}
      </Button>
    </form>
  );
}
