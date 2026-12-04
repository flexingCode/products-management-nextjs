"use client";

import { useRouter } from "next/navigation";
import {
  clearAccessToken,
  readAccessToken,
  saveAccessToken,
} from "@/services/session";

export function useSession() {
  const router = useRouter();

  function enterWith(token: string): void {
    saveAccessToken(token);
    router.push("/productos");
    router.refresh();
  }

  function logout(): void {
    clearAccessToken();
    router.replace("/login");
    router.refresh();
  }

  return { enterWith, logout, readAccessToken };
}
