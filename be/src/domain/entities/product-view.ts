export type ProductView = {
  id: number;
  upcCode: string;
  upcDescription: string;
  categoryCode: string;
  subcategoryCode: string;
  dateAdded: Date | null;
  updatedDate: Date | null;
  addedBy: string;
  modifiedBy: string;
};
