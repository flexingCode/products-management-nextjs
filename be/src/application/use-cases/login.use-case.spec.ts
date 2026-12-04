import type { AccessTokenIssuer } from '../../domain/auth/access-token';
import {
  MissingJwtSecretError,
  UnknownUserError,
  WrongPasswordError,
} from '../../domain/errors/access-errors';
import { User } from '../../domain/entities/user';
import type { UserRepository } from '../../domain/repositories/user.repository';
import { AuthorizeUseCase } from './authorize.use-case';
import { LoginUseCase } from './login.use-case';
import { HmacAccessToken } from '../../infrastructure/auth/hmac-access-token';
import { ManagerWriteForbiddenError } from '../../domain/errors/access-errors';
import { InvalidAccessTokenError } from '../../domain/errors/access-errors';

const admin = new User('admin@prueba.local', 'Admin123!', 'admin');
const manager = new User('manager@prueba.local', 'Manager123!', 'manager');

class MemoryUsers implements UserRepository {
  constructor(private readonly users: User[]) {}

  upsert(): Promise<void> {
    return Promise.resolve();
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.users.find((user) => user.email === email) ?? null;
  }
}

describe('login and access token', () => {
  const tokens = new HmacAccessToken();
  const login = new LoginUseCase(new MemoryUsers([admin, manager]), tokens);
  const authorize = new AuthorizeUseCase(tokens);

  it('rejects a missing secret, an unknown user, and a wrong password with different errors', async () => {
    await expect(
      login.execute({ username: admin.email, password: admin.password, secret: ' ' }),
    ).rejects.toBeInstanceOf(MissingJwtSecretError);
    await expect(
      login.execute({
        username: 'nadie@prueba.local',
        password: 'Admin123!',
        secret: 'secreto',
      }),
    ).rejects.toBeInstanceOf(UnknownUserError);
    await expect(
      login.execute({
        username: admin.email,
        password: 'mala',
        secret: 'secreto',
      }),
    ).rejects.toBeInstanceOf(WrongPasswordError);
  });

  it('signs an HS256 token without exp and keeps the role', async () => {
    const { accessToken } = await login.execute({
      username: manager.email,
      password: manager.password,
      secret: 'secreto',
    });
    const header = JSON.parse(
      Buffer.from(accessToken.split('.')[0] ?? '', 'base64url').toString(),
    ) as { alg?: string };
    const payload = JSON.parse(
      Buffer.from(accessToken.split('.')[1] ?? '', 'base64url').toString(),
    ) as { username: string; role: string; exp?: number };
    expect(header.alg).toBe('HS256');
    expect(payload).toEqual({
      username: manager.email,
      role: 'manager',
    });
    expect(payload.exp).toBeUndefined();
    expect(authorize.read(accessToken, 'secreto').role).toBe('manager');
    expect(() => authorize.read(accessToken, 'otro')).toThrow(
      InvalidAccessTokenError,
    );
  });

  it('lets a manager read and blocks a manager write', async () => {
    const { accessToken } = await login.execute({
      username: manager.email,
      password: manager.password,
      secret: 'secreto',
    });
    expect(authorize.read(accessToken, 'secreto').username).toBe(manager.email);
    expect(() => authorize.write(accessToken, 'secreto')).toThrow(
      ManagerWriteForbiddenError,
    );
  });

  it('lets an admin write', async () => {
    const { accessToken } = await login.execute({
      username: admin.email,
      password: admin.password,
      secret: 'secreto',
    });
    const payload = JSON.parse(
      Buffer.from(accessToken.split('.')[1] ?? '', 'base64url').toString(),
    ) as { role: string; exp?: number };
    expect(payload.role).toBe('admin');
    expect(payload.exp).toBeUndefined();
    expect(authorize.write(accessToken, 'secreto').role).toBe('admin');
    expect(authorize.write(accessToken, 'secreto').role).toBe('admin');
    expect(authorize.write(accessToken, 'secreto').role).toBe('admin');
  });

  it('blocks a manager from creating, editing, and deleting', async () => {
    const { accessToken } = await login.execute({
      username: manager.email,
      password: manager.password,
      secret: 'secreto',
    });
    expect(() => authorize.write(accessToken, 'secreto')).toThrow(
      ManagerWriteForbiddenError,
    );
    expect(() => authorize.write(accessToken, 'secreto')).toThrow(
      ManagerWriteForbiddenError,
    );
    expect(() => authorize.write(accessToken, 'secreto')).toThrow(
      ManagerWriteForbiddenError,
    );
    expect(authorize.read(accessToken, 'secreto').role).toBe('manager');
  });

  it('rejects a malformed token for reading and writing', () => {
    expect(() => authorize.read('no-es-un-jwt', 'secreto')).toThrow(
      InvalidAccessTokenError,
    );
    expect(() => authorize.write('no-es-un-jwt', 'secreto')).toThrow(
      InvalidAccessTokenError,
    );
  });
});
