import { Box3, InstancedMesh, LineSegments, Mesh, Points, Vector3, type Material, type Object3D } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { LOTS_PER_CITY } from '../../data/balance';
import { CITIES } from '../../data/cities';
import { LEVELS } from '../../data/config';
import { LANDMARK, lotId } from '../../game/city';
import { isClear, meteoriteSpots } from '../../ui/mapLayout';
import { lotOfTarget } from '../../ui/targets';
import { PX_PER_UNIT } from '../asteroid';
import { JobQueue } from '../jobs';
import { isShared, tinted } from '../parts';
import { LAND_REACH, LAND_SPOTS, landPoint } from '../scenery/spots';
import { City } from './index';
import { CITY_HEIGHT, CITY_POINT, CITY_REACH, LOT_SIZE, LOT_SPOTS, TERRACES } from './layout';
import { buildLot, CITY_LOOKS } from './plan';

// Texturile întreabă doar pe ce platformă rulează; React Native nu se poate încărca în teste.
vi.mock('react-native', () => ({ Platform: { OS: 'web' } }));

const cities = CITIES.map((_, city) => city);
const slots = LOT_SPOTS.map((_, slot) => slot);

/** Orașul întreg, construit dintr-o dată. */
function build(city: number, lots: readonly number[]) {
  const jobs = new JobQueue();
  const scene = new City(jobs);
  const state = { lots: [...lots] };
  scene.set(city, state, null);
  while (jobs.has(`city-${city}`)) jobs.run(1000);
  return { scene, jobs, state };
}

const camera = new Vector3(0, 8, 10);
const calm = { ready: () => false, selected: null };

describe('locul orașului', () => {
  it('nu atinge colonia, meteoriții și nici scenele de la orizont', () => {
    const [x, y] = CITY_POINT;
    const reach = CITY_REACH * PX_PER_UNIT;
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      expect(isClear(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach, 20)).toBe(true);
    }
    LEVELS.forEach((level, sector) => {
      for (const [mx, my] of meteoriteSpots(sector, level.meteorites.count)) expect(Math.hypot(mx - x, my - y)).toBeGreaterThan(reach + 40);
    });
    for (const spot of LAND_SPOTS) {
      const [lx, ly] = landPoint(spot);
      expect(Math.hypot(lx - x, ly - y)).toBeGreaterThan(reach + LAND_REACH * spot.size * PX_PER_UNIT);
    }
  });

  it('bucățile stau pe terasele lor, fără să se suprapună', () => {
    LOT_SPOTS.forEach((a, i) => {
      const terrace = TERRACES.find(({ top }) => top === a.y)!;
      expect(((a.x / terrace.rx) ** 2 + ((a.z - terrace.z) / terrace.rz) ** 2) ** 0.5).toBeLessThan(1);
      LOT_SPOTS.slice(i + 1).forEach((b) => {
        const far = Math.max(Math.abs(a.x - b.x), Math.abs(a.z - b.z));
        if (a.y === b.y) expect(far).toBeGreaterThan(LOT_SIZE);
        else expect(far).toBeGreaterThan(LOT_SIZE * 0.8);
      });
    });
  });
});

