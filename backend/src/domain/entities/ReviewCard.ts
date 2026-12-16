import { DomainError } from '../errors/DomainError';
import { Evaluation } from '../value-objects/Evaluation';
import { Level } from '../value-objects/Level';
import { Metric } from '../value-objects/Metric';
import { Threshold } from '../value-objects/Threshold';

export interface NewReviewCard {
    readonly id: string;
    readonly ownerId: string;
    readonly module: string;
    readonly metric: Metric;
    readonly threshold: Threshold;
    readonly tags?: readonly string[];
}

export interface ReviewCardState {
    readonly id: string;
    readonly ownerId: string;
    readonly module: string;
    readonly metric: Metric;
    readonly threshold: Threshold;
    readonly tags: readonly string[];
    readonly level: Level;
    readonly lastReviewDate: string | null;
}

export interface ReviewInput {
    readonly measuredValue: number;
    readonly reviewDate: string;
    readonly forceConformity?: boolean;
}

export interface ReviewResult {
    readonly card: ReviewCard;
    readonly evaluation: Evaluation;
    readonly previousLevel: Level;
    readonly waived: boolean;
}

export class ReviewCard {
    private constructor(private readonly state: ReviewCardState) { }

    public static create(data: NewReviewCard): ReviewCard {
        const module = data.module.trim();
        if (module === '') {
            throw new DomainError('Le module à surveiller est obligatoire.');
        }

        return new ReviewCard({
            ...data,
            module,
            tags: ReviewCard.normalizeTags(data.tags ?? []),
            level: Level.initial(),
            lastReviewDate: null,
        });
    }

    public static restore(state: ReviewCardState): ReviewCard {
        return new ReviewCard(state);
    }

    public get id(): string {
        return this.state.id;
    }

    public get ownerId(): string {
        return this.state.ownerId;
    }

    public get module(): string {
        return this.state.module;
    }

    public get metric(): Metric {
        return this.state.metric;
    }

    public get threshold(): Threshold {
        return this.state.threshold;
    }

    public get tags(): readonly string[] {
        return this.state.tags;
    }

    public get level(): Level {
        return this.state.level;
    }

    public get lastReviewDate(): string | null {
        return this.state.lastReviewDate;
    }

    public evaluate(measuredValue: number): Evaluation {
        return Evaluation.of(this.metric, this.threshold, measuredValue);
    }

    public review(input: ReviewInput): ReviewResult {
        const evaluation = this.evaluate(input.measuredValue);
        const waived = Boolean(input.forceConformity) && !evaluation.isConform;
        const nextLevel = waived ? this.level.promote() : this.levelAfter(evaluation);

        const reviewedCard = new ReviewCard({
            ...this.state,
            level: nextLevel,
            lastReviewDate: input.reviewDate,
        });

        return { card: reviewedCard, evaluation, previousLevel: this.level, waived };
    }

    private levelAfter(evaluation: Evaluation): Level {
        switch (evaluation.conformity) {
            case 'CONFORM':
                return this.level.promote();
            case 'MINOR_DEVIATION':
                return this.level.stepBack();
            case 'MAJOR_DEVIATION':
                return this.level.resetToFirst();
        }
    }

    private static normalizeTags(tags: readonly string[]): string[] {
        const cleaned = tags.map((tag) => tag.trim()).filter((tag) => tag !== '');
        return [...new Set(cleaned)];
    }
}