import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  InvalidAccessTokenError,
  ManagerWriteForbiddenError,
  MissingJwtSecretError,
  UnknownUserError,
  WrongPasswordError,
} from '../../domain/errors/access-errors';
import {
  InvalidProductFieldError,
  ProductNotFoundError,
  SubcategoryCategoryMismatchError,
  UpcAlreadyExistsError,
} from '../../domain/errors/catalog-errors';

@Catch()
export class TechnicalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (
      exception instanceof MissingJwtSecretError ||
      exception instanceof UnknownUserError ||
      exception instanceof WrongPasswordError ||
      exception instanceof InvalidAccessTokenError
    ) {
      response.status(401).json({ message: exception.message });
      return;
    }

    if (exception instanceof ManagerWriteForbiddenError) {
      response.status(403).json({ message: exception.message });
      return;
    }

    if (exception instanceof ProductNotFoundError) {
      response.status(404).json({ message: exception.message });
      return;
    }

    if (exception instanceof InvalidProductFieldError) {
      response.status(400).json({
        message: exception.message,
        field: exception.field,
      });
      return;
    }

    if (exception instanceof UpcAlreadyExistsError) {
      response.status(400).json({
        message: exception.message,
        field: 'upcCode',
      });
      return;
    }

    if (exception instanceof SubcategoryCategoryMismatchError) {
      response.status(400).json({
        message: exception.message,
        field: exception.field,
      });
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      response
        .status(status)
        .json(typeof body === 'string' ? { message: body } : body);
      return;
    }

    const message =
      exception instanceof Error ? exception.message : String(exception);
    const detail =
      exception instanceof Error ? (exception.stack ?? message) : message;
    response.status(500).json({ message, detail });
  }
}
