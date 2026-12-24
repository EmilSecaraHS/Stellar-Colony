// Fabricile sectorului 12, Jungle Moon: liane, frunze uriașe și plante care mușcă. Nimic nu e construit, totul a crescut.
// Fiecare folosește ce a lăsat fabrica dinainte (poveștile sunt în config.ts).
import { Group } from 'three';
import { around, aura, ball, box, cone, dome, gem, glow, hoop, horizon, leaf, moving, petal, solid, squash, still, strut, tube, turned, type Builder } from '../parts';

const MOSS = solid('#3f8a3c');
const LEAF = solid('#55b84a');
const LIME = solid('#a6e052');
const BARK = solid('#8a5c34');
const DARK = solid('#2a4a2c');
const SOIL = solid('#5a3d26');
const PINK = solid('#ff7fb4');
const CREAM = solid('#fff1d2');
const RED = solid('#e8424f');

/** Movila de mușchi pe care crește fiecare plantă. */
const mound = (r = 0.5) => [tube(DARK, r, r + 0.07, 0.08, 0, 0, 0, 11), tube(MOSS, r - 0.07, r, 0.07, 0, 0.07, 0, 9)];
/** O coroană de frunze lăsate în afară, la înălțimea y. */
const fronds = (m: typeof LEAF, count: number, y: number, reach: number, width: number, drop = 0.1, start = 0, inner = 0.05) =>
  around(count, 1, start).map(({ x, z }) => leaf(m, [x * inner, y, z * inner], [x * reach, y - drop, z * reach], width));

/** Săpătorul de liane: trei rădăcini țin un sfredel împletit, care coboară în pământul moale. */
const vineDigger: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    ...mound(0.52),
    ...around(3, 0.48, 0.5).flatMap(({ x, z }) => [
      strut(BARK, 0.07, [x, 0.06, z], [x * 0.86, 0.62, z * 0.86], 0.055),
      strut(BARK, 0.055, [x * 0.86, 0.6, z * 0.86], [0, 1.02, 0], 0.045),
      leaf(LEAF, [x * 0.86, 0.6, z * 0.86], [x * 1.4, 0.72, z * 1.4], 0.2),
    ]),
    ...fronds(LIME, 5, 1.06, 0.34, 0.16, 0.04),
    cone(SOIL, 0.22, 0.2, 0.36, 0.08, 0.34, 8),
    ball(lamp, 0.06, 0.36, 0.31, 0.34, 0),
  );
  const drill = moving(g, 0.52, turned(cone(BARK, 0.19, 0.46, 0, -0.32, 0, 7), Math.PI), hoop(lamp, 0.17, 0.022, 0, 0.1), hoop(lamp, 0.12, 0.02, 0, -0.04), hoop(lamp, 0.07, 0.018, 0, -0.17), tube(LIME, 0.05, 0.06, 0.36, 0, 0.12), ...fronds(LEAF, 4, 0.2, 0.24, 0.1, -0.06));
  return {
    detail: g,
    height: 1.16,
    animate: (t) => {
      drill.rotation.y = -t * 2.6;
      drill.position.y = 0.52 + 0.06 * Math.sin(t * 2.2);
    },
  };
};

/** Cuptorul din frunze: farfurii verzi care se înclină după soare, deasupra unui jar cald. */
const sunleafKiln: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...mound(0.48), squash(dome(SOIL, 0.36, 0, 0.12), 0.9), tube(BARK, 0.2, 0.26, 0.1, 0, 0.42, 0, 9), tube(lamp, 0.17, 0.17, 0.02, 0, 0.515, 0, 9), box(lamp, 0.2, 0.15, 0.06, 0, 0.18, 0.32), box(BARK, 0.28, 0.05, 0.1, 0, 0.33, 0.31));
  const leaves = around(5, 0.36, 0.6).map(({ angle, x, z }, i) => {
    const high = 0.72 + (i % 2) * 0.24;
    still(g, strut(LEAF, 0.034, [x * 0.8, 0.12, z * 0.8], [x * 1.15, high, z * 1.15], 0.026));
    const dish = moving(g, high, leaf(LIME, [-0.02, 0, -0.27], [0, 0.05, 0.27], 0.42, 0.03), leaf(lamp, [0, 0.03, -0.18], [0, 0.07, 0.2], 0.1, 0.02));
    dish.position.set(x * 1.15, high, z * 1.15);
    dish.rotation.y = angle;
    return dish;
  });
  return {
    detail: g,
    height: 1.12,
    animate: (t) => {
      leaves.forEach((dish, i) => (dish.rotation.x = 0.34 + 0.2 * Math.sin(t * 0.9 + i * 1.3)));
      lamp.color.set(light).multiplyScalar(0.86 + 0.14 * Math.sin(t * 5));
    },
  };
};

