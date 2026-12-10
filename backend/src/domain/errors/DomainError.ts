// backend/src/domain/errors/DomainError.ts

export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class EntityNotFoundError extends DomainError {
  constructor(message: string) {
    super(message);
    this.name = 'EntityNotFoundError';
  }
}

export class BusinessConflictError extends DomainError {
  constructor(message: string) {
    super(message);
    this.name = 'BusinessConflictError';
  }
}
