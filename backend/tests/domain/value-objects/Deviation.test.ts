import { describe, it, expect } from 'vitest';
import { Deviation } from '../../../src/domain/value-objects/Deviation';
import { Threshold } from '../../../src/domain/value-objects/Threshold';

describe('Deviation', () => {
  it('should be relative to the threshold: |12 - 10| / 10 = 20 %', () => {
    const deviation = Deviation.between(12, Threshold.create(10));

    expect(deviation.rate).toBeCloseTo(0.2);
  });

  it('should be minor when exactly 20 % (subject example: threshold 10, measure 12)', () => {
    expect(Deviation.between(12, Threshold.create(10)).isMinor).toBe(true);
  });

  it('should be major above 20 % (subject example: threshold 10, measure 13)', () => {
    expect(Deviation.between(13, Threshold.create(10)).isMinor).toBe(false);
  });

  it('should work below the threshold too: coverage 64 for a threshold of 80 is 20 %', () => {
    expect(Deviation.between(64, Threshold.create(80)).isMinor).toBe(true);
  });

  it('should stay minor despite floating-point rounding (threshold 3, measure 3.6)', () => {
    const deviation = Deviation.between(3.6, Threshold.create(3));

    expect(deviation.rate).toBeGreaterThan(0.2); // 0.20000000000000004 in JavaScript
    expect(deviation.isMinor).toBe(true);
  });
});
