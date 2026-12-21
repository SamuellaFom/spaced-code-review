import { beforeEach, describe, expect, it } from 'vitest';
import { ReviewCard } from '../../../../../src/domain/entities/ReviewCard';
import { Metric } from '../../../../../src/domain/value-objects/Metric';
import { Threshold } from '../../../../../src/domain/value-objects/Threshold';
import { registerDefaultMetrics } from '../../../../../src/domain/value-objects/registerDefaultMetrics';
import { toCardDto } from '../../../../../src/infrastructure/http/dtos/CardMapper';

describe('toCardDto', () => {
  beforeEach(() => {
    Metric.clearRegistry();
    registerDefaultMetrics();
  });

  it('maps a domain card to the Swagger DTO without exposing the domain object', () => {
    const card = ReviewCard.create({
      id: 'card-1',
      ownerId: 'user-1',
      module: 'src/orders.ts',
      metric: Metric.fromCode('TEST_COVERAGE'),
      threshold: Threshold.create(80),
      tags: ['back'],
    });

    expect(toCardDto(card)).toEqual({
      id: 'card-1',
      module: 'src/orders.ts',
      metric: 'TEST_COVERAGE',
      threshold: 80,
      tags: ['back'],
      level: 'LEVEL_1',
      lastReviewDate: null,
    });
  });
});
