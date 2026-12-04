import {
  InvalidAccessTokenError,
  MissingJwtSecretError,
} from '../../domain/errors/access-errors';

export function readJwtSecret(value: string | string[] | undefined): string {
  const secret = first(value)?.trim() ?? '';
  if (!secret) {
    throw new MissingJwtSecretError();
  }
  return secret;
}

export function readBearer(value: string | string[] | undefined): string {
  const header = first(value)?.trim() ?? '';
  const match = /^Bearer\s+(\S+)$/i.exec(header);
  if (!match?.[1]) {
    throw new InvalidAccessTokenError(
      header ? 'El token no es válido' : 'Falta el token',
    );
  }
  return match[1];
}

export function readWriteToken(
  bodyToken: unknown,
  queryToken?: string | string[],
): string {
  if (typeof bodyToken === 'string' && bodyToken.trim() !== '') {
    return bodyToken.trim();
  }
  const query = first(queryToken)?.trim() ?? '';
  const bodyTokenMissing =
    bodyToken === undefined || bodyToken === null || bodyToken === '';
  if (query && bodyTokenMissing) {
    return query;
  }
  throw new InvalidAccessTokenError('Falta el token');
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
