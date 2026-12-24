import { describe, expect, it } from 'vitest';
import { LEVELS, SEASONS } from './config';

describe('sezoanele', () => {
  it('cuprind toate sectoarele, în ordine, fiecare o singură dată', () => {
    expect(SEASONS.flatMap((season) => season.sectors)).toEqual(LEVELS.map((_, sector) => sector));
  });
});
