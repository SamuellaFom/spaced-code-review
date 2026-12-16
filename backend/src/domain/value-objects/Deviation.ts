import { Threshold } from './Threshold';

export const MINOR_DEVIATION_LIMIT = 0.2;
const ROUNDING_TOLERANCE = 1e-9;

export class Deviation {
    private constructor(public readonly rate: number) { }

    public static between(measuredValue: number, threshold: Threshold): Deviation {
        const gap = Math.abs(measuredValue - threshold.value);
        const rate = gap / threshold.value;
        return new Deviation(rate);
    }

    public get isMinor(): boolean {
        return this.rate <= MINOR_DEVIATION_LIMIT + ROUNDING_TOLERANCE;
    }
}