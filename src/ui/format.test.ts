import { describe, expect, it } from 'vitest';
import { Decimal } from '../game/numbers';
import { formatAmount, formatDuration, formatRate, formatSeconds, unitFor } from './format';

describe('formatare', () => {
  it.each([
    ['0', '0'],
    ['14.99', '14'],
    ['999', '999'],
    ['1000', '1.00K'],
    ['1239', '1.23K'],
    ['45678', '45.6K'],
    ['999999', '999K'],
    ['1500000', '1.50M'],
    ['2.3e9', '2.30B'],
    ['4.5e12', '4.50T'],
    ['1e15', '1.00aa'],
    ['1.5e17', '150aa'],
    ['7e20', '700ab'],
    ['3e24', '3.00ad'],
    ['2.68e26', '268ad'],
    ['1.24e22', '12.4ac'],
    ['1e400', '10.0ey'],
  ])('suma %s apare ca %s', (value, expected) => {
    expect(formatAmount(new Decimal(value))).toBe(expected);
  });

  it('după az urmează ba', () => {
    expect(unitFor(5)).toBe('aa');
    expect(unitFor(30)).toBe('az');
    expect(unitFor(31)).toBe('ba');
  });

  it.each([
    [0, '0'],
    [2.5, '2.5'],
    [9.99, '9.9'],
    [60, '60'],
    [1500, '1.50K'],
  ])('producția %s apare ca %s', (value, expected) => {
    expect(formatRate(value)).toBe(expected);
  });

  it.each([
    [0.125, '0.13s'],
    [1, '1s'],
    [48, '48s'],
    [96, '1m 36s'],
  ])('un task de %s secunde apare ca %s', (seconds, expected) => {
    expect(formatSeconds(seconds)).toBe(expected);
  });

  it.each([
    [90, '1 min'],
    [3600, '1 h'],
    [5400, '1 h 30 min'],
    [86400, '1 day'],
    [2 * 86400 + 3 * 3600, '2 days 3 h'],
  ])('o absență de %s secunde apare ca %s', (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected);
  });
});
