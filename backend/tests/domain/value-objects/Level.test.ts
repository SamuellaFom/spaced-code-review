import { describe, it, expect } from 'vitest';
import { Level } from '../../../src/domain/value-objects/Level';
import { DomainError } from '../../../src/domain/errors/DomainError';


describe('Level', () => {
    it('should starts at LEVEL_1', () => {
        expect(Level.initial().code).toBe('LEVEL_1');
    });

    it('promotes to the next level', () => {
        expect(Level.fromCode('LEVEL_1').promote().code).toBe('LEVEL_2');
        expect(Level.fromCode('LEVEL_5').promote().code).toBe('LEVEL_6');
    });

    it('promotes LEVEL_6 to STABILIZED', () => {
        const stabilized = Level.fromCode('LEVEL_6').promote();

        expect(stabilized.code).toBe('STABILIZED');
        expect(stabilized.isStabilized).toBe(true);
    });

    it('steps back one level', () => {
        expect(Level.fromCode('LEVEL_3').stepBack().code).toBe('LEVEL_2');
    });

    it('stays at LEVEL_1 when stepping back from LEVEL_1', () => {
        expect(Level.fromCode('LEVEL_1').stepBack().code).toBe('LEVEL_1');
    });

    it('resets to LEVEL_1 from any level', () => {
        expect(Level.fromCode('LEVEL_5').resetToFirst().code).toBe('LEVEL_1');
    });

    it('never changes the original level (immutability)', () => {
        const level = Level.fromCode('LEVEL_2');

        level.promote();

        expect(level.code).toBe('LEVEL_2');
    });

    it('refuses any transition once stabilized', () => {
        const stabilized = Level.fromCode('STABILIZED');

        expect(() => stabilized.promote()).toThrow(DomainError);
        expect(() => stabilized.stepBack()).toThrow(DomainError);
        expect(() => stabilized.resetToFirst()).toThrow(DomainError);
    });

    it('rejects an unknown level code', () => {
        expect(() => Level.fromCode('LEVEL_7')).toThrow(DomainError);
    });

    it('compares two levels by value', () => {
        expect(Level.fromCode('LEVEL_2').equals(Level.fromCode('LEVEL_2'))).toBe(true);
        expect(Level.fromCode('LEVEL_2').equals(Level.fromCode('LEVEL_3'))).toBe(false);
    });
});