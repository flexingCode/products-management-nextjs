import { createHmac, timingSafeEqual } from 'node:crypto';
import type {
  AccessIdentity,
  AccessTokenIssuer,
} from '../../domain/auth/access-token';
import { InvalidAccessTokenError } from '../../domain/errors/access-errors';
import type { UserRole } from '../../domain/entities/user';

export class HmacAccessToken implements AccessTokenIssuer {
  sign(identity: AccessIdentity, secret: string): string {
    const header = encode({ alg: 'HS256', typ: 'JWT' });
    const payload = encode({
      username: identity.username,
      role: identity.role,
    });
    const unsigned = `${header}.${payload}`;
    const signature = createHmac('sha256', secret)
      .update(unsigned)
      .digest('base64url');
    return `${unsigned}.${signature}`;
  }

  verify(token: string, secret: string): AccessIdentity {
    const parts = token.split('.');
    if (parts.length !== 3 || parts.some((part) => part.length === 0)) {
      throw new InvalidAccessTokenError();
    }
    const [headerPart, payloadPart, signature] = parts as [
      string,
      string,
      string,
    ];
    const header = decodeObject(headerPart);
    if (!header || header.alg !== 'HS256') {
      throw new InvalidAccessTokenError();
    }
    const expected = createHmac('sha256', secret)
      .update(`${headerPart}.${payloadPart}`)
      .digest('base64url');
    if (!safeEqual(signature, expected)) {
      throw new InvalidAccessTokenError();
    }
    const payload = decodeObject(payloadPart);
    if (!payload || payload.exp !== undefined) {
      throw new InvalidAccessTokenError();
    }
    if (typeof payload.username !== 'string' || payload.username.trim() === '') {
      throw new InvalidAccessTokenError();
    }
    if (!isRole(payload.role)) {
      throw new InvalidAccessTokenError();
    }
    return { username: payload.username, role: payload.role };
  }
}

function encode(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

function decodeObject(value: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(
      Buffer.from(value, 'base64url').toString('utf8'),
    );
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

function isRole(value: unknown): value is UserRole {
  return value === 'admin' || value === 'manager';
}

function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}
