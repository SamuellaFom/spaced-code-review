import { describe, it, expect, beforeEach } from 'vitest';
import { ReviewCard } from '../../../src/domain/entities/ReviewCard';
import { Metric } from '../../../src/domain/value-objects/Metric';
import { Threshold } from '../../../src/domain/value-objects/Threshold';
import { registerDefaultMetrics } from '../../../src/domain/value-objects/registerDefaultMetrics';
import { DomainError } from '../../../src/domain/errors/DomainError';

function newComplexityCard(tags: string[] = []): ReviewCard {
    return ReviewCard.create({
        id: 'card-1',
        ownerId: 'user-1',
        module: 'src/order/OrderService.ts',
        metric: Metric.fromCode('CYCLOMATIC_COMPLEXITY'),
        threshold: Threshold.create(10),
        tags,
    });
}

describe('ReviewCard', () => {
    beforeEach(() => {
        Metric.clearRegistry();
        registerDefaultMetrics();
    });

    describe('creation', () => {
        it('should start at LEVEL_1 and have never been reviewed', () => {
            const card = newComplexityCard();

            expect(card.level.code).toBe('LEVEL_1');
            expect(card.lastReviewDate).toBeNull();
        });

        it('should trim the module path', () => {
            const card = ReviewCard.create({
                id: 'card-1',
                ownerId: 'user-1',
                module: '  src/order/OrderService.ts  ',
                metric: Metric.fromCode('CYCLOMATIC_COMPLEXITY'),
                threshold: Threshold.create(10),
            });

            expect(card.module).toBe('src/order/OrderService.ts');
        });

        it('should reject an empty module', () => {
            expect(() =>
                ReviewCard.create({
                    id: 'card-1',
                    ownerId: 'user-1',
                    module: '   ',
                    metric: Metric.fromCode('CYCLOMATIC_COMPLEXITY'),
                    threshold: Threshold.create(10),
                }),
            ).toThrow(DomainError);
        });

        it('should clean tags (trimmed, no empty tag, no duplicate)', () => {
            const card = newComplexityCard([' back ', 'domain', 'back', '']);

            expect(card.tags).toEqual(['back', 'domain']);
        });
    });

    describe('evaluate', () => {
        it('should evaluate a measure without changing the card', () => {
            const card = newComplexityCard();

            const evaluation = card.evaluate(13);

            expect(evaluation.conformity).toBe('MAJOR_DEVIATION');
            expect(card.level.code).toBe('LEVEL_1');
            expect(card.lastReviewDate).toBeNull();
        });
    });
});