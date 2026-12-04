export class Product {
  constructor(
    readonly id: number,
    readonly upcCode: string,
    readonly upcDescription: string,
    readonly subcategoryCode: string,
    readonly dateAdded: Date | null,
    readonly updatedDate: Date | null,
    readonly addedBy: string,
    readonly modifiedBy: string,
  ) {
    if (!Number.isInteger(id)) {
      throw new Error('Product id must be an integer');
    }
    if (!/^\d+$/.test(upcCode)) {
      throw new Error(`Product ${id} UPC must be a positive integer`);
    }
  }
}
