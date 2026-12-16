import type { ErrorRequestHandler } from 'express';
import {
  DomainError,
  ReviewCardNotFoundError,
  ReviewSessionAlreadyStartedError,
} from '../../../domain/errors/DomainError';

export interface HttpError {
  readonly status: number;
  readonly message: string;
}

interface JsonParserError {
  readonly status: number;
  readonly type: string;
}

export function toHttpError(error: unknown): HttpError {
  if (isJsonParserError(error, 'entity.parse.failed', 400)) {
    return { status: 400, message: 'Le corps de la requête doit être un JSON valide.' };
  }

  if (isJsonParserError(error, 'entity.too.large', 413)) {
    return { status: 413, message: 'Le corps de la requête est trop volumineux.' };
  }

  if (isJsonParserError(error, 'charset.unsupported', 415)) {
    return { status: 415, message: 'Le jeu de caractères de la requête n’est pas pris en charge.' };
  }

  if (error instanceof ReviewCardNotFoundError) {
    return { status: 404, message: error.message };
  }

  if (error instanceof ReviewSessionAlreadyStartedError) {
    return { status: 409, message: error.message };
  }

  if (error instanceof DomainError) {
    return { status: 400, message: error.message };
  }

  return { status: 500, message: 'Une erreur interne est survenue.' };
}

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  const httpError = toHttpError(error);
  response.status(httpError.status).json({ message: httpError.message });
};

function isJsonParserError(
  error: unknown,
  type: JsonParserError['type'],
  status: JsonParserError['status'],
): error is JsonParserError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    'type' in error &&
    error.status === status &&
    error.type === type
  );
}
