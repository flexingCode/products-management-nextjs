"use client";

import Link from "next/link";
import { useCanWrite } from "../hooks/use-access-role";

export function NewProductLink() {
  const canWrite = useCanWrite();
  if (!canWrite) {
    return null;
  }

  return (
    <Link href="/productos/nuevo" className="underline">
      Nuevo
    </Link>
  );
}
