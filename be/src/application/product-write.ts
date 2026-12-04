import type { CategoryQuery } from '../domain/repositories/category-query';
import {
  InvalidProductFieldError,
  SubcategoryCategoryMismatchError,
} from '../domain/errors/catalog-errors';
import { canonicalUpc } from '../domain/upc-code';

export type RawProductWrite = {
  upcCode: unknown;
  upcDescription: unknown;
  categoryCode: unknown;
  subCategoryCode: unknown;
  dateAdded: unknown;
  updatedDate: unknown;
  addedBy: unknown;
  modifiedBy: unknown;
};

export type ParsedProductWrite = {
  upcCode: string;
  upcDescription: string;
  categoryCode: string;
  subcategoryCode: string;
  dateAdded: Date | null;
  updatedDate: Date | null;
  addedBy: string;
  modifiedBy: string;
};

export async function parseProductWrite(
  input: RawProductWrite,
  categories: CategoryQuery,
): Promise<ParsedProductWrite> {
  const upcCode = requireText(input.upcCode, 'upcCode');
  const categoryCode = requireText(input.categoryCode, 'categoryCode');
  const subcategoryCode = requireText(input.subCategoryCode, 'subCategoryCode');

  if (!/^\d{12}$/.test(upcCode)) {
    throw new InvalidProductFieldError(
      'upcCode',
      'El campo upcCode debe tener 12 dígitos',
    );
  }

  const subcategory = await categories.findSubcategory(subcategoryCode);
  if (!subcategory || subcategory.categoryCode !== categoryCode) {
    throw new SubcategoryCategoryMismatchError();
  }

  return {
    upcCode: canonicalUpc(upcCode),
    upcDescription: optionalText(input.upcDescription),
    categoryCode,
    subcategoryCode,
    dateAdded: parseOptionalInstant(input.dateAdded, 'dateAdded'),
    updatedDate: parseOptionalInstant(input.updatedDate, 'updatedDate'),
    addedBy: optionalText(input.addedBy),
    modifiedBy: optionalText(input.modifiedBy),
  };
}

function requireText(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new InvalidProductFieldError(
      field,
      `El campo ${field} es obligatorio`,
    );
  }
  return value.trim();
}

function optionalText(value: unknown): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim();
}

function parseOptionalInstant(value: unknown, field: string): Date | null {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  if (typeof value !== 'string' || !isUtcIso(value)) {
    throw new InvalidProductFieldError(
      field,
      `El campo ${field} debe estar en UTC ISO 8601`,
    );
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new InvalidProductFieldError(
      field,
      `El campo ${field} debe estar en UTC ISO 8601`,
    );
  }
  return date;
}

function isUtcIso(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(value);
}
