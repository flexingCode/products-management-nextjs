export class Subcategory {
  constructor(
    readonly code: string,
    readonly categoryCode: string,
  ) {
    if (!categoryCode) {
      throw new Error('Subcategory requires a category');
    }
  }
}
