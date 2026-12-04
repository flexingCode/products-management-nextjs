"use client";

import { useEffect, useState } from "react";
import {
  deleteProduct,
  getProduct,
  type ProductDetail,
} from "../services/catalog-api";

export function useProductDetail(id: number) {
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getProduct(id)
      .then((loaded) => {
        if (active) {
          setProduct(loaded);
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof Error ? reason.message : "No se pudo cargar",
          );
        }
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function remove(): Promise<void> {
    await deleteProduct(id);
  }

  return { product, error, remove };
}
