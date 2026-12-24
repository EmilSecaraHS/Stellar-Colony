import { describe, expect, it, vi } from 'vitest';
import { LEVELS } from '../data/config';
import { PARTS } from '../game/worldTree';
import { isClear, meteoriteSpots } from '../ui/mapLayout';
import { propSpots } from './propSpots';
import { SECTOR_LOOKS } from './sectors';
import { DRAWN_PARTS } from './worldTree';

// Texturile întreabă doar pe ce platformă rulează; React Native nu se poate încărca în teste.
vi.mock('react-native', () => ({ Platform: { OS: 'web' } }));

/** Toate culorile dintr-un obiect, oricât de adânc. */
const strings = (value: unknown): string[] => (typeof value === 'string' ? [value] : typeof value === 'object' && value !== null ? Object.values(value).flatMap(strings) : []);

describe('înfățișarea sectoarelor', () => {
  it('fiecare sector are cerul, solul și planeta lui', () => {
    expect(SECTOR_LOOKS).toHaveLength(LEVELS.length);
    for (const pick of [(l: (typeof SECTOR_LOOKS)[number]) => l.planet, (l: (typeof SECTOR_LOOKS)[number]) => l.space, (l: (typeof SECTOR_LOOKS)[number]) => l.ground.light]) {
      expect(new Set(SECTOR_LOOKS.map(pick)).size).toBe(LEVELS.length);
    }
  });

  it('are doar culori pe care le înțelege și desenul texturilor (#rrggbb sau rgba)', () => {
    for (const look of SECTOR_LOOKS) {
      const colors = strings(look).filter((text) => text.startsWith('#') || text.startsWith('rgb'));
      expect(colors.length).toBeGreaterThan(20);
      for (const color of colors) expect(color).toMatch(/^#[0-9a-f]{6}$|^rgba\(\d+,\d+,\d+,[\d.]+\)$/);
    }
  });

  it('planeta mare se vede întreagă pe ecranul de telefon de la pornire', () => {
    for (const look of SECTOR_LOOKS) {
      const [x, y] = look.bodies[0].at;
      // Pe un telefon, harta e de circa 1,5 ori mai înaltă decât lată.
      expect(Math.abs(x) * 1.5).toBeLessThan(0.7);
      expect(y).toBeGreaterThan(0.44);
      expect(y).toBeLessThan(1);
    }
  });
});

describe('formațiunile de pe sol', () => {
  it('nu acoperă clădirile, culoarul, portalul sau meteoriții', () => {
    LEVELS.forEach((level, sector) => {
      const meteorites = meteoriteSpots(sector, level.meteorites.count);
      const spots = propSpots(sector, meteorites);
      expect(spots.length).toBeGreaterThan(40);
      for (const [x, y] of spots) {
        expect(isClear(x, y, 50)).toBe(true);
        for (const [mx, my] of meteorites) expect(Math.hypot(mx - x, my - y)).toBeGreaterThan(100);
      }
      expect(propSpots(sector, meteorites)).toEqual(spots);
    });
  });
});

describe('Copacul-lume pe cer', () => {
  it('are un desen pentru fiecare parte a sezonului', () => {
    expect(DRAWN_PARTS).toBe(PARTS);
  });
});
