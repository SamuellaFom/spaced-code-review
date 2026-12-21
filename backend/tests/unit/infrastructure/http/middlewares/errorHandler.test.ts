import { describe, expect, it } from 'vitest';
import {
  DomainError,
  ReviewCardNotFoundError,
  ReviewCardNotInSessionError,
  ReviewSessionAlreadyStartedError,
} from '../../../../../src/domain/errors/DomainError';
import { toHttpError } from '../../../../../src/infrastructure/http/middlewares/errorHandler';

describe('toHttpError', () => {
  it.each([
    [new DomainError('Le seuil doit être positif.'), 400, 'Le seuil doit être positif.'],
    [
      new ReviewCardNotInSessionError('card-1'),
      400,
      'La fiche card-1 ne fait pas partie de la session de revue.',
    ],
    [new ReviewCardNotFoundError('card-1'), 404, 'Fiche introuvable : card-1.'],
    [
      new ReviewSessionAlreadyStartedError('2026-12-16'),
      409,
      'Une session de revue existe déjà pour le 2026-12-16.',
    ],
  ])('maps %s to HTTP %i', (error, status, message) => {
    expect(toHttpError(error)).toEqual({ status, message });
  });

  it('hides unexpected error details', () => {
    expect(toHttpError(new Error('database password leaked'))).toEqual({
      status: 500,
      message: 'Une erreur interne est survenue.',
    });
  });

  it.each([
    [
      { status: 400, type: 'entity.parse.failed' },
      { status: 400, message: 'Le corps de la requête doit être un JSON valide.' },
    ],
    [
      { status: 413, type: 'entity.too.large' },
      { status: 413, message: 'Le corps de la requête est trop volumineux.' },
    ],
    [
      { status: 415, type: 'charset.unsupported' },
      { status: 415, message: 'Le jeu de caractères de la requête n’est pas pris en charge.' },
    ],
    [
      { status: 415, type: 'encoding.unsupported' },
      { status: 415, message: 'L’encodage de la requête n’est pas pris en charge.' },
    ],
  ])('maps JSON parser errors safely', (error, expected) => {
    expect(toHttpError(error)).toEqual(expected);
  });

  it('treats an unknown parser error type as an internal error', () => {
    expect(toHttpError({ status: 400, type: 'unknown.type' })).toEqual({
      status: 500,
      message: 'Une erreur interne est survenue.',
    });
  });
});
