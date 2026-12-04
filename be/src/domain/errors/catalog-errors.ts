export class ProductNotFoundError extends Error {
  constructor(id: number | string) {
    super(`No existe el producto ${id}`);
    this.name = 'ProductNotFoundError';
  }
}

export class InvalidProductFieldError extends Error {
  constructor(
    readonly field: string,
    message: string,
  ) {
    super(message);
    this.name = 'InvalidProductFieldError';
  }
}

export class UpcAlreadyExistsError extends Error {
  constructor() {
    super('El código UPC ya existe');
    this.name = 'UpcAlreadyExistsError';
  }
}

export class SubcategoryCategoryMismatchError extends Error {
  readonly field = 'subCategoryCode';

  constructor() {
    super('La subcategoría no pertenece a la categoría indicada');
    this.name = 'SubcategoryCategoryMismatchError';
  }
}
