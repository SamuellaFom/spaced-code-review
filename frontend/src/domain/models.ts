/**
 * Front-end models, written by hand from docs/swagger.yaml.
 * The domain does not import the generated Swagger types: a type test checks they stay equal.
 */

export type MetricCode =
  | 'TEST_COVERAGE'
  | 'CYCLOMATIC_COMPLEXITY'
  | 'FUNCTION_LENGTH'
  | 'PARAMETER_COUNT'
  | 'DUPLICATION_RATE';

/** AT_LEAST: conform when measure ≥ threshold. AT_MOST: conform when measure ≤ threshold. */
export type Comparison = 'AT_LEAST' | 'AT_MOST';

/** STABILIZED: the card has left the review system. */
export type Level =
  'LEVEL_1' | 'LEVEL_2' | 'LEVEL_3' | 'LEVEL_4' | 'LEVEL_5' | 'LEVEL_6' | 'STABILIZED';

export type Conformity = 'CONFORM' | 'MINOR_DEVIATION' | 'MAJOR_DEVIATION';

export interface Metric {
  code: MetricCode;
  label: string;
  unit: string;
  comparison: Comparison;
}

/** The data a user enters to create a card. */
export interface NewCard {
  module: string;
  metric: MetricCode;
  threshold: number;
  tags?: string[];
}

export type Card = NewCard & {
  id: string;
  level: Level;
  /** ISO date (YYYY-MM-DD), null when the card was never reviewed. */
  lastReviewDate?: string | null;
};

export interface ReviewSessionRequest {
  /** ISO date (YYYY-MM-DD). Defaults to today on the server. */
  date?: string;
}

export interface ReviewSession {
  date: string;
  cards: Card[];
}

export interface Measure {
  measuredValue: number;
}

export interface Evaluation {
  measuredValue: number;
  threshold: number;
  comparison: Comparison;
  /** Relative deviation from the threshold, as a fraction (0.2 = 20 %). 0 when conform. */
  deviationRate: number;
  conformity: Conformity;
}

export interface Review {
  measuredValue: number;
  /** Waiver: the card counts as conform whatever the measure. */
  forceConformity?: boolean;
}

export interface ReviewOutcome {
  card: Card;
  evaluation: Evaluation;
  previousLevel: Level;
  /** True when conformity was forced by a waiver. */
  waived: boolean;
}
