"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/button";
import { useCanWrite } from "../hooks/use-access-role";
import { useProductDetail } from "../hooks/use-product-detail";

type ProductDetailViewProps = {
  id: number;
};

export function ProductDetailView({ id }: ProductDetailViewProps) {
  const router = useRouter();
  const { product, error, remove } = useProductDetail(id);
  const canWrite = useCanWrite();
  const [confirming, setConfirming] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function confirmDelete(): Promise<void> {
    setDeleteError(null);
    try {
      await remove();
      router.push("/productos");
      router.refresh();
    } catch (reason) {
      setDeleteError(
        reason instanceof Error ? reason.message : "No se pudo eliminar",
      );
    }
  }

  if (error) {
    return <p className="text-red-700">{error}</p>;
  }
  if (!product) {
    return <p className="text-zinc-600">Cargando detalle…</p>;
  }

  const rows: Array<[string, string]> = [
    ["Id", String(product.id)],
    ["Descripción", product.upcDescription],
    ["UPC", product.upcCode],
    ["Categoría", product.categoryCode],
    ["Subcategoría", product.subCategoryCode],
    ["Alta", product.dateAdded ?? "—"],
    ["Modificación", product.updatedDate ?? "—"],
    ["Alta por", product.addedBy],
    ["Modificado por", product.modifiedBy],
  ];

  return (
    <div className="flex flex-col gap-6">
      <dl className="grid max-w-xl gap-3 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[10rem_1fr] gap-3">
            <dt className="text-zinc-500">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {canWrite ? (
        <>
          {deleteError ? <p className="text-red-700">{deleteError}</p> : null}
          <div className="flex flex-wrap items-center gap-3">
            <Link href={`/productos/${product.id}/editar`} className="text-sm underline">
              Editar
            </Link>
            {confirming ? (
              <>
                <Button
                  label="Confirmar eliminación"
                  onClick={() => void confirmDelete()}
                />
                <button
                  type="button"
                  className="text-sm underline"
                  onClick={() => setConfirming(false)}
                >
                  Cancelar
                </button>
              </>
            ) : (
              <button
                type="button"
                className="text-sm underline"
                onClick={() => setConfirming(true)}
              >
                Eliminar
              </button>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
