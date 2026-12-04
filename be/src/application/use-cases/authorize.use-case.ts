import type {
  AccessIdentity,
  AccessTokenIssuer,
} from '../../domain/auth/access-token';
import { ManagerWriteForbiddenError } from '../../domain/errors/access-errors';

export class AuthorizeUseCase {
  constructor(private readonly tokens: AccessTokenIssuer) {}

  read(token: string, secret: string): AccessIdentity {
    return this.tokens.verify(token, secret);
  }

  write(token: string, secret: string): AccessIdentity {
    const identity = this.tokens.verify(token, secret);
    if (identity.role !== 'admin') {
      throw new ManagerWriteForbiddenError();
    }
    return identity;
  }
}
