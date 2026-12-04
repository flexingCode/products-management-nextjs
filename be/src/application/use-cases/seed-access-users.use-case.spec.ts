import type { User } from '../../domain/entities/user';
import type { UserRepository } from '../../domain/repositories/user.repository';
import { SeedAccessUsersUseCase } from './seed-access-users.use-case';

class MemoryUsers implements UserRepository {
  readonly byEmail = new Map<string, User>();

  async upsert(users: User[]): Promise<void> {
    for (const user of users) {
      this.byEmail.set(user.email, user);
    }
  }
}

describe('SeedAccessUsersUseCase', () => {
  it('upserts the admin and manager with readable passwords', async () => {
    const users = new MemoryUsers();
    const useCase = new SeedAccessUsersUseCase(users);

    await useCase.execute();
    await useCase.execute();

    expect(users.byEmail.size).toBe(2);
    expect(users.byEmail.get('admin@prueba.local')).toMatchObject({
      password: 'Admin123!',
      role: 'admin',
    });
    expect(users.byEmail.get('manager@prueba.local')).toMatchObject({
      password: 'Manager123!',
      role: 'manager',
    });
  });
});
