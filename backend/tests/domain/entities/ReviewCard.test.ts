import { describe, it, expect, beforeEach } from 'vitest';
import { ReviewCard } from '../../../src/domain/entities/ReviewCard';
import { Metric } from '../../../src/domain/value-objects/Metric';
import { Threshold } from '../../../src/domain/value-objects/Threshold';
import { registerDefaultMetrics } from '../../../src/domain/value-objects/registerDefaultMetrics';
import { DomainError } from '../../../src/domain/errors/DomainError';
import { Level } from '../../../src/domain/value-objects/Level';

const REVIEW_DATE = '2026-12-16';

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

function complexityCardAt(levelCode: string): ReviewCard {
    const card = newComplexityCard();
    return ReviewCard.restore({
        id: card.id,
        ownerId: card.ownerId,
        module: card.module,
        metric: card.metric,
        threshold: card.threshold,
        tags: card.tags,
        level: Level.fromCode(levelCode),
        lastReviewDate: '2026-12-01',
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

    describe('review', () => {
        it('should promote a conform card and records the review date', () => {
            const result = newComplexityCard().review({ measuredValue: 8, reviewDate: REVIEW_DATE });

            expect(result.card.level.code).toBe('LEVEL_2');
            expect(result.card.lastReviewDate).toBe(REVIEW_DATE);
            expect(result.previousLevel.code).toBe('LEVEL_1');
            expect(result.evaluation.conformity).toBe('CONFORM');
            expect(result.waived).toBe(false);
        });

        it('should step back one level on a minor deviation', () => {
            const result = complexityCardAt('LEVEL_3').review({ measuredValue: 12, reviewDate: REVIEW_DATE });

            expect(result.card.level.code).toBe('LEVEL_2');
        });

        it('should keep a LEVEL_1 card at LEVEL_1 on a minor deviation', () => {
            const result = newComplexityCard().review({ measuredValue: 12, reviewDate: REVIEW_DATE });

            expect(result.card.level.code).toBe('LEVEL_1');
        });

        it('should go back to LEVEL_1 on a major deviation', () => {
            const result = complexityCardAt('LEVEL_5').review({ measuredValue: 13, reviewDate: REVIEW_DATE });

            expect(result.card.level.code).toBe('LEVEL_1');
        });

        it('should stabilize a conform LEVEL_6 card', () => {
            const result = complexityCardAt('LEVEL_6').review({ measuredValue: 10, reviewDate: REVIEW_DATE });

            expect(result.card.level.code).toBe('STABILIZED');
        });

        it('should promote on a waiver even with a major deviation, and keeps the real evaluation', () => {
            const result = complexityCardAt('LEVEL_2').review({
                measuredValue: 30,
                reviewDate: REVIEW_DATE,
                forceConformity: true,
            });

            expect(result.card.level.code).toBe('LEVEL_3');
            expect(result.waived).toBe(true);
            expect(result.evaluation.conformity).toBe('MAJOR_DEVIATION');
        });

        it('should not mark a waiver when the measure was already conform', () => {
            const result = newComplexityCard().review({
                measuredValue: 5,
                reviewDate: REVIEW_DATE,
                forceConformity: true,
            });

            expect(result.waived).toBe(false);
            expect(result.card.level.code).toBe('LEVEL_2');
        });

        it('should refuse to review a stabilized card', () => {
            const stabilized = complexityCardAt('STABILIZED');

            expect(() => stabilized.review({ measuredValue: 5, reviewDate: REVIEW_DATE })).toThrow(DomainError);
        });

        it('should never change the original card (immutability)', () => {
            const card = newComplexityCard();

            card.review({ measuredValue: 8, reviewDate: REVIEW_DATE });

            expect(card.level.code).toBe('LEVEL_1');
            expect(card.lastReviewDate).toBeNull();
        });
    });
});