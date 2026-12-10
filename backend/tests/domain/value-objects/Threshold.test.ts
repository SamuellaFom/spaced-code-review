import { describe, it, expect } from 'vitest';
import { Threshold } from '../../../src/domain/value-objects/Threshold';

describe('Threshold Value Object', () => {
  it('should create a valid Threshold when value is strictly positive', () => {
    const threshold = Threshold.create(10);
    expect(threshold.value).toBe(10);
  });
})
