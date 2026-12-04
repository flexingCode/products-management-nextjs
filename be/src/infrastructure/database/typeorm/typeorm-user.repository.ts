import type { EntityManager } from 'typeorm';
import { DataSource } from 'typeorm';
import { User, type UserRole } from '../../../domain/entities/user';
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

  async findByEmail(email: string): Promise<User | null> {
    const result: unknown = await this.dataSource.query(
      `SELECT email, password, role FROM users WHERE email = $1`,
      [email],
    );
    const row = rowsOf<UserRow>(result)[0];
    if (!row || !isRole(row.role)) {
      return null;
    }
    return new User(row.email, row.password, row.role);
  }
}

type UserRow = {
  email: string;
  password: string;
  role: string;
};

function isRole(value: string): value is UserRole {
  return value === 'admin' || value === 'manager';
}

function rowsOf<T>(result: unknown): T[] {
  if (Array.isArray(result)) {
    return result as T[];
  }
  if (
    result &&
    typeof result === 'object' &&
    'records' in result &&
    Array.isArray(result.records)
  ) {
    return result.records as T[];
  }
  return [];
}
