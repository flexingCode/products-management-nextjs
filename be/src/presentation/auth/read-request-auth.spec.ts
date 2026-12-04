import {
  InvalidAccessTokenError,
  MissingJwtSecretError,
} from '../../domain/errors/access-errors';
import {
  readBearer,
  readJwtSecret,
  readWriteToken,
} from './read-request-auth';

describe('request access', () => {
  it('fails when the jwt secret header is missing', () => {
    expect(() => readJwtSecret(undefined)).toThrow(MissingJwtSecretError);
    expect(() => readJwtSecret('   ')).toThrow(MissingJwtSecretError);
  });

  it('fails when the bearer token is missing or not a bearer token', () => {
    expect(() => readBearer(undefined)).toThrow(InvalidAccessTokenError);
    expect(() => readBearer(undefined)).toThrow('Falta el token');
    expect(() => readBearer('Token abc')).toThrow(InvalidAccessTokenError);
  });

  it('fails when a write has no token in the body or the query', () => {
    expect(() => readWriteToken(undefined)).toThrow(InvalidAccessTokenError);
    expect(() => readWriteToken('')).toThrow('Falta el token');
    expect(readWriteToken(undefined, 'access-token')).toBe('access-token');
  });
});