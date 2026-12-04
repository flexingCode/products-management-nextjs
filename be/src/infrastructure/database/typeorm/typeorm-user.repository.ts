import type { EntityManager } from 'typeorm';
import { DataSource } from 'typeorm';
import type { User } from '../../../domain/entities/user';
import type { UserRepository } from '../../../domain/repositories/user.repository';

export class TypeOrmUserRepository implements UserRepository {
  constructor(private readonly dataSource: DataSource) {}

  async upsert(users: User[]): Promise<void> {
    if (users.length === 0) {
      return;
    }
    const params: unknown[] = [];
    const tuples = users.map((user) => {
      const email = `$${params.push(user.email)}`;
      const password = `$${params.push(user.password)}`;
      const role = `$${params.push(user.role)}`;
      return `(${email}, ${password}, ${role})`;
    });
    await this.dataSource.transaction((manager: EntityManager) =>
      manager.query(
        `INSERT INTO "users" ("email", "password", "role") VALUES ${tuples.join(', ')}
         ON CONFLICT ("email") DO UPDATE SET
           "password" = EXCLUDED."password",
           "role" = EXCLUDED."role"`,
        params,
      ),
    );
  }
}
