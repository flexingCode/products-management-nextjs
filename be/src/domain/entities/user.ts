export type UserRole = 'admin' | 'manager';

export class User {
  constructor(
    readonly email: string,
    readonly password: string,
    readonly role: UserRole,
  ) {
    if (!email || !password) {
      throw new Error('User email and password are required');
    }
  }
}
