export class MissingJwtSecretError extends Error {
  constructor() {
    super('Falta el header X-Jwt-Secret');
    this.name = 'MissingJwtSecretError';
  }
}

export class UnknownUserError extends Error {
  constructor() {
    super('El usuario no existe');
    this.name = 'UnknownUserError';
  }
}

export class WrongPasswordError extends Error {
  constructor() {
    super('La contraseña es incorrecta');
    this.name = 'WrongPasswordError';
  }
}

export class InvalidAccessTokenError extends Error {
  constructor(message = 'El token no es válido') {
    super(message);
    this.name = 'InvalidAccessTokenError';
  }
}

export class ManagerWriteForbiddenError extends Error {
  constructor() {
    super('El rol manager no puede modificar productos');
    this.name = 'ManagerWriteForbiddenError';
  }
}
