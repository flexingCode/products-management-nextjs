"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/services/api-client";
import { readAccessToken } from "@/services/session";
import { useSession } from "@/hooks/use-session";
import { login } from "../services/login-api";

export function useLoginForm() {
  const router = useRouter();
  const session = useSession();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (readAccessToken()) {
      router.replace("/productos");
    }
  }, [router]);

  async function submit(): Promise<void> {
    setError(null);
    if (!username.trim() || !password) {
      setError("El usuario y la contraseña son obligatorios");
      return;
    }
    try {
      const result = await login(username.trim(), password);
      session.enterWith(result.accessToken);
    } catch (reason) {
      if (reason instanceof ApiError) {
        setError(reason.message);
        return;
      }
      setError(reason instanceof Error ? reason.message : "No se pudo iniciar sesión");
    }
  }

  return {
    username,
    password,
    error,
    setUsername,
    setPassword,
    submit,
  };
}
