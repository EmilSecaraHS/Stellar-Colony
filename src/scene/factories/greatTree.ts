// Fabricile sectorului 18, The Great Tree: scoarță, chihlimbar, ghinde și frunze de aur, sus în coroana copacului.
// Fiecare folosește ce a lăsat fabrica dinainte (poveștile sunt în config.ts).
import { Group } from 'three';
import { around, aura, ball, box, cone, dome, gem, glow, hoop, horizon, leaf, moving, petal, ring, solid, squash, still, strut, tube, turned, type Builder } from '../parts';

const BARK = solid('#9a6b3f');
const DARK = solid('#5a3c26');
const WOOD = solid('#e2bb82');
const LEAF = solid('#7cc04a');
const SPRING = solid('#b9e36a');
const GOLD = solid('#ffcb45', '#8a5a00', 0.35);
const AMBER = solid('#f09a2c');
const BLOSSOM = solid('#ffc2d6');
const CREAM = solid('#fff6e0');
const INK = solid('#33261c');

/** Soclul: un ciot retezat, cu inelele lui, din care ies rădăcini și lăstari. */
const stump = (r = 0.54) => [
  tube(BARK, r, r + 0.07, 0.11, 0, 0, 0, 10),
  tube(WOOD, r - 0.05, r - 0.05, 0.02, 0, 0.1, 0, 14),
  hoop(BARK, r * 0.62, 0.008, 0, 0.12, 0, 18),
  ...around(4, r, 0.6).flatMap(({ x, z }, i) => [strut(BARK, 0.07, [x * 0.9, 0.08, z * 0.9], [x * 1.26, 0.01, z * 1.26], 0.02, 6), ...(i % 2 ? [leaf(SPRING, [x * 1.05, 0.06, z * 1.05], [x * 1.22, 0.24, z * 1.22], 0.1)] : [])]),
];
/** O cunună de frunze. */
const crown = (m: typeof LEAF, n: number, r: number, y: number, up: number, width: number, inner = 0.3, start = 0) => around(n, r, start).map(({ x, z }) => leaf(m, [x * inner, y, z * inner], [x, y + up, z], width));

/** Fântâna rădăcinii: o găleată coboară în seva de sub toate lumile. */
const rootWell: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    ...stump(0.56),
    tube(DARK, 0.34, 0.36, 0.26, 0, 0.11, 0, 10),
    hoop(BARK, 0.34, 0.05, 0, 0.38, 0, 12),
    tube(lamp, 0.3, 0.3, 0.02, 0, 0.34, 0, 14),
    // Rădăcinile care țin acoperișul.
    ...[-1, 1].flatMap((side) => [strut(BARK, 0.075, [side * 0.42, 0.08, 0], [side * 0.46, 0.62, 0.03], 0.06, 7), strut(BARK, 0.06, [side * 0.46, 0.6, 0.03], [side * 0.16, 1, 0], 0.05, 7)]),
    strut(BARK, 0.05, [-0.2, 0.98, 0], [0.2, 0.98, 0], 0.05),
    ...crown(LEAF, 8, 0.46, 1.08, -0.12, 0.26, 0.05),
    ...crown(SPRING, 6, 0.28, 1.12, 0, 0.18, 0.05, 0.3),
  );
  const rope = moving(g, 0.96, strut(WOOD, 0.012, [0, 0, 0], [0, -0.5, 0], 0.012, 4));
  const bucket = moving(g, 0.46, tube(AMBER, 0.1, 0.075, 0.12, 0, -0.12, 0, 8), hoop(GOLD, 0.1, 0.014, 0, 0, 0, 10), tube(lamp, 0.085, 0.085, 0.02, 0, -0.02, 0, 8));
  return {
    detail: g,
    height: 1.2,
    animate: (t) => {
      const y = 0.62 + 0.16 * Math.sin(t * 1.1);
      bucket.position.y = y;
      rope.scale.y = (0.96 - y) / 0.5;
      bucket.rotation.y = 0.5 * Math.sin(t * 0.7);
    },
  };
};

