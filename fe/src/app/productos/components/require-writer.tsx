"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useCanWrite } from "../hooks/use-access-role";

type RequireWriterProps = {
  children: ReactNode;
};

export function RequireWriter({ children }: RequireWriterProps) {
  const router = useRouter();
  const canWrite = useCanWrite();

  useEffect(() => {
    if (!canWrite) {
      router.replace("/productos");
    }
  }, [canWrite, router]);

  if (!canWrite) {
    return null;
  }

  return children;
}