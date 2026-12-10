import { describe, it, expect } from 'vitest';
import { Threshold } from '../../../src/domain/value-objects/Threshold';

describe('Threshold Value Object', () => {
  it('should create a valid Threshold when value is strictly positive', () => {
    const threshold = Threshold.create(10);
    expect(threshold.value).toBe(10);
  });

  it('should compare two Thresholds by their numeric value', () => {
  const t1 = Threshold.create(10);
  const t2 = Threshold.create(10);
  const t3 = Threshold.create(1);


  expect(t1.equals(t2)).toBe(true);
  expect(t1.equals(t3)).toBe(false);
});
})