/** Distileria din ulcioare: plante-ulcior cu capac, în care se adună nectarul. */
const pitcherDistillery: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...mound(0.54), strut(BARK, 0.055, [0, 0.1, -0.2], [0, 1.26, -0.16], 0.04), ...fronds(LEAF, 5, 1.26, 0.36, 0.16, 0.12));
  const lids = [
    { x: -0.32, z: 0.12, y: 0.2, r: 0.17 },
    { x: 0.31, z: 0.06, y: 0.34, r: 0.18 },
    { x: 0.02, z: 0.28, y: 0.1, r: 0.15 },
  ].map(({ x, z, y, r }) => {
    still(
      g,
      strut(LIME, 0.022, [0, y + 0.86, -0.16], [x, y + 0.5, z], 0.02),
      tube(LIME, r * 0.86, r * 0.45, 0.2, x, y, z, 9),
      tube(LEAF, r, r * 0.86, 0.2, x, y + 0.2, z, 9),
      hoop(PINK, r, 0.028, x, y + 0.41, z, 12),
      tube(lamp, r * 0.92, r * 0.92, 0.02, x, y + 0.385, z, 9),
    );
    const lid = moving(g, y + 0.44, leaf(PINK, [0, 0, -r], [0, 0.03, r * 1.15], r * 1.9, 0.03));
    lid.position.set(x, y + 0.44, z);
    return lid;
  });
  return {
    detail: g,
    height: 1.34,
    animate: (t) => lids.forEach((lid, i) => (lid.rotation.x = -0.5 - 0.35 * Math.max(0, Math.sin(t * 1.1 + i * 2.1)))),
  };
};

/** Reactorul-capcană: o plantă carnivoră care prinde scântei. */
const snapjawReactor: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...mound(0.52), strut(LEAF, 0.09, [0, 0.1, -0.12], [0, 0.56, -0.14], 0.075), ...fronds(LEAF, 6, 0.16, 0.6, 0.24, 0.02, 0.3), ...fronds(LIME, 4, 0.2, 0.42, 0.16, -0.06, 0.8));
  const jaw = (up: number) =>
    moving(
      g,
      0.62,
      squash(turned(dome(up > 0 ? LEAF : MOSS, 0.42, 0, 0, 0.26), up > 0 ? 0 : Math.PI), 0.62),
      squash(turned(dome(RED, 0.37, 0, up * 0.004, 0.26), up > 0 ? 0 : Math.PI), 0.5),
      ...Array.from({ length: 7 }, (_, i) => {
        const angle = -1.2 + i * 0.4;
        const [x, z] = [Math.sin(angle) * 0.4, 0.26 + Math.cos(angle) * 0.4];
        return strut(CREAM, 0.03, [x, 0, z], [x * 1.04, up * -0.14, z * 1.02], 0.004, 5);
      }),
    );
  const [top, bottom] = [jaw(1), jaw(-1)];
  top.position.z = bottom.position.z = -0.2;
  const spark = moving(g, 0.68, gem(lamp, 0.11, 0.24, 0, -0.12), ...around(3, 0.17).map(({ x, z }) => ball(lamp, 0.03, x, 0, z, 0)));
  spark.position.z = 0.12;
  return {
    detail: g,
    height: 1.14,
    animate: (t) => {
      const bite = Math.max(0, Math.sin(t * 1.4)) ** 8;
      top.rotation.x = -0.62 + 0.5 * bite;
      bottom.rotation.x = 0.3 - 0.24 * bite;
      spark.rotation.y = t * 3;
      spark.scale.setScalar(1 - 0.7 * bite);
    },
  };
};

