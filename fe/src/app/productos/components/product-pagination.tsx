"use client";

import { Button } from "@/components/button";

type ProductPaginationProps = {
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  disabled?: boolean;
  onPageChange: (page: number) => void;
};

export function ProductPagination({
  page,
  totalPages,
  total,
  pageSize,
  disabled = false,
  onPageChange,
}: ProductPaginationProps) {
  if (total === 0) {
    return null;
  }

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const lastPage = Math.max(totalPages, 1);

  return (
    <nav
      className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      aria-label="Paginación del catálogo"
    >
      <p className="text-sm text-zinc-600">
        Mostrando {from}–{to} de {total}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          label="Anterior"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
        />
        <p className="min-w-28 text-center text-sm text-zinc-700">
          Página {page} de {lastPage}
        </p>
        <Button
          label="Siguiente"
          disabled={disabled || page >= lastPage}
          onClick={() => onPageChange(page + 1)}
        />
      </div>
    </nav>
  );
}