/** Forja de chihlimbar: picăturile de sevă se întăresc pe nicovală. */
const amberForge: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    ...stump(0.54),
    // Cuptorul: o scorbură cu gura aprinsă.
    tube(BARK, 0.24, 0.32, 0.56, -0.12, 0.11, -0.12, 9),
    strut(BARK, 0.13, [-0.12, 0.64, -0.12], [-0.22, 1, -0.16], 0.09, 8),
    hoop(DARK, 0.1, 0.025, -0.22, 1, -0.16, 10),
    turned(tube(lamp, 0.13, 0.13, 0.05, -0.12, 0.3, 0.17, 10), Math.PI / 2 - 0.1),
    ring(DARK, 0.14, 0.035, -0.12, 0.33, 0.185, 12),
    leaf(LEAF, [-0.24, 0.92, -0.16], [-0.52, 1.06, -0.08], 0.18),
    leaf(SPRING, [-0.18, 0.86, -0.14], [0.08, 1.02, -0.04], 0.15),
    // Nicovala din ciot, cu bucăți de chihlimbar.
    tube(DARK, 0.15, 0.11, 0.2, 0.28, 0.11, 0.22, 8),
    gem(AMBER, 0.09, 0.16, 0.28, 0.3, 0.22),
    gem(AMBER, 0.07, 0.14, 0.42, 0.11, -0.1),
    gem(AMBER, 0.09, 0.2, 0.34, 0.11, -0.22),
    ball(lamp, 0.032, 0.28, 0.38, 0.22, 0),
  );
  const hammer = moving(g, 0.72, strut(WOOD, 0.025, [0.26, 0, 0], [-0.04, 0, 0], 0.025), box(GOLD, 0.12, 0.18, 0.12, -0.06, -0.09, 0));
  hammer.position.set(0.36, 0.56, 0.22);
  const smoke = [0, 1, 2].map(() => moving(g, 1, ball(lamp, 0.04, 0, 0, 0, 0)));
  return {
    detail: g,
    height: 1.18,
    animate: (t) => {
      const p = (t * 1.1) % 1;
      hammer.rotation.z = p < 0.7 ? -0.75 * (p / 0.7) : -0.75 * (1 - (p - 0.7) / 0.3) ** 2;
      lamp.color.set(light).multiplyScalar(0.85 + 0.15 * Math.sin(t * 6));
      smoke.forEach((one, i) => {
        const k = (t * 0.4 + i / 3) % 1;
        one.position.set(-0.22 + 0.06 * Math.sin(t + i), 1.02 + 0.2 * k, -0.16);
        one.scale.setScalar(1.1 - k);
      });
    },
  };
};

/** Fântâna de sevă: aur lichid care țâșnește și se întoarce în frunze. */
const sapFountain: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...stump(0.58), ...crown(LEAF, 8, 0.52, 0.13, 0.14, 0.26, 0.4), ...crown(SPRING, 7, 0.38, 0.16, 0.24, 0.2, 0.4, 0.3), tube(BARK, 0.1, 0.2, 0.36, 0, 0.12, 0, 8), tube(GOLD, 0.2, 0.09, 0.08, 0, 0.47, 0, 8), tube(lamp, 0.17, 0.17, 0.02, 0, 0.54, 0, 10), tube(lamp, 0.36, 0.36, 0.02, 0, 0.14, 0, 14));
  const jet = moving(g, 0.55, cone(lamp, 0.07, 0.5, 0, 0, 0, 8));
  const drops = Array.from({ length: 12 }, () => moving(g, 0.6, ball(lamp, 0.034, 0, 0, 0, 0)));
  const leaves = moving(g, 1.04, ...around(5, 0.2).map(({ x, z }) => leaf(GOLD, [x, 0, z], [x * 1.9, 0.08, z * 1.9], 0.12)));
  return {
    detail: g,
    height: 1.26,
    animate: (t) => {
      jet.scale.y = 1 + 0.14 * Math.sin(t * 6);
      leaves.rotation.y = t * 0.7;
      leaves.position.y = 1.04 + 0.04 * Math.sin(t * 1.6);
      drops.forEach((drop, i) => {
        const p = (t * 0.6 + (i % 3) / 3 + i * 0.03) % 1;
        const a = (i / 12) * Math.PI * 2;
        drop.position.set(Math.cos(a) * 0.4 * p, 1 + 0.5 * p - 1.36 * p * p, Math.sin(a) * 0.4 * p);
      });
    },
  };
};