/** Turnul din coroane: un copac cu trei etaje de frunze și o căsuță sus. */
const canopyTower: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    ...mound(0.48),
    strut(BARK, 0.16, [0, 0.06, 0], [0.03, 0.9, 0], 0.11, 8),
    strut(BARK, 0.11, [0.03, 0.88, 0], [0, 1.7, 0], 0.06, 7),
    ...around(4, 0.36, 0.4).map(({ x, z }) => strut(BARK, 0.06, [0, 0.28, 0], [x, 0.06, z], 0.02)),
    // Podeaua și căsuța dintre crengi.
    tube(BARK, 0.32, 0.26, 0.05, 0.02, 0.86, 0, 9),
    box(CREAM, 0.24, 0.2, 0.2, 0.16, 0.91, 0.1),
    cone(RED, 0.21, 0.15, 0.16, 1.1, 0.1, 4),
    box(lamp, 0.08, 0.1, 0.02, 0.16, 0.95, 0.205),
  );
  const floors = [
    { y: 0.66, r: 0.6, m: MOSS },
    { y: 1.24, r: 0.52, m: LEAF },
    { y: 1.72, r: 0.42, m: LIME },
  ].map(({ y, r, m }, i) => moving(g, y, ...fronds(m, 8 - i, 0.04, r, 0.26 - i * 0.03, 0.14, i * 0.4), ...around(4 - i, r * 0.72, i).map(({ x, z }) => ball(lamp, 0.035, x, -0.1, z, 0))));
  return {
    detail: g,
    height: 1.84,
    animate: (t) =>
      floors.forEach((floor, i) => {
        floor.rotation.z = 0.035 * Math.sin(t * 0.8 + i);
        floor.rotation.y = 0.08 * Math.sin(t * 0.5 + i * 2);
      }),
  };
};

/** Arhiva de orhidee: un trunchi cu șase flori, dintre care se deschide mereu alta. */
const orchidArchive: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...mound(0.5), strut(BARK, 0.13, [-0.05, 0.08, 0], [0.04, 0.7, -0.04], 0.1, 7), strut(BARK, 0.1, [0.04, 0.68, -0.04], [-0.06, 1.28, 0], 0.06, 7), ...fronds(LEAF, 6, 0.18, 0.5, 0.18, 0), ...fronds(MOSS, 4, 1.3, 0.24, 0.14, 0.06));
  const spots = [
    [0.3, 0.44, 0.24],
    [-0.34, 0.6, 0.18],
    [0.36, 0.84, 0.06],
    [-0.26, 1, 0.2],
    [0.2, 1.18, 0.18],
    [-0.12, 1.42, 0.08],
  ] as const;
  const flowers = spots.map(([x, y, z], i) => {
    still(g, strut(LEAF, 0.022, [0, y - 0.1, 0], [x, y, z - 0.03], 0.016));
    const tint = i % 2 ? PINK : CREAM;
    const flower = moving(
      g,
      y,
      ...Array.from({ length: 5 }, (_, k) => {
        const angle = Math.PI / 2 + (k / 5) * Math.PI * 2;
        return petal(tint, [0, 0, 0], [Math.cos(angle) * 0.17, Math.sin(angle) * 0.17, 0.02], 0.12, 0.012);
      }),
      ball(lamp, 0.045, 0, 0, 0.03, 0),
    );
    flower.position.set(x, y, z);
    return flower;
  });
  return {
    detail: g,
    height: 1.56,
    animate: (t) => flowers.forEach((flower, i) => flower.scale.setScalar(0.72 + 0.5 * Math.max(0, Math.cos(t * 0.9 - (i / 6) * Math.PI * 2)) ** 3)),
  };
};

