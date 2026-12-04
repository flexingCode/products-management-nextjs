"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { readAccessRole, readAccessToken } from "@/services/session";
import { AccessRoleContext } from "../hooks/use-access-role";

type RequireSessionProps = {
  children: ReactNode;
};

export function RequireSession({ children }: RequireSessionProps) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);
  const [role, setRole] = useState<ReturnType<typeof readAccessRole>>(null);

  useEffect(() => {
    if (!readAccessToken()) {
      router.replace("/login");
      return;
    }
    setRole(readAccessRole());
    setAllowed(true);
  }, [router]);

  if (!allowed) {
    return <p className="text-zinc-600">Redirigiendo al login…</p>;
  }

  return (
    <AccessRoleContext.Provider value={role}>{children}</AccessRoleContext.Provider>
  );
}
