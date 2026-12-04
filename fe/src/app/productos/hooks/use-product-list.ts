"use client";

import { useCallback, useEffect, useState } from "react";
import {
  deleteProduct,
  listProductPage,
  type ProductSummary,
} from "../services/catalog-api";

const PAGE_SIZE = 20;

export function useProductList() {
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async (nextPage: number) => {
    setLoading(true);
    try {
      const result = await listProductPage(nextPage, PAGE_SIZE);
      setProducts(result.items);
      setTotal(result.total);
      setTotalPages(result.totalPages);
      setError(null);
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "No se pudo cargar el listado",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const remove = useCallback(
    async (id: number) => {
      await deleteProduct(id);
      if (products.length === 1 && page > 1) {
        setPage(page - 1);
        return;
      }
      await reload(page);
    },
    [page, products.length, reload],
  );

  useEffect(() => {
    void reload(page);
  }, [page, reload]);

  return {
    products,
    page,
    pageSize: PAGE_SIZE,
    total,
    totalPages,
    error,
    loading,
    setPage,
    remove,
  };
}
