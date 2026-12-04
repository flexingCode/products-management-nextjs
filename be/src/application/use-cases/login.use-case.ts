import type { AccessTokenIssuer } from '../../domain/auth/access-token';
import {
  MissingJwtSecretError,
  UnknownUserError,
  WrongPasswordError,
} from '../../domain/errors/access-errors';
import type { UserRepository } from '../../domain/repositories/user.repository';

export type LoginCommand = {
  username: string;
  password: string;
  secret: string;
};

export class LoginUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly tokens: AccessTokenIssuer,
  ) {}

  async execute(command: LoginCommand): Promise<{ accessToken: string }> {
    if (command.secret.trim() === '') {
      throw new MissingJwtSecretError();
    }
    const user = await this.users.findByEmail(command.username.trim());
    if (!user) {
      throw new UnknownUserError();
    }
    if (user.password !== command.password) {
      throw new WrongPasswordError();
    }
    return {
      accessToken: this.tokens.sign(
        { username: user.email, role: user.role },
        command.secret,
      ),
    };
  }
}
