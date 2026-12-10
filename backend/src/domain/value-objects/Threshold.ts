import { DomainError } from "../errors/DomainError";

export class Threshold {
  public readonly value: number;

  private constructor(value: number) {
    this.value = value;
  }

  public static create(value: number): Threshold {
    if (!Number.isFinite(value) || value <= 0) {
      throw new DomainError('Le seuil doit être un nombre strictement positif (> 0).');
    }

    return new Threshold(value);
  }

  public equals(other: Threshold): boolean {
    return this.value === other.value;
  }
}
