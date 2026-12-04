import { User } from '../../domain/entities/user';
import type { UserRepository } from '../../domain/repositories/user.repository';

const ACCESS_USERS = [
  new User('admin@prueba.local', 'Admin123!', 'admin'),
  new User('manager@prueba.local', 'Manager123!', 'manager'),
];

export class SeedAccessUsersUseCase {
  constructor(private readonly users: UserRepository) {}

  execute(): Promise<void> {
    return this.users.upsert(ACCESS_USERS);
  }
}
