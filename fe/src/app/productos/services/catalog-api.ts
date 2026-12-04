import { apiClient } from "@/services/api-client";

export const DEV_TOKEN = "dev-token";

export type ProductSummary = {
  id: number;
  upcDescription: string;
  upcCode: string;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: string | null;
  updatedDate: string | null;
};

export type ProductDetail = ProductSummary & {
  addedBy: string;
  modifiedBy: string;
};

export type CodeOption = {
  code: string;
};

export type ProductWrite = {
  upcDescription: string;
  upcCode: string;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: string;
  updatedDate: string;
  addedBy: string;
  modifiedBy: string;
};

export function listProducts(): Promise<ProductSummary[]> {
  return apiClient.get<ProductSummary[]>("/products");
}

export function getProduct(id: number): Promise<ProductDetail> {
  return apiClient.get<ProductDetail>(`/products/${id}`);
}

export function listCategories(): Promise<CodeOption[]> {
  return apiClient.get<CodeOption[]>("/categories");
}

export function listSubcategories(categoryCode: string): Promise<CodeOption[]> {
  return apiClient.get<CodeOption[]>(
    `/categories/${encodeURIComponent(categoryCode)}/subcategories`,
  );
}

export function createProduct(input: ProductWrite): Promise<ProductDetail> {
  return apiClient.request<ProductDetail>("/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, token: DEV_TOKEN }),
  });
}

export function updateProduct(
  id: number,
  input: ProductWrite,
): Promise<ProductDetail> {
  return apiClient.request<ProductDetail>(`/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, token: DEV_TOKEN }),
  });
}

export function deleteProduct(id: number): Promise<{ deleted: true }> {
  const path = `/products/${id}/delete?token=${encodeURIComponent(DEV_TOKEN)}`;
  const withBody: RequestInit = {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: DEV_TOKEN }),
  };

  // Chrome rejects a GET body before the request is sent. The API also
  // accepts the token on the query string, so retry without the body.
  return apiClient.request<{ deleted: true }>(path, withBody).catch((error: unknown) => {
    if (error instanceof TypeError) {
      return apiClient.request<{ deleted: true }>(path, { method: "GET" });
    }
    throw error;
  });
}