/** Reactorul-ghindă: sub pălăria lui așteaptă o pădure întreagă. */
const acornReactor: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...stump(0.54), ...around(3, 0.36, 0.5).flatMap(({ x, z }) => [strut(BARK, 0.055, [x * 1.1, 0.1, z * 1.1], [x, 0.42, z], 0.045, 6), ball(GOLD, 0.055, x, 0.44, z, 0)]), hoop(BARK, 0.34, 0.04, 0, 0.42, 0, 16), ...crown(SPRING, 6, 0.56, 0.13, 0.12, 0.18, 0.7, 0.2));
  const acorn = moving(g, 0.62, squash(turned(dome(AMBER, 0.32, 0, 0, 0), Math.PI), 1.35), ...around(6, 0.316).map(({ x, z }) => strut(lamp, 0.02, [x, -0.02, z], [x * 0.55, -0.34, z * 0.55], 0.008, 5)));
  const cap = moving(g, 0.64, squash(dome(BARK, 0.38, 0, 0, 0), 0.72), hoop(DARK, 0.37, 0.035, 0, 0, 0, 16), ...[0.32, 0.22].flatMap((r, k) => around(9 - k * 3, r, k * 0.3).map(({ x, z }) => ball(DARK, 0.032, x, 0.14 + k * 0.08, z, 0))), strut(BARK, 0.045, [0, 0.26, 0], [0.05, 0.46, 0], 0.035, 6), leaf(LEAF, [0.04, 0.4, 0], [0.32, 0.52, 0.06], 0.15));
  const seed = moving(g, 0.66, ball(lamp, 0.24, 0, 0, 0, 1));
  return {
    detail: g,
    height: 1.24,
    animate: (t) => {
      const lift = Math.max(0, Math.sin(t * 1.2));
      cap.position.y = 0.66 + 0.12 * lift;
      cap.rotation.z = 0.06 * Math.sin(t * 2.4) * lift;
      seed.scale.setScalar(0.9 + 0.1 * lift);
      acorn.rotation.y = cap.rotation.y = t * 0.3;
    },
  };
};

/** Turnul bufniței: un trunchi scobit, cu o bufniță care a văzut toate coloniile. */
const owlTower: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    ...stump(0.48),
    strut(BARK, 0.27, [0, 0.1, 0], [0, 1.1, 0], 0.2, 10),
    // Scorburile cu lumină și scara de ciuperci.
    ...[0.42, 0.78].flatMap((y, i) => [turned(tube(lamp, 0.07, 0.07, 0.03, i ? -0.1 : 0.1, y, 0.235 - i * 0.03, 9), Math.PI / 2), ring(DARK, 0.08, 0.022, i ? -0.1 : 0.1, y + 0.015, 0.245 - i * 0.03, 10)]),
    ...Array.from({ length: 7 }, (_, i) => squash(dome(i % 2 ? GOLD : AMBER, 0.075, Math.sin(i * 0.8 + 0.6) * 0.29, 0.2 + i * 0.13, Math.cos(i * 0.8 + 0.6) * 0.29), 0.6)),
    ...around(5, 0.42, 0.3).flatMap(({ x, z }) => [strut(BARK, 0.06, [x * 0.35, 1.02, z * 0.35], [x, 1.24, z], 0.03, 6), leaf(LEAF, [x * 0.9, 1.22, z * 0.9], [x * 1.5, 1.28, z * 1.5], 0.24), leaf(SPRING, [x * 0.8, 1.2, z * 0.8], [x * 1.2, 1.42, z * 1.2], 0.18)]),
    tube(WOOD, 0.24, 0.22, 0.05, 0, 1.08, 0, 10),
  );
  const owl = moving(g, 1.13, squash(ball(BARK, 0.21, 0, 0.2, 0, 1), 1.12), squash(ball(CREAM, 0.15, 0, 0.17, 0.085, 1), 1.1), leaf(DARK, [-0.19, 0.32, 0], [-0.24, 0, 0.02], 0.16, 0.04), leaf(DARK, [0.19, 0.32, 0], [0.24, 0, 0.02], 0.16, 0.04), box(GOLD, 0.07, 0.03, 0.08, -0.08, -0.01, 0.1), box(GOLD, 0.07, 0.03, 0.08, 0.08, -0.01, 0.1));
  const head = moving(owl, 0.48, squash(ball(BARK, 0.2, 0, 0, 0, 1), 0.82), cone(DARK, 0.055, 0.14, -0.13, 0.09, 0, 5), cone(DARK, 0.055, 0.14, 0.13, 0.09, 0, 5), ...[-1, 1].flatMap((side) => [turned(tube(CREAM, 0.088, 0.088, 0.03, side * 0.085, -0.005, 0.155, 12), Math.PI / 2), turned(tube(lamp, 0.062, 0.062, 0.03, side * 0.085, -0.005, 0.17, 12), Math.PI / 2), ball(INK, 0.03, side * 0.085, 0.01, 0.19, 0)]), turned(cone(GOLD, 0.035, 0.08, 0, -0.08, 0.2, 5), Math.PI - 0.5));
  return {
    detail: g,
    height: 1.94,
    animate: (t) => {
      // Se uită mult într-o parte, apoi își întoarce repede capul.
      const look = Math.sin(t * 0.5);
      head.rotation.y = 0.95 * Math.sign(look) * Math.min(Math.abs(look) * 6, 1);
      head.position.y = 0.48 + 0.012 * Math.sin(t * 2);
      const blink = Math.sin(t * 1.3) > 0.985 ? 0.1 : 1;
      lamp.color.set(light).multiplyScalar(0.25 + 0.75 * blink);
    },
  };
};

