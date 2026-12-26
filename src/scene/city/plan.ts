// Ce clădiri are fiecare bucată a orașului: aceleași locuri în toate orașele, cu clădirile fiecăruia.
import { LANDMARK } from '../../game/city';
import { seeded } from '../scenery/kit';
import { Block, type CityLook, type Moving } from './block';
import { LOT_SIZE } from './layout';
import { LOOKS_ONE } from './looksOne';
import { LOOKS_THREE } from './looksThree';
import { LOOKS_TWO } from './looksTwo';

export const CITY_LOOKS: readonly CityLook[] = [...LOOKS_ONE, ...LOOKS_TWO, ...LOOKS_THREE];
export const cityLookOf = (city: number) => CITY_LOOKS[city % CITY_LOOKS.length];

type Kind = 'small' | 'mid' | 'tall';
/** O clădire pe parcelă: felul, locul, întoarcerea și mărimea. */
type Placed = readonly [Kind, number, number, number, number];

/** Aceeași parcelă, în oglindă. */
const mirror = (plan: readonly Placed[]): Placed[] => plan.map(([kind, x, z, turn, size]) => [kind, -x, z, -turn, size]);

const CORNER: readonly Placed[] = [
  ['mid', -0.14, -0.2, 0.12, 0.92],
  ['small', 0.4, -0.3, -0.2, 0.95],
  ['small', 0.36, 0.26, -0.5, 1],
  ['small', -0.34, 0.38, 0.2, 0.85],
];
const MARKET: readonly Placed[] = [
  ['small', -0.36, -0.32, 0.3, 1.05],
  ['small', 0.02, -0.4, 0, 1.1],
  ['small', 0.38, -0.3, -0.3, 1],
  ['small', -0.4, 0.2, 0.7, 0.9],
  ['small', 0.4, 0.22, -0.7, 0.95],
];
const GATE: readonly Placed[] = [
  ['mid', 0, -0.2, 0, 1.08],
  ['small', -0.42, 0.32, 0.5, 0.8],
  ['small', 0.42, 0.32, -0.5, 0.8],
];
const STREET: readonly Placed[] = [
  ['tall', -0.24, -0.24, 0.1, 0.78],
  ['mid', 0.22, -0.14, -0.1, 0.74],
  ['small', -0.32, 0.34, 0.3, 0.9],
  ['small', 0.2, 0.4, -0.1, 0.8],
];
const SQUARE: readonly Placed[] = [
  ['mid', 0.14, -0.24, -0.08, 0.98],
  ['tall', -0.4, -0.3, 0.2, 0.62],
  ['small', -0.36, 0.3, 0.4, 0.95],
  ['small', 0.4, 0.34, -0.4, 0.85],
];
const HEIGHTS: readonly Placed[] = [
  ['tall', -0.1, -0.18, 0.1, 1.12],
  ['tall', 0.36, 0.1, -0.5, 0.74],
  ['small', -0.36, 0.36, 0.4, 0.95],
];

const PLANS: readonly (readonly Placed[])[] = [CORNER, MARKET, GATE, mirror(MARKET), mirror(CORNER), STREET, SQUARE, mirror(SQUARE), mirror(STREET), HEIGHTS, mirror(HEIGHTS)];

/** Construiește bucata de pe locul `slot` a unui oraș; întoarce și partea care se mișcă, dacă are. */
export function buildLot(city: number, slot: number): { block: Block; moving: Moving | null } {
  const look = cityLookOf(city);
  const block = new Block(look, seeded(1 + city * 131 + slot * 17));
  // Primele numere ale unei semințe mici seamănă între ele.
  for (let i = 0; i < 5; i++) block.rand();
  block.box(look.trim, LOT_SIZE, 0.05, LOT_SIZE);
  if (slot === LANDMARK) {
    let moving: Moving | null = null;
    block.at(0, 0.05, 0, 0, 1, () => (moving = look.landmark(block) ?? null));
    return { block, moving };
  }
  for (const [kind, x, z, turn, size] of PLANS[slot]) block.at(x, 0.05, z, turn, size, look[kind]);
  // Felinarele de pe stradă.
  for (const x of [-0.53, 0.53]) {
    block.tube(look.trim, 0.01, 0.014, 0.2, x, 0.05, 0.53, 5);
    block.lamp(0.028, x, 0.26, 0.53);
  }
  return { block, moving: null };
}
