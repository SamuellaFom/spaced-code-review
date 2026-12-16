export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** An input that cannot satisfy a business rule. */
export class ValidationError extends DomainError {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

/** A review card requested by an application use case does not exist. */
export class ReviewCardNotFoundError extends DomainError {
  constructor(cardId: string) {
    super(`Fiche introuvable : ${cardId}.`);
    this.name = 'ReviewCardNotFoundError';
  }
}

/** A review session has already been started for a business date. */
export class ReviewSessionAlreadyStartedError extends DomainError {
  constructor(date: string) {
    super(`Une session de revue existe déjà pour le ${date}.`);
    this.name = 'ReviewSessionAlreadyStartedError';
  }
}

/** A card cannot be reviewed when it was not proposed by the current session. */
export class ReviewCardNotInSessionError extends DomainError {
  constructor(cardId: string) {
    super(`La fiche ${cardId} ne fait pas partie de la session de revue.`);
    this.name = 'ReviewCardNotInSessionError';
  }
}
