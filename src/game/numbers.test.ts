import { describe, expect, it } from 'vitest';
import { Decimal } from './numbers';

describe('numere mari', () => {
  it('trec de limita tipului number', () => {
    const urias = new Decimal('1e400').times(10);
    expect(urias.exponent).toBe(401);
  });
});
