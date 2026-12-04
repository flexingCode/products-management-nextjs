"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/services/api-client";
import {
  createProduct,
  getProduct,
  listCategories,
  listProducts,
  listSubcategories,
  updateProduct,
  type ProductWrite,
} from "../services/catalog-api";
import { canonicalUpc } from "../services/upc-code";

export function useProductForm(productId?: number) {
  const router = useRouter();
  const [categories, setCategories] = useState<string[]>([]);
  const [subcategories, setSubcategories] = useState<string[]>([]);
  const [values, setValues] = useState<ProductWrite>(blankWrite);
  const [error, setError] = useState<string | null>(null);
  const [field, setField] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load(): Promise<void> {
      const categoryOptions = await listCategories();
      if (!active) {
        return;
      }
      setCategories(categoryOptions.map((item) => item.code));
      if (productId === undefined) {
        const now = new Date().toISOString();
        setValues((current) => ({
          ...current,
          dateAdded: now,
          updatedDate: now,
        }));
        setLoading(false);
        return;
      }
      const product = await getProduct(productId);
      if (!active) {
        return;
      }
      setValues({
        upcDescription: product.upcDescription,
        upcCode: product.upcCode,
        categoryCode: product.categoryCode,
        subCategoryCode: product.subCategoryCode,
        dateAdded: product.dateAdded ?? "",
        updatedDate: product.updatedDate ?? "",
        addedBy: product.addedBy,
        modifiedBy: product.modifiedBy,
      });
      const subs = await listSubcategories(product.categoryCode);
      if (!active) {
        return;
      }
      setSubcategories(subs.map((item) => item.code));
      setLoading(false);
    }

    load().catch((reason: unknown) => {
      if (!active) {
        return;
      }
      setError(
        reason instanceof Error
          ? reason.message
          : "No se pudo cargar el formulario",
      );
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [productId]);

  async function changeCategory(categoryCode: string): Promise<void> {
    setValues((current) => ({
      ...current,
      categoryCode,
      subCategoryCode: "",
    }));
    if (!categoryCode) {
      setSubcategories([]);
      return;
    }
    const subs = await listSubcategories(categoryCode);
    setSubcategories(subs.map((item) => item.code));
  }

  function changeField(name: keyof ProductWrite, value: string): void {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function submit(): Promise<void> {
    setError(null);
    setField(null);
    const missing = firstMissing(values);
    if (missing) {
      setField(missing);
      setError(`El campo ${missing} es obligatorio`);
      return;
    }
    if (!/^\d{12}$/.test(values.upcCode.trim())) {
      setField("upcCode");
      setError("El campo upcCode debe tener 12 dígitos");
      return;
    }

    try {
      const products = await listProducts();
      const nextUpc = canonicalUpc(values.upcCode.trim());
      const clash = products.some(
        (product) =>
          canonicalUpc(product.upcCode) === nextUpc && product.id !== productId,
      );
      if (clash) {
        setField("upcCode");
        setError("El código UPC ya existe");
        return;
      }
      const saved =
        productId === undefined
          ? await createProduct(values)
          : await updateProduct(productId, values);
      router.push(`/productos/${saved.id}`);
      router.refresh();
    } catch (reason) {
      if (reason instanceof ApiError) {
        setField(reason.field ?? null);
        setError(reason.message);
        return;
      }
      setError(reason instanceof Error ? reason.message : "Error inesperado");
    }
  }

  return {
    categories,
    subcategories,
    values,
    error,
    field,
    loading,
    changeCategory,
    changeField,
    submit,
  };
}

function firstMissing(values: ProductWrite): string | null {
  if (!values.upcCode.trim()) {
    return "upcCode";
  }
  if (!values.categoryCode.trim()) {
    return "categoryCode";
  }
  if (!values.subCategoryCode.trim()) {
    return "subCategoryCode";
  }
  return null;
}

const blankWrite: ProductWrite = {
  upcDescription: "",
  upcCode: "",
  categoryCode: "",
  subCategoryCode: "",
  dateAdded: "",
  updatedDate: "",
  addedBy: "",
  modifiedBy: "",
};
