"use client";

import { createContext, useContext } from "react";
import type { SessionRole } from "@/services/session";

export const AccessRoleContext = createContext<SessionRole | null>(null);

export function useAccessRole(): SessionRole | null {
  return useContext(AccessRoleContext);
}

export function useCanWrite(): boolean {
  return useAccessRole() === "admin";
}