/** Arhiva de inele: o felie uriașă de trunchi, citită ca un disc. */
const ringArchive: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.78;
  still(g, ...stump(0.54), ...[-1, 1].flatMap((side) => [strut(BARK, 0.07, [side * 0.36, 0.1, -0.06], [side * 0.3, 0.46, -0.04], 0.055, 7), leaf(LEAF, [side * 0.38, 0.14, 0], [side * 0.62, 0.42, 0.06], 0.18)]), box(DARK, 0.62, 0.08, 0.22, 0, 0.3, -0.04));
  const disc = moving(
    g,
    Y,
    turned(tube(BARK, 0.52, 0.52, 0.13, 0, -0.065, 0, 20), Math.PI / 2),
    turned(tube(WOOD, 0.46, 0.46, 0.02, 0, -0.01, 0.068, 22), Math.PI / 2),
    ...[0.4, 0.31, 0.23, 0.15].map((r, i) => ring(i % 2 ? AMBER : BARK, r, 0.011, 0.012 * i, 0.008 * i, 0.08, 24)),
    ball(DARK, 0.04, 0.04, 0.03, 0.08, 0),
    // Rândul despre jucător, aproape de margine.
    ring(lamp, 0.43, 0.016, 0, 0, 0.082, 14, 1.5),
    ...Array.from({ length: 9 }, (_, i) => ball(lamp, 0.018, Math.cos(i * 1.7) * (0.19 + (i % 3) * 0.085), Math.sin(i * 1.7) * (0.19 + (i % 3) * 0.085), 0.085, 0)),
  );
  const needle = moving(g, 1.36, strut(GOLD, 0.02, [0.3, 0, 0], [0, -0.3, 0], 0.012), ball(GOLD, 0.05, 0.3, 0, 0, 0), gem(lamp, 0.03, 0.08, 0, -0.36));
  needle.position.set(0.14, 1.4, 0.13);
  return {
    detail: g,
    height: 1.42,
    animate: (t) => {
      disc.rotation.z = t * 0.35;
      needle.rotation.z = 0.12 * Math.sin(t * 0.5) + 0.01 * Math.sin(t * 17);
    },
  };
};

