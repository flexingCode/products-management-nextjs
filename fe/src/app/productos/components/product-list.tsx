"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/button";
import { useCanWrite } from "../hooks/use-access-role";
import { useProductList } from "../hooks/use-product-list";
import { ProductPagination } from "./product-pagination";

export function ProductList() {
  const {
    products,
    page,
    pageSize,
    total,
    totalPages,
    error,
    loading,
    setPage,
    remove,
  } = useProductList();
  const canWrite = useCanWrite();
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function confirmDelete(id: number): Promise<void> {
    setDeleteError(null);
    try {
      await remove(id);
      setPendingId(null);
    } catch (reason) {
      setDeleteError(
        reason instanceof Error ? reason.message : "No se pudo eliminar",
      );
    }
  }

  if (loading && products.length === 0) {
    return <p className="text-zinc-600">Cargando productos…</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      {error ? <p className="text-red-700">{error}</p> : null}
      {deleteError ? <p className="text-red-700">{deleteError}</p> : null}
      {loading ? <p className="text-zinc-600">Cargando productos…</p> : null}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 text-zinc-500">
              <th className="px-2 py-2 font-medium">Descripción</th>
              <th className="px-2 py-2 font-medium">UPC</th>
              <th className="px-2 py-2 font-medium">Categoría</th>
              <th className="px-2 py-2 font-medium">Subcategoría</th>
              <th className="px-2 py-2 font-medium">Alta</th>
              <th className="px-2 py-2 font-medium">Modificación</th>
              <th className="px-2 py-2 font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b border-zinc-100">
                <td className="px-2 py-2">{product.upcDescription}</td>
                <td className="px-2 py-2">{product.upcCode}</td>
                <td className="px-2 py-2">{product.categoryCode}</td>
                <td className="px-2 py-2">{product.subCategoryCode}</td>
                <td className="px-2 py-2">{product.dateAdded ?? "—"}</td>
                <td className="px-2 py-2">{product.updatedDate ?? "—"}</td>
                <td className="px-2 py-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/productos/${product.id}`} className="underline">
                      Ver
                    </Link>
                    {canWrite ? (
                      <>
                        <Link
                          href={`/productos/${product.id}/editar`}
                          className="underline"
                        >
                          Editar
                        </Link>
                        {pendingId === product.id ? (
                          <>
                            <Button
                              label="Confirmar"
                              onClick={() => void confirmDelete(product.id)}
                            />
                            <button
                              type="button"
                              className="text-sm underline"
                              onClick={() => setPendingId(null)}
                            >
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="text-sm underline"
                            onClick={() => setPendingId(product.id)}
                          >
                            Eliminar
                          </button>
                        )}
                      </>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ProductPagination
        page={page}
        totalPages={totalPages}
        total={total}
        pageSize={pageSize}
        disabled={loading}
        onPageChange={setPage}
      />
    </div>
  );
}
