export type CatalogRow = {
  id: number;
  upcDescription: string;
  upcCode: string;
  categoryCode: string;
  subcategoryCode: string;
  dateAdded: Date | null;
  updatedDate: Date | null;
  addedBy: string;
  modifiedBy: string;
};
