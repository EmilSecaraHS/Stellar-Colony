import { describe, expect, it } from 'vitest';
import { placeCard, type Box } from './placement';

const bounds: Box = { left: 0, top: 150, width: 390, height: 620 };
const card = { width: 240, height: 230 };
const tile = (left: number, top: number): Box => ({ left, top, width: 128, height: 128 });

const inside = (p: { left: number; top: number }) =>
  p.left >= bounds.left && p.top >= bounds.top && p.left + card.width <= bounds.left + bounds.width && p.top + card.height <= bounds.top + bounds.height;

describe('locul cardului', () => {
  it('stă deasupra plăcii, cu săgeata spre centrul ei', () => {
    const p = placeCard(tile(30, 520), card, bounds);
    expect(p.side).toBe('above');
    expect(p.top + card.height).toBeLessThan(520);
    expect(p.left + p.arrow).toBeCloseTo(30 + 64);
  });

  it('trece dedesubt când sus nu încape', () => {
    const p = placeCard(tile(130, 170), card, bounds);
    expect(p.side).toBe('below');
    expect(p.top).toBeGreaterThan(170 + 128);
  });

  it('trece lateral când nu încape nici sus, nici jos', () => {
    const tall: Box = { left: 0, top: 300, width: 100, height: 300 };
    const p = placeCard(tall, card, bounds);
    expect(p.side).toBe('right');
    expect(p.left).toBeGreaterThan(100);
  });

  it.each([
    ['în stânga sus', tile(-60, 160)],
    ['în dreapta jos', tile(330, 700)],
    ['în afara zonei', tile(500, 900)],
  ])('nu iese din ecran: placă %s', (_name, anchor) => {
    expect(inside(placeCard(anchor, card, bounds))).toBe(true);
  });

  it('săgeata nu ajunge pe colțurile cardului', () => {
    const p = placeCard(tile(-100, 520), card, bounds);
    expect(p.arrow).toBeGreaterThanOrEqual(18);
    expect(p.arrow).toBeLessThanOrEqual(card.width - 18);
  });
});
