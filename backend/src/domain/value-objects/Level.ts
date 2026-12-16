import { DomainError } from '../errors/DomainError';

const LEVEL_ORDER = [
    'LEVEL_1',
    'LEVEL_2',
    'LEVEL_3',
    'LEVEL_4',
    'LEVEL_5',
    'LEVEL_6',
    'STABILIZED',
] as const;

export type LevelCode = (typeof LEVEL_ORDER)[number];

export class Level {
    private constructor(public readonly code: LevelCode) { }

    public static initial(): Level {
        return new Level('LEVEL_1');
    }

    public static fromCode(code: string): Level {
        if (!Level.isLevelCode(code)) {
            throw new DomainError(`Niveau inconnu : "${code}".`);
        }
        return new Level(code);
    }

    public get isStabilized(): boolean {
        return this.code === 'STABILIZED';
    }

    public promote(): Level {
        this.ensureNotStabilized();
        return new Level(LEVEL_ORDER[this.rank + 1]);
    }

    public stepBack(): Level {
        this.ensureNotStabilized();
        const previousRank = Math.max(this.rank - 1, 0);
        return new Level(LEVEL_ORDER[previousRank]);
    }


    public resetToFirst(): Level {
        this.ensureNotStabilized();
        return Level.initial();
    }

    public equals(other: Level): boolean {
        return this.code === other.code;
    }

    private get rank(): number {
        return LEVEL_ORDER.indexOf(this.code);
    }

    private ensureNotStabilized(): void {
        if (this.isStabilized) {
            throw new DomainError('Une fiche stabilisée ne change plus de niveau.');
        }
    }

    private static isLevelCode(code: string): code is LevelCode {
        return (LEVEL_ORDER as readonly string[]).includes(code);
    }
}
