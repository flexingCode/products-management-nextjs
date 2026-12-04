import type { UserRole } from '../entities/user';

export type AccessIdentity = {
  username: string;
  role: UserRole;
};

export interface AccessTokenIssuer {
  sign(identity: AccessIdentity, secret: string): string;
  verify(token: string, secret: string): AccessIdentity;
}
