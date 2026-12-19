import { ReviewCard } from '../../../domain/entities/ReviewCard';
import { Metric } from '../../../domain/value-objects/Metric';
import { Threshold } from '../../../domain/value-objects/Threshold';

export const DEMO_CARD_IDS = {
  testCoverage: 'card-test-coverage',
  complexity: 'card-complexity',
  functionLength: 'card-function-length',
} as const;

interface DemoCardSpec {
  id: string;
  module: string;
  metricCode: string;
  threshold: number;
  tags: string[];
}

const DEMO_CARD_SPECS: readonly DemoCardSpec[] = [
  {
    id: DEMO_CARD_IDS.testCoverage,
    module: 'src/domain/orders/OrderService.ts',
    metricCode: 'TEST_COVERAGE',
    threshold: 80,
    tags: ['back', 'domain'],
  },
  {
    id: DEMO_CARD_IDS.complexity,
    module: 'src/infrastructure/http/server.ts',
    metricCode: 'CYCLOMATIC_COMPLEXITY',
    threshold: 10,
    tags: ['back', 'api'],
  },
  {
    id: DEMO_CARD_IDS.functionLength,
    module: 'src/application/use-cases/CreateCard.ts',
    metricCode: 'FUNCTION_LENGTH',
    threshold: 30,
    tags: ['back', 'application'],
  },
];

export function createDemoCards(): ReviewCard[] {
  return DEMO_CARD_SPECS.map((spec) =>
    ReviewCard.create({
      id: spec.id,
      ownerId: 'demo-user',
      module: spec.module,
      metric: Metric.fromCode(spec.metricCode),
      threshold: Threshold.create(spec.threshold),
      tags: spec.tags,
    }),
  );
}