/** Fructul de aur: singurul din viața unei galaxii. */
const goldenFruit: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const shine = aura(light, 0.22);
  still(
    g,
    ...stump(0.56),
    strut(BARK, 0.1, [-0.38, 0.1, -0.14], [-0.5, 0.74, -0.12], 0.08, 8),
    strut(BARK, 0.08, [-0.5, 0.72, -0.12], [-0.28, 1.3, -0.04], 0.06, 8),
    strut(BARK, 0.06, [-0.28, 1.29, -0.04], [0.14, 1.46, 0], 0.035, 7),
    leaf(LEAF, [-0.44, 1, -0.1], [-0.75, 1.14, 0], 0.22),
    leaf(SPRING, [-0.3, 1.28, -0.04], [-0.52, 1.52, 0.04], 0.18),
    leaf(LEAF, [0.1, 1.45, 0], [0.46, 1.46, 0.08], 0.2),
    // Perna de frunze care îl așteaptă și lumânările agenților.
    ...crown(LEAF, 7, 0.4, 0.13, 0.12, 0.24, 0.2),
    ...around(3, 0.44, 0.4).flatMap(({ x, z }) => [tube(CREAM, 0.035, 0.04, 0.12, x, 0.12, z, 7), ball(lamp, 0.03, x, 0.27, z, 0)]),
  );
  const fruit = moving(g, 1.44, strut(BARK, 0.025, [0, 0, 0], [0, -0.2, 0], 0.03, 5), ball(lamp, 0.27, 0, -0.46, 0, 2), ...around(5, 0.13).map(({ x, z }) => leaf(GOLD, [x * 0.3, -0.18, z * 0.3], [x * 1.9, -0.28, z * 1.9], 0.13, 0.02)));
  fruit.position.x = 0.1;
  const haze = moving(fruit, -0.46, ball(shine, 0.42, 0, 0, 0, 2));
  const motes = moving(g, 0.98, ...around(7, 0.46).map(({ x, z }, i) => ball(lamp, 0.024, x, 0.2 * Math.sin(i * 2.1), z, 0)));
  motes.position.x = 0.1;
  return {
    detail: g,
    height: 1.6,
    animate: (t) => {
      fruit.rotation.z = 0.07 * Math.sin(t * 1.1);
      haze.scale.setScalar(1 + 0.12 * Math.sin(t * 1.7));
      shine.opacity = 0.2 + 0.1 * Math.sin(t * 1.7);
      motes.rotation.y = -t * 0.6;
    },
  };
};

/** Poarta primăverii: o cunună de crengi care tocmai înfloresc. */
const springGate: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.9;
  still(
    g,
    ...stump(0.58),
    ...[0, 1].flatMap((k) =>
      Array.from({ length: 16 }, (_, i) => {
        const at = (n: number): [number, number, number] => {
          const a = (n / 16) * Math.PI * 2;
          const r = 0.57 + 0.045 * Math.sin(a * 4 + k * Math.PI);
          return [Math.cos(a) * r, Y + Math.sin(a) * r, 0.055 * Math.cos(a * 4 + k * Math.PI)];
        };
        return strut(k ? BARK : DARK, 0.055, at(i), at(i + 1), 0.055, 6);
      }),
    ),
    ...Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2 + 0.2;
      return petal(i % 2 ? LEAF : SPRING, [Math.cos(a) * 0.6, Y + Math.sin(a) * 0.6, 0.03], [Math.cos(a + 0.24) * 0.75, Y + Math.sin(a + 0.24) * 0.75, 0.14], 0.13);
    }),
  );
  const pool = horizon(light, 0.51, Y);
  g.add(pool);
  const flowers = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 + Math.PI / 2;
    const flower = moving(g, 0, ...Array.from({ length: 5 }, (_, k) => petal(i % 2 ? BLOSSOM : CREAM, [0, 0, 0], [Math.cos(k * 1.257 + 0.3) * 0.13, Math.sin(k * 1.257 + 0.3) * 0.13, 0.03], 0.1, 0.012)), ball(lamp, 0.036, 0, 0, 0.03, 0));
    flower.position.set(Math.cos(a) * 0.62, Y + Math.sin(a) * 0.62, 0.1);
    return flower;
  });
  const petals = Array.from({ length: 5 }, () => moving(g, Y, leaf(BLOSSOM, [-0.03, 0, 0], [0.04, 0.02, 0], 0.05, 0.008)));
  return {
    detail: g,
    height: 1.76,
    animate: (t) => {
      pool.rotation.z = t * 0.8;
      flowers.forEach((flower, i) => {
        flower.scale.setScalar(0.85 + 0.28 * Math.sin(t * 1.1 + i * 0.9));
        flower.rotation.z = t * 0.2 + i;
      });
      petals.forEach((petal, i) => {
        const p = (t * 0.2 + i / 5) % 1;
        petal.position.set(Math.sin(i * 2.3) * 0.5 + 0.12 * Math.sin(t * 1.4 + i), Y + 0.5 - 1.2 * p, 0.2 + 0.1 * Math.cos(t + i));
        petal.rotation.set(t * 1.5 + i, t, 0);
      });
    },
  };
};

export const GREAT_TREE: readonly Builder[] = [rootWell, amberForge, sapFountain, acornReactor, owlTower, ringArchive, goldenFruit, springGate];
