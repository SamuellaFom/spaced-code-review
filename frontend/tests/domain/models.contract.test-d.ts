import { describe, expectTypeOf, it } from 'vitest';
import type { ReviewApiPort } from '../../src/application/ports/ReviewApiPort';
import type * as Domain from '../../src/domain/models';
import { SwaggerApiClient } from '../../src/infrastructure/api/SwaggerApiClient';
import type { components } from '../../src/infrastructure/api/swagger.types';

type Schemas = components['schemas'];

/** These checks fail at type-check time when the front models drift from docs/swagger.yaml. */
describe('front models and the Swagger contract', () => {
  it('match the Swagger schemas exactly', () => {
    expectTypeOf<Domain.MetricCode>().toEqualTypeOf<Schemas['MetricCode']>();
    expectTypeOf<Domain.Comparison>().toEqualTypeOf<Schemas['Comparison']>();
    expectTypeOf<Domain.Level>().toEqualTypeOf<Schemas['Level']>();
    expectTypeOf<Domain.Conformity>().toEqualTypeOf<Schemas['Conformity']>();
    expectTypeOf<Domain.Metric>().toEqualTypeOf<Schemas['Metric']>();
    expectTypeOf<Domain.NewCard>().toEqualTypeOf<Schemas['CardUserData']>();
    expectTypeOf<Domain.Card>().toEqualTypeOf<Schemas['Card']>();
    expectTypeOf<Domain.ReviewSessionRequest>().toEqualTypeOf<Schemas['ReviewSessionRequest']>();
    expectTypeOf<Domain.ReviewSession>().toEqualTypeOf<Schemas['ReviewSession']>();
    expectTypeOf<Domain.Measure>().toEqualTypeOf<Schemas['MeasureRequest']>();
    expectTypeOf<Domain.Evaluation>().toEqualTypeOf<Schemas['Evaluation']>();
    expectTypeOf<Domain.Review>().toEqualTypeOf<Schemas['ReviewRequest']>();
    expectTypeOf<Domain.ReviewOutcome>().toEqualTypeOf<Schemas['ReviewOutcome']>();
  });

  it('lets the HTTP client stand in for the port', () => {
    expectTypeOf<SwaggerApiClient>().toExtend<ReviewApiPort>();
  });
});
