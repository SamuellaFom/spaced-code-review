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

/** Errors raised by Express' JSON body parser, keyed by their `type`. */
const PARSER_ERRORS: Readonly<Record<string, HttpError>> = {
  'entity.parse.failed': {
    status: 400,
    message: 'Le corps de la requête doit être un JSON valide.',
  },
  'entity.too.large': { status: 413, message: 'Le corps de la requête est trop volumineux.' },
  'charset.unsupported': {
    status: 415,
    message: 'Le jeu de caractères de la requête n’est pas pris en charge.',
  },
  'encoding.unsupported': {
    status: 415,
    message: 'L’encodage de la requête n’est pas pris en charge.',
  },
};

export function toHttpError(error: unknown): HttpError {
  const parserError = toParserHttpError(error);
  if (parserError) {
    return parserError;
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

function toParserHttpError(error: unknown): HttpError | undefined {
  if (typeof error !== 'object' || error === null || !('type' in error)) {
    return undefined;
  }
  const { type } = error;
  return typeof type === 'string' && Object.hasOwn(PARSER_ERRORS, type)
    ? PARSER_ERRORS[type]
    : undefined;
}
