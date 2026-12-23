import { Box3 } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { FACTORIES } from '../data/balance';
import { LEVELS, SECTOR_FACTORIES } from '../data/config';
import { UNITS } from '../game/engine';
import { nameOf } from '../ui/factories';
import { buildModel } from './models';

// Texturile întreabă doar pe ce platformă rulează; React Native nu se poate încărca în teste.
vi.mock('react-native', () => ({ Platform: { OS: 'web' } }));

/** Cât poate ieși o clădire din mijlocul parcelei, pe fiecare axă a ei (parcela e un romb, privită din față). */
const REACH = 0.8;
const MOMENTS = [0, 0.4, 0.9, 1.7, 2.6, 3.8, 5.3, 7.1, 9.4, 12.8];

describe('clădirile fiecărui sector', () => {
  it('fiecare sector are opt fabrici, toate cu nume diferite', () => {
    expect(SECTOR_FACTORIES).toHaveLength(LEVELS.length);
    const names = SECTOR_FACTORIES.flatMap((factories) => factories.map((factory) => factory.name));
    expect(names).toHaveLength(LEVELS.length * FACTORIES.length);
    expect(new Set(names).size).toBe(names.length);
  });

  it('nucleul și Antena își păstrează numele și înălțimea', () => {
    for (const unit of ['core', 'antenna'] as const) {
      for (let sector = 1; sector < LEVELS.length; sector++) {
        expect(nameOf(unit, sector)).toBe(nameOf(unit, 0));
        expect(buildModel(unit, sector).height).toBe(buildModel(unit, 0).height);
      }
    }
  });

  for (let sector = 0; sector < LEVELS.length; sector++) {
    it(`sectorul ${sector + 1}: clădirile stau pe parcela lor, sub înălțimea nucleului, oricând în animație`, () => {
      const tallest = buildModel('core', sector).height;
      for (const unit of UNITS) {
        const { root, height, animate } = buildModel(unit, sector);
        const name = nameOf(unit, sector);
        expect(height, name).toBeLessThanOrEqual(tallest);
        for (const time of MOMENTS) {
          animate(time);
          const box = new Box3().setFromObject(root.levels[0].object, true);
          expect(box.min.y, name).toBeGreaterThan(-0.06);
          // Eticheta stă la 0,18 peste înălțimea declarată: nimic nu trebuie să ajungă la ea.
          expect(box.max.y, name).toBeLessThan(height + 0.16);
          expect(Math.max(-box.min.x, box.max.x, -box.min.z, box.max.z), name).toBeLessThan(REACH);
        }
      }
    });
  }
});
