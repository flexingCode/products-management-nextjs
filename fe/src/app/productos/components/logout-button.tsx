"use client";

import { useSession } from "@/hooks/use-session";

export function LogoutButton() {
  const session = useSession();

  return (
    <button type="button" className="underline" onClick={() => session.logout()}>
      Salir
    </button>
  );
}
