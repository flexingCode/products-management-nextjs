import { apiClient } from "@/services/api-client";
import { readAccessToken } from "@/services/session";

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

export type ProductPage = {
  items: ProductSummary[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

function bearer(): HeadersInit {
  const token = readAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function accessToken(): string {
  return readAccessToken() ?? "";
}

export function listProducts(): Promise<ProductSummary[]> {
  return apiClient.request<ProductSummary[]>("/products", { headers: bearer() });
}

export function listProductPage(
  page: number,
  limit: number,
): Promise<ProductPage> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  return apiClient.request<ProductPage>(`/products?${params.toString()}`, {
    headers: bearer(),
  });
}

export function getProduct(id: number): Promise<ProductDetail> {
  return apiClient.request<ProductDetail>(`/products/${id}`, {
    headers: bearer(),
  });
}

export function listCategories(): Promise<CodeOption[]> {
  return apiClient.request<CodeOption[]>("/categories", { headers: bearer() });
}

export function listSubcategories(categoryCode: string): Promise<CodeOption[]> {
  return apiClient.request<CodeOption[]>(
    `/categories/${encodeURIComponent(categoryCode)}/subcategories`,
    { headers: bearer() },
  );
}

export function createProduct(input: ProductWrite): Promise<ProductDetail> {
  return apiClient.request<ProductDetail>("/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, token: accessToken() }),
  });
}

export function updateProduct(
  id: number,
  input: ProductWrite,
): Promise<ProductDetail> {
  return apiClient.request<ProductDetail>(`/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, token: accessToken() }),
  });
}

export function deleteProduct(id: number): Promise<{ deleted: true }> {
  const token = accessToken();
  const path = `/products/${id}/delete?token=${encodeURIComponent(token)}`;
  const withBody: RequestInit = {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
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
