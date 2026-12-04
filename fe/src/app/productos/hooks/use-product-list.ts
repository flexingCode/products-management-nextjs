"use client";

import { useCallback, useEffect, useState } from "react";
import {
  deleteProduct,
  listProducts,
  type ProductSummary,
} from "../services/catalog-api";

export function useProductList() {
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setProducts(await listProducts());
      setError(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo cargar el listado");
    } finally {
      setLoading(false);
    }
  }, []);

  const remove = useCallback(async (id: number) => {
    await deleteProduct(id);
    await reload();
  }, [reload]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { products, error, loading, reload, remove };
}
