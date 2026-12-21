import { describe, expect, it } from 'vitest';
import { parseTags } from '../../../src/infrastructure/ui/tags';

describe('parseTags', () => {
  it('should split on commas and trim each tag', () => {
    expect(parseTags('back,  front ,domain')).toEqual(['back', 'front', 'domain']);
  });

  it('should drop empty tags and duplicates', () => {
    expect(parseTags(' back,, ,back, ')).toEqual(['back']);
  });

  it('should return no tag for a blank text', () => {
    expect(parseTags('   ')).toEqual([]);
  });
});
