export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ReviewCardNotFoundError extends DomainError {
  constructor(cardId: string) {
    super(`Fiche introuvable : ${cardId}.`);
    this.name = 'ReviewCardNotFoundError';
  }
}

export class ReviewSessionAlreadyStartedError extends DomainError {
  constructor(date: string) {
    super(`Une session de revue existe déjà pour le ${date}.`);
    this.name = 'ReviewSessionAlreadyStartedError';
  }
}

export class NoReviewSessionStartedError extends DomainError {
  constructor() {
    super("Aucune session de revue n'a été démarrée.");
    this.name = 'NoReviewSessionStartedError';
  }
}

export class ReviewCardNotInSessionError extends DomainError {
  constructor(cardId: string) {
    super(`La fiche ${cardId} ne fait pas partie de la session de revue.`);
    this.name = 'ReviewCardNotInSessionError';
  }
}
