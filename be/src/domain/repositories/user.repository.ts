import type { User } from '../entities/user';

export interface UserRepository {
  upsert(users: User[]): Promise<void>;
  findByEmail(email: string): Promise<User | null>;
}
