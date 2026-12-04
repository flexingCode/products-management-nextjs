import type { ProductView } from '../../domain/entities/product-view';

export type ProductSummaryDto = {
  id: number;
  upcDescription: string;
  upcCode: string;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: string | null;
  updatedDate: string | null;
};

export type ProductDetailDto = ProductSummaryDto & {
  addedBy: string;
  modifiedBy: string;
};

export type ProductPageDto = {
  items: ProductSummaryDto[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export function toProductSummary(product: ProductView): ProductSummaryDto {
  return {
    id: product.id,
    upcDescription: product.upcDescription,
    upcCode: product.upcCode,
    categoryCode: product.categoryCode,
    subCategoryCode: product.subcategoryCode,
    dateAdded: toUtcIso(product.dateAdded),
    updatedDate: toUtcIso(product.updatedDate),
  };
}

export function toProductDetail(product: ProductView): ProductDetailDto {
  return {
    ...toProductSummary(product),
    addedBy: product.addedBy,
    modifiedBy: product.modifiedBy,
  };
}

function toUtcIso(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}
