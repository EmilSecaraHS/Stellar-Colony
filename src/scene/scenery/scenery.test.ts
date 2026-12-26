import { AdditiveBlending, Box3, InstancedMesh, Mesh, Points, Vector3, type Material, type Object3D } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { LEVELS } from '../../data/config';
import { isClear, meteoriteSpots } from '../../ui/mapLayout';
import { PX_PER_UNIT } from '../asteroid';
import { JobQueue } from '../jobs';
import { isShared } from '../parts';
import { Scenery, SCENERY, sceneryOf, type View } from './index';
import { LAND_HEIGHT, LAND_REACH, LAND_SPOTS, landPoint } from './spots';

// Texturile întreabă doar pe ce platformă rulează; React Native nu se poate încărca în teste.
vi.mock('react-native', () => ({ Platform: { OS: 'web' } }));

const MOMENTS = [0, 0.7, 2.3, 5.1, 9.4, 16.8, 31.2, 64.5];

const materialsOf = (mesh: Mesh | Points) => [mesh.material].flat() as Material[];

/** Cutia lucrurilor solide dintr-o scenă: fără lumini, fum și raze, care pot ieși mult în afara ei. */
function solidBox(root: Object3D) {
  root.updateMatrixWorld(true);
  const box = new Box3();
  root.traverseVisible((object) => {
    if (object instanceof Mesh && !(object instanceof InstancedMesh) && materialsOf(object).every((m) => m.blending !== AdditiveBlending)) box.expandByObject(object, true);
  });
  return box;
}

/** Niciun obiect nu ajunge la o poziție sau o mărime imposibilă (NaN). */
function expectFinite(root: Object3D, name: string) {
  root.updateMatrixWorld(true);
  root.traverse((object) => {
    expect(object.matrixWorld.elements.every(Number.isFinite), name).toBe(true);
    if (object instanceof Points) expect((object.geometry.getAttribute('position').array as Float32Array).every(Number.isFinite), name).toBe(true);
  });
}

describe('fundalurile sectoarelor', () => {
  it('fiecare sector are scene pe sol, lucruri pe cer, treceri și aerul lui', () => {
    expect(SCENERY).toHaveLength(LEVELS.length);
    for (const { land, hang, pass, air } of SCENERY) {
      expect(land.length).toBeGreaterThanOrEqual(2);
      expect(hang.length).toBeGreaterThanOrEqual(2);
      expect(pass.length).toBeGreaterThanOrEqual(1);
      expect(air.count).toBeGreaterThan(20);
      // Destul de rare cât să nu îngreuneze telefonul.
      expect(air.count).toBeLessThanOrEqual(260);
      for (const { seconds, every } of pass) expect(every).toBeGreaterThan(seconds);
    }
    // Nicio scenă de pe sol nu se repetă de la un sector la altul.
    const all = SCENERY.flatMap(({ land }) => land);
    expect(new Set(all).size).toBe(all.length);
  });

  for (let sector = 0; sector < SCENERY.length; sector++) {
    it(`sectorul ${sector + 1}: scenele de pe sol încap în locul lor, oricând în animație`, () => {
      sceneryOf(sector).land.forEach((make, i) => {
        const { root, animate } = make();
        const name = `sectorul ${sector + 1}, scena ${i + 1}`;
        for (const time of MOMENTS) {
          animate?.(time);
          const box = solidBox(root);
          expect(box.min.y, name).toBeGreaterThan(-0.9);
          expect(box.max.y, name).toBeLessThan(LAND_HEIGHT + 0.6);
          expect(Math.max(-box.min.x, box.max.x, -box.min.z, box.max.z), name).toBeLessThan(LAND_REACH + 0.5);
          expectFinite(root, name);
        }
      });
    });

    it(`sectorul ${sector + 1}: tot fundalul se construiește, se animă și se eliberează`, () => {
      const jobs = new JobQueue();
      // Un cer simplu: locul de pe ecran devine o direcție, rotită cu `turn`.
      const from = new Vector3(0, 8, 10);
      const scenery = new Scenery(jobs, ([x, y], distance, turn = 0) => new Vector3(x, y, -2).normalize().applyAxisAngle(new Vector3(0, 1, 0), (turn * Math.PI) / 180).multiplyScalar(distance).add(from), from);
      scenery.use(sector);
      while (jobs.has(`scenery-${sector}`)) jobs.run(1000);
      const { hang, pass } = sceneryOf(sector);
      const local = scenery.group.children[0];
      expect(local.children).toHaveLength(1 + LAND_SPOTS.length + hang.length + pass.length);

      const view: View = { camera: from, focus: { u: 0, v: -1.2 }, turn: 0, distance: 13 };
      scenery.update(100, view);
      let passing = 0;
      for (let t = 0; t < 120; t += 1.5) {
        scenery.update(100 + t, { ...view, turn: t });
        const passes = local.children.slice(-pass.length);
        if (passes.some((one) => one.visible)) passing++;
      }
      expect(passing).toBeGreaterThan(20);
      expectFinite(local, `sectorul ${sector + 1}`);

      // La schimbarea sectorului nu rămâne nimic în memoria plăcii video.
      const waiting = new Set<unknown>();
      local.traverse((object) => {
        if (!(object instanceof Mesh || object instanceof Points)) return;
        for (const thing of [object.geometry, ...materialsOf(object).filter((m) => !isShared(m))]) {
          waiting.add(thing);
          thing.addEventListener('dispose', () => waiting.delete(thing));
        }
      });
      expect(waiting.size).toBeGreaterThan(10);
      scenery.use((sector + 1) % SCENERY.length);
      expect(waiting.size).toBe(0);
    });
  }
});

describe('locurile scenelor de pe sol', () => {
  it('nu ating colonia și nici locurile meteoriților', () => {
    for (const spot of LAND_SPOTS) {
      const [x, y] = landPoint(spot);
      const reach = LAND_REACH * spot.size * PX_PER_UNIT;
      for (let i = 0; i < 16; i++) {
        const angle = (i / 16) * Math.PI * 2;
        expect(isClear(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach, 20)).toBe(true);
      }
      LEVELS.forEach((level, sector) => {
        for (const [mx, my] of meteoriteSpots(sector, level.meteorites.count)) expect(Math.hypot(mx - x, my - y)).toBeGreaterThan(reach);
      });
    }
  });

  it('nu se suprapun între ele', () => {
    LAND_SPOTS.forEach((a, i) =>
      LAND_SPOTS.slice(i + 1).forEach((b) => expect(Math.hypot(a.u - b.u, a.v - b.v)).toBeGreaterThan(LAND_REACH * (a.size + b.size))),
    );
  });
});
