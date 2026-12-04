"use client";

import { Button } from "@/components/button";
import { useLoginForm } from "../hooks/use-login-form";

export function LoginForm() {
  const form = useLoginForm();

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void form.submit();
      }}
    >
      {form.error ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
          {form.error}
        </p>
      ) : null}
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Usuario</span>
        <input
          className="rounded-md border border-zinc-300 px-3 py-2"
          autoComplete="username"
          value={form.username}
          onChange={(event) => form.setUsername(event.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Contraseña</span>
        <input
          className="rounded-md border border-zinc-300 px-3 py-2"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={(event) => form.setPassword(event.target.value)}
        />
      </label>
      <div>
        <Button label="Entrar" type="submit" />
      </div>
    </form>
  );
}