describe('modelele orașelor', () => {
  it('fiecare lume are arhitectura ei', () => {
    expect(CITY_LOOKS).toHaveLength(LEVELS.length);
    expect(new Set(CITY_LOOKS.map((look) => look.landmark)).size).toBe(LEVELS.length);
    expect(new Set(CITY_LOOKS.map((look) => look.tall)).size).toBe(LEVELS.length);
  });

  for (const city of cities)
    it(`${CITIES[city].name}: bucățile încap pe parcela lor și nu sunt prea grele`, () => {
      let triangles = 0;
      for (const slot of slots) {
        const name = `${CITIES[city].name}, bucata ${slot + 1}`;
        const { block, moving } = buildLot(city, slot);
        const { body, lights, edges } = block.build();
        for (const geometry of [body, lights, edges]) {
          expect((geometry.getAttribute('position').array as Float32Array).every(Number.isFinite), name).toBe(true);
          expect(geometry.getAttribute('position').count, name).toBeGreaterThan(0);
        }
        const box = new Box3();
        for (const geometry of [body, lights]) {
          geometry.computeBoundingBox();
          box.union(geometry.boundingBox!);
          triangles += (geometry.index?.count ?? geometry.getAttribute('position').count) / 3;
        }
        for (const part of [moving?.body, moving?.lights]) if (part) triangles += tinted(part).getAttribute('position').count / 3;
        // Monumentul poate ieși puțin peste parcela lui: vecinii lui stau mai departe.
        const wide = slot === LANDMARK ? 1.15 : 0.82;
        expect(Math.max(-box.min.x, box.max.x), name).toBeLessThan(wide);
        expect(Math.max(-box.min.z, box.max.z), name).toBeLessThan(0.95);
        expect(LOT_SPOTS[slot].y + box.max.y, name).toBeLessThan(CITY_HEIGHT);
        expect(box.max.y, name).toBeGreaterThan(slot === LANDMARK ? 1.4 : 0.25);
      }
      // Destul de puține triunghiuri cât să nu îngreuneze telefonul.
      expect(triangles).toBeLessThan(60000);
    });
});

/** Tot ce ține memorie pe placa video, în afară de materialele comune. */
function resources(root: Object3D) {
  const found = new Set<{ addEventListener: (type: 'dispose', listener: () => void) => void }>();
  root.traverse((object) => {
    if (!(object instanceof Mesh || object instanceof Points || object instanceof LineSegments)) return;
    found.add(object.geometry);
    for (const material of [object.material].flat() as Material[]) if (!isShared(material)) found.add(material);
  });
  return found;
}

describe('orașul din scenă', () => {
  for (const city of cities)
    it(`${CITIES[city].name}: se construiește stins și se aprinde bucată cu bucată`, () => {
      const { scene, state } = build(city, []);
      expect(scene.hits).toHaveLength(LOTS_PER_CITY);
      for (const slot of slots) expect(lotOfTarget(scene.proxyOf(lotId(city, slot))!.userData.target)).toBe(lotId(city, slot));
      expect(scene.litCount).toBe(0);
      scene.update(10, camera, { ready: () => true, selected: lotId(city, 0) });

      let lots = state.lots;
      for (const slot of slots) {
        lots = [...lots, lotId(city, slot)];
        const time = 20 + slot * 3;
        scene.set(city, { lots }, time);
        expect(scene.litCount).toBe(slot + 1);
        for (const step of [0, 0.02, 0.3, 0.9, 1.6]) scene.update(time + step, camera, calm);
      }
      scene.group.updateMatrixWorld(true);
      scene.group.traverse((object) => {
        expect(object.matrixWorld.elements.every(Number.isFinite), CITIES[city].name).toBe(true);
        if (object instanceof InstancedMesh) expect((object.instanceMatrix.array as Float32Array).every(Number.isFinite)).toBe(true);
      });
    });

  it('o bucată aprinsă dinainte apare direct aprinsă, iar una stinsă la loc se stinge', () => {
    const { scene } = build(3, [lotId(3, 0), lotId(3, 5), lotId(2, 1)]);
    expect(scene.litCount).toBe(2);
    scene.set(3, { lots: [lotId(3, 5)] }, null);
    expect(scene.litCount).toBe(1);
  });

  it('la schimbarea orașului nu rămâne nimic în memoria plăcii video', () => {
    const { scene, jobs } = build(0, [lotId(0, 0)]);
    const waiting = resources(scene.group.children[0].type === 'Group' && scene.group.children[0].visible ? scene.group.children[0] : scene.group.children[1]);
    expect(waiting.size).toBeGreaterThan(LOTS_PER_CITY * 3);
    for (const thing of [...waiting]) thing.addEventListener('dispose', () => waiting.delete(thing));
    scene.set(1, { lots: [] }, null);
    while (jobs.has('city-1')) jobs.run(1000);
    expect(waiting.size).toBe(0);
    expect(scene.hits).toHaveLength(LOTS_PER_CITY);
  });
});