/** Inima junglei: o sămânță care bate, ținută de liane. */
const jungleHeart: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    ...mound(0.54),
    ...around(5, 0.46).flatMap(({ x, z }) => [
      strut(BARK, 0.06, [x, 0.06, z], [x * 1.12, 0.6, z * 1.12], 0.05),
      strut(BARK, 0.05, [x * 1.12, 0.58, z * 1.12], [x * 0.5, 1.2, z * 0.5], 0.03),
      leaf(LEAF, [x * 0.5, 1.18, z * 0.5], [x * 1.1, 1.44, z * 1.1], 0.18),
    ]),
    ...fronds(LEAF, 7, 0.16, 0.52, 0.2, 0.02, 0.4),
  );
  const seed = moving(g, 0.74, squash(ball(lamp, 0.27, 0, 0, 0, 2), 1.22), ...around(4, 0.24, 0.4).map(({ x, z }) => leaf(RED, [x * 0.7, -0.3, z * 0.7], [x * 0.95, 0.3, z * 0.95], 0.13, 0.03)));
  const shine = aura(light, 0.22);
  const haze = moving(g, 0.74, ball(shine, 0.4, 0, 0, 0, 2));
  return {
    detail: g,
    height: 1.46,
    animate: (t) => {
      // Două bătăi scurte, apoi o pauză.
      const p = (t * 0.8) % 1;
      const beat = Math.exp(-(((p - 0.12) / 0.06) ** 2)) + 0.7 * Math.exp(-(((p - 0.34) / 0.07) ** 2));
      seed.scale.setScalar(1 + 0.12 * beat);
      haze.scale.setScalar(0.95 + 0.3 * beat);
      shine.opacity = 0.14 + 0.2 * beat;
      seed.rotation.y = t * 0.3;
    },
  };
};

/** Poarta din liane: un inel împletit, cu o perdea de frunze care se dă la o parte. */
const lianaGate: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.86;
  const braid = (phase: number, m: typeof BARK) =>
    Array.from({ length: 18 }, (_, i) => {
      const at = (k: number): [number, number, number] => {
        const a = (k / 18) * Math.PI * 2;
        const r = 0.58 + 0.06 * Math.sin(a * 6 + phase);
        return [Math.cos(a) * r, Y + Math.sin(a) * r, 0.07 * Math.cos(a * 6 + phase)];
      };
      return strut(m, 0.05, at(i), at(i + 1), 0.05, 5);
    });
  still(
    g,
    ...mound(0.56),
    ...braid(0, BARK),
    ...braid(Math.PI, MOSS),
    ...Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return petal(i % 2 ? LEAF : LIME, [Math.cos(a) * 0.62, Y + Math.sin(a) * 0.62, 0.04], [Math.cos(a + 0.35) * 0.82, Y + Math.sin(a + 0.35) * 0.82, 0.1], 0.14);
    }),
    ...around(4, 0.64, 0.8).map(({ x, z }) => ball(PINK, 0.06, x, 0.2, z, 0)),
  );
  const pool = horizon(light, 0.52, Y);
  g.add(pool);
  const curtain = [-1, 1].map((side) => {
    const half = moving(g, Y + 0.5, ...[0.1, 0.24, 0.38].map((x, i) => strut(LEAF, 0.018, [side * x, 0, 0.09], [side * x * 1.05, -0.62 + i * 0.13, 0.1], 0.012)), ...[0.1, 0.24, 0.38].map((x, i) => gem(lamp, 0.03, 0.1, side * x * 1.05, -0.7 + i * 0.13, 0.1)));
    return half;
  });
  return {
    detail: g,
    height: 1.6,
    animate: (t) => {
      pool.rotation.z = t * 1.1;
      curtain.forEach((half, i) => (half.rotation.z = (i ? 1 : -1) * (0.12 + 0.12 * Math.sin(t * 0.9))));
    },
  };
};

export const JUNGLE: readonly Builder[] = [vineDigger, sunleafKiln, pitcherDistillery, snapjawReactor, canopyTower, orchidArchive, jungleHeart, lianaGate];
