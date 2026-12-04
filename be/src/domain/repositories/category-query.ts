export type SubcategoryRecord = {
  code: string;
  categoryCode: string;
};

export interface CategoryQuery {
  listCategories(): Promise<string[]>;
  listSubcategories(categoryCode: string): Promise<string[]>;
  findSubcategory(code: string): Promise<SubcategoryRecord | null>;
}
