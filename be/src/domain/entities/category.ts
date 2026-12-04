export class Category {
  constructor(readonly code: string) {
    if (!code) {
      throw new Error('Category code is required');
    }
  }
}
