// Fabricile sectorului 16, Pollen Storm: albine, faguri, miere și flori-soare.
// Fiecare folosește ce a lăsat fabrica dinainte (poveștile sunt în config.ts).
import { Group } from 'three';
import { around, aura, ball, box, cone, dome, gem, glass, glow, hoop, horizon, leaf, moving, petal, solid, squash, still, strut, tube, turned, type Builder } from '../parts';

const HONEY = solid('#ffb524');
const AMBER = solid('#e8842a');
const YELLOW = solid('#ffd84a');
const WAX = solid('#fff0c2');
const BROWN = solid('#6e4322');
const INK = solid('#33231a');
const STEM = solid('#6fae3e');
const WHITE = solid('#fffdf2');
const WING = glass('#f2fbff', 0.6);

/** Soclul: o celulă de fagure. */
const cell = (r = 0.54) => [tube(BROWN, r, r + 0.07, 0.09, 0, 0, 0, 6), tube(HONEY, r - 0.07, r - 0.02, 0.05, 0, 0.09, 0, 6)];

/** O albină de mărimea `s`: corpul în dungi, ochii și aripile, care bat. */
function bee(parent: Group, lamp: ReturnType<typeof glow>, s: number) {
  const body = moving(
    parent,
    0,
    squash(ball(YELLOW, s, 0, 0, 0, 1), 0.92),
    ...[-0.35, 0.3].map((z) => turned(tube(INK, s * 0.97, s * 0.97, s * 0.24, 0, -s * 0.12, z * s, 10), Math.PI / 2)),
    ball(YELLOW, s * 0.66, 0, s * 0.08, s * 1.1, 1),
    ball(INK, s * 0.2, -s * 0.34, s * 0.2, s * 1.58, 0),
    ball(INK, s * 0.2, s * 0.34, s * 0.2, s * 1.58, 0),
    strut(INK, s * 0.07, [-s * 0.2, s * 0.6, s * 1.2], [-s * 0.42, s * 1.1, s * 1.5], s * 0.05, 4),
    strut(INK, s * 0.07, [s * 0.2, s * 0.6, s * 1.2], [s * 0.42, s * 1.1, s * 1.5], s * 0.05, 4),
    turned(cone(INK, s * 0.2, s * 0.5, 0, -s * 0.25, -s * 1.15, 6), -Math.PI / 2),
    ball(lamp, s * 0.26, 0, -s * 0.7, s * 0.3, 0),
  );
  const wings = [-1, 1].map((side) => {
    const wing = moving(body, s * 0.7, leaf(WING, [0, 0, 0], [side * s * 1.7, s * 0.7, -s * 0.3], s * 1.05, 0.01));
    return { wing, side };
  });
  return { body, flap: (t: number) => wings.forEach(({ wing, side }) => (wing.rotation.z = side * 0.5 * Math.sin(t * 34))) };
}

/** Cariera albinelor: două albine cară praf de aur dintr-un perete de fagure. */
const beeQuarry: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    ...cell(0.56),
    ...[
      [-0.24, 0, 0.36],
      [0.06, 0, 0.5],
      [0.34, 0, 0.28],
      [-0.09, -0.24, 0.62],
      [0.2, -0.24, 0.42],
    ].map(([x, z, h], i) => tube(i % 2 ? HONEY : AMBER, 0.155, 0.165, h, x, 0.12, z - 0.1, 6)),
    tube(lamp, 0.11, 0.11, 0.02, 0.06, 0.62, -0.1, 6),
    tube(lamp, 0.11, 0.11, 0.02, -0.24, 0.48, -0.1, 6),
    // Coșul cu polen.
    tube(BROWN, 0.17, 0.12, 0.16, 0.26, 0.12, 0.32, 9),
    squash(dome(YELLOW, 0.155, 0.26, 0.27, 0.32), 0.8),
    ball(lamp, 0.05, 0.26, 0.41, 0.32, 0),
  );
  const bees = [bee(g, lamp, 0.115), bee(g, lamp, 0.09)];
  return {
    detail: g,
    height: 1.12,
    animate: (t) =>
      bees.forEach(({ body, flap }, i) => {
        const a = t * (1.1 - i * 0.2) + i * Math.PI;
        body.position.set(Math.sin(a) * 0.4, 0.82 + 0.14 * Math.sin(a * 2), 0.1 + Math.cos(a) * 0.34);
        body.rotation.y = a + Math.PI / 2;
        flap(t + i);
      }),
  };
};

/** Presa de miere: un teasc de ceară din care se scurge aurul. */
const honeyPress: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    ...cell(0.54),
    tube(BROWN, 0.36, 0.33, 0.3, 0, 0.12, 0, 12),
    hoop(HONEY, 0.36, 0.03, 0, 0.2),
    hoop(HONEY, 0.365, 0.03, 0, 0.38),
    tube(lamp, 0.32, 0.32, 0.02, 0, 0.41, 0, 12),
    ...[-1, 1].map((side) => strut(BROWN, 0.05, [side * 0.44, 0.1, 0], [side * 0.44, 1.06, 0], 0.045)),
    box(BROWN, 1, 0.1, 0.16, 0, 1.02, 0),
    strut(AMBER, 0.045, [0, 0.24, 0.3], [0, 0.22, 0.5], 0.05),
    tube(WAX, 0.12, 0.09, 0.12, 0, 0.1, 0.5, 9),
    tube(lamp, 0.1, 0.1, 0.02, 0, 0.21, 0.5, 9),
  );
  const press = moving(g, 0.62, tube(WAX, 0.3, 0.3, 0.1, 0, -0.1, 0, 6), tube(AMBER, 0.05, 0.05, 0.5, 0, 0, 0, 8), hoop(YELLOW, 0.055, 0.016, 0, 0.12, 0, 10), hoop(YELLOW, 0.055, 0.016, 0, 0.24, 0, 10), hoop(YELLOW, 0.055, 0.016, 0, 0.36, 0, 10));
  const wheel = moving(g, 1.14, hoop(HONEY, 0.17, 0.028, 0, 0.04, 0, 14), strut(HONEY, 0.018, [-0.17, 0.04, 0], [0.17, 0.04, 0]), strut(HONEY, 0.018, [0, 0.04, -0.17], [0, 0.04, 0.17]));
  const drop = moving(g, 0.2, squash(ball(lamp, 0.035, 0, 0, 0, 0), 1.6));
  return {
    detail: g,
    height: 1.24,
    animate: (t) => {
      const down = 0.5 + 0.5 * Math.sin(t * 1.3);
      press.position.y = 0.55 + 0.13 * down;
      press.rotation.y = wheel.rotation.y = down * 5;
      const p = (t * 0.8) % 1;
      drop.position.set(0, 0.21 - 0.05 * p, 0.5);
      drop.scale.setScalar(1 - 0.8 * p);
    },
  };
};

/** Fântâna de miere: aceeași miere trece din cupă în cupă. */
const honeyFountain: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    ...cell(0.58),
    tube(WAX, 0.5, 0.42, 0.14, 0, 0.12, 0, 6),
    tube(lamp, 0.45, 0.45, 0.02, 0, 0.245, 0, 6),
    tube(AMBER, 0.08, 0.14, 0.38, 0, 0.24, 0, 8),
    tube(WAX, 0.33, 0.2, 0.12, 0, 0.6, 0, 6),
    tube(lamp, 0.29, 0.29, 0.02, 0, 0.705, 0, 6),
    tube(AMBER, 0.05, 0.08, 0.26, 0, 0.7, 0, 8),
    tube(WAX, 0.19, 0.1, 0.09, 0, 0.94, 0, 6),
    tube(lamp, 0.16, 0.16, 0.02, 0, 1.015, 0, 6),
    // Firele groase de miere dintre cupe.
    ...around(6, 0.32).map(({ x, z }) => strut(HONEY, 0.026, [x, 0.7, z], [x * 1.1, 0.26, z * 1.1], 0.035)),
    ...around(3, 0.18, 0.5).map(({ x, z }) => strut(HONEY, 0.022, [x, 1, z], [x * 1.15, 0.72, z * 1.15], 0.028)),
  );
  const top = moving(g, 1.12, gem(lamp, 0.09, 0.24, 0, -0.08), ...around(3, 0.15).map(({ x, z }) => ball(HONEY, 0.035, x, 0, z, 0)));
  const drops = around(6, 0.34).map(({ x, z }) => {
    const drop = moving(g, 0.7, squash(ball(lamp, 0.04, 0, 0, 0, 0), 1.6));
    drop.position.set(x, 0.7, z);
    return { drop, x, z };
  });
  return {
    detail: g,
    height: 1.34,
    animate: (t) => {
      top.rotation.y = t * 1.2;
      top.position.y = 1.12 + 0.03 * Math.sin(t * 2);
      drops.forEach(({ drop, x, z }, i) => {
        const p = (t * 0.5 + i * 0.29) % 1;
        drop.position.set(x * (1 + 0.08 * p), 0.7 - 0.44 * p, z * (1 + 0.08 * p));
      });
    },
  };
};

/** Reactorul-stup: un stup împletit, care bâzâie pe o singură notă. */
const hiveReactor: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...cell(0.54), tube(BROWN, 0.36, 0.4, 0.08, 0, 0.12, 0, 12));
  const hive = moving(
    g,
    0.2,
    ...[0.36, 0.385, 0.37, 0.32, 0.25, 0.16].map((r, i) => hoop(i % 2 ? HONEY : AMBER, r - 0.05, 0.085, 0, 0.07 + i * 0.125, 0, 14)),
    tube(AMBER, 0.2, 0.32, 0.5, 0, 0.04, 0, 12),
    ball(HONEY, 0.1, 0, 0.8, 0, 1),
    turned(tube(lamp, 0.095, 0.095, 0.05, 0, 0.19, 0.4, 10), Math.PI / 2),
    ...around(6, 0.36, 0.52).map(({ x, z }) => ball(lamp, 0.032, x, 0.44, z, 0)),
  );
  const bees = [0, 1, 2].map(() => bee(g, lamp, 0.065));
  return {
    detail: g,
    height: 1.18,
    animate: (t) => {
      hive.scale.set(1 + 0.012 * Math.sin(t * 22), 1, 1 + 0.012 * Math.cos(t * 22));
      lamp.color.set(light).multiplyScalar(0.84 + 0.16 * Math.sin(t * 5));
      bees.forEach(({ body, flap }, i) => {
        const a = t * (1.5 + i * 0.25) + i * 2.1;
        body.position.set(Math.sin(a) * 0.56, 0.62 + 0.24 * Math.sin(t * 0.9 + i * 2), Math.cos(a) * 0.56);
        body.rotation.y = a + Math.PI / 2;
        flap(t + i);
      });
    },
  };
};

/** Turnul floarea-soarelui: își întoarce capul după lumină. */
const sunflowerTower: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    ...cell(0.48),
    strut(STEM, 0.09, [0, 0.1, -0.05], [0.05, 0.7, -0.08], 0.075, 8),
    strut(STEM, 0.075, [0.05, 0.68, -0.08], [0, 1.4, -0.06], 0.06, 8),
    leaf(STEM, [0.04, 0.42, -0.05], [0.5, 0.62, 0.1], 0.26, 0.025),
    leaf(STEM, [0.04, 0.66, -0.06], [-0.46, 0.88, 0.08], 0.24, 0.025),
    leaf(STEM, [0.03, 0.94, -0.06], [0.36, 1.12, 0.06], 0.18, 0.025),
    ball(lamp, 0.04, 0.5, 0.65, 0.1, 0),
    ball(lamp, 0.04, -0.46, 0.91, 0.08, 0),
  );
  const head = moving(
    g,
    1.44,
    ...Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      return petal(i % 2 ? YELLOW : HONEY, [Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0], [Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0.06], 0.17, 0.02);
    }),
    turned(tube(BROWN, 0.27, 0.27, 0.1, 0, -0.05, 0.02, 14), Math.PI / 2),
    // Semințele de lumină, în spirală.
    ...Array.from({ length: 18 }, (_, i) => {
      const [a, r] = [i * 2.4, 0.052 * Math.sqrt(i + 0.5)];
      return ball(lamp, 0.024, Math.cos(a) * r, Math.sin(a) * r, 0.08, 0);
    }),
  );
  return {
    detail: g,
    height: 2,
    animate: (t) => {
      head.rotation.y = 0.55 * Math.sin(t * 0.45);
      head.rotation.x = -0.24 + 0.1 * Math.sin(t * 0.7);
      lamp.color.set(light).multiplyScalar(0.85 + 0.15 * Math.sin(t * 2.4));
    },
  };
};

/** Matricea-fagure: un perete de celule care se aprind pe rând. */
const honeycombMatrix: Builder = (light) => {
  const g = new Group();
  still(g, ...cell(0.52), box(BROWN, 0.7, 0.08, 0.26, 0, 0.12, 0));
  const spots: [number, number][] = [];
  for (let row = 0; row < 4; row++) for (let k = 0; k < (row % 2 ? 3 : 4); k++) spots.push([(k - (row % 2 ? 1 : 1.5)) * 0.262, 0.36 + row * 0.227]);
  still(g, ...spots.map(([x, y], i) => turned(tube(i % 3 ? HONEY : AMBER, 0.146, 0.146, 0.2, x, y - 0.1, 0, 6), Math.PI / 2)));
  const cells = spots.map(([x, y]) => {
    const lamp = glow(light);
    const one = moving(g, y, turned(tube(lamp, 0.105, 0.105, 0.03, 0, -0.015, 0.1, 6), Math.PI / 2));
    one.position.x = x;
    return { one, lamp };
  });
  const scout = bee(g, glow(light), 0.07);
  return {
    detail: g,
    height: 1.24,
    animate: (t) => {
      cells.forEach(({ one, lamp }, i) => {
        const wave = Math.max(0, Math.sin(t * 1.8 - i * 0.55)) ** 3;
        lamp.color.set(light).multiplyScalar(0.3 + 0.7 * wave);
        one.position.z = 0.06 * wave;
      });
      scout.body.position.set(0.46 * Math.sin(t * 0.9), 0.72 + 0.3 * Math.sin(t * 0.63), 0.3);
      scout.body.rotation.y = Math.cos(t * 0.9) > 0 ? 1.4 : -1.4;
      scout.flap(t);
    },
  };
};

/** Steaua reginei: o stea de miere cu coroană, în jurul căreia zboară garda. */
const queensStar: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const shine = aura(light, 0.22);
  still(g, ...cell(0.58), tube(WAX, 0.3, 0.42, 0.16, 0, 0.12, 0, 6), hoop(HONEY, 0.3, 0.035, 0, 0.28, 0, 6), ...around(6, 0.44).flatMap(({ x, z }) => [strut(AMBER, 0.045, [x, 0.12, z], [x * 1.08, 0.5, z * 1.08], 0.03), cone(YELLOW, 0.05, 0.14, x * 1.08, 0.48, z * 1.08, 6)]));
  const star = moving(g, 0.8, ball(lamp, 0.26, 0, 0, 0, 2), ...around(3, 1).map(({ angle }) => turned(hoop(HONEY, 0.275, 0.028, 0, 0, 0, 18), Math.PI / 2 + 0.5, 0, angle)));
  const haze = moving(g, 0.8, ball(shine, 0.4, 0, 0, 0, 2));
  const crown = moving(g, 1.08, hoop(YELLOW, 0.17, 0.03, 0, 0, 0, 14), ...around(6, 0.17).flatMap(({ x, z }, i) => [cone(YELLOW, 0.04, i % 2 ? 0.14 : 0.2, x, 0, z, 5), ball(WHITE, 0.022, x, i % 2 ? 0.15 : 0.21, z, 0)]));
  const guard = [0, 1, 2].map(() => bee(g, lamp, 0.065));
  return {
    detail: g,
    height: 1.42,
    animate: (t) => {
      star.rotation.y = t * 0.5;
      haze.scale.setScalar(1 + 0.1 * Math.sin(t * 1.9));
      shine.opacity = 0.18 + 0.08 * Math.sin(t * 1.9);
      crown.position.y = 1.09 + 0.03 * Math.sin(t * 1.5);
      crown.rotation.y = -t * 0.6;
      guard.forEach(({ body, flap }, i) => {
        const a = t * 1.2 + (i / 3) * Math.PI * 2;
        body.position.set(Math.sin(a) * 0.52, 0.8 + 0.1 * Math.sin(a * 2), Math.cos(a) * 0.52);
        body.rotation.y = a + Math.PI / 2;
        flap(t + i);
      });
    },
  };
};

/** Poarta-păpădie: un puf uriaș, din care vântul ia mereu câte o sămânță. */
const dandelionGate: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.92;
  const seed = (a: number, r1: number, r2: number, z: number) => {
    const [x, y] = [Math.cos(a), Math.sin(a)];
    return [strut(WAX, 0.012, [x * r1, y * r1, 0], [x * r2, y * r2, z], 0.012, 4), ...[-0.24, 0, 0.24].map((d) => strut(WHITE, 0.014, [x * r2, y * r2, z], [Math.cos(a + d) * (r2 + 0.11), Math.sin(a + d) * (r2 + 0.11), z + (d ? 0.03 : -0.03)], 0.004, 4))];
  };
  still(g, ...cell(0.56), strut(STEM, 0.09, [0, 0.1, 0], [0, 0.34, 0], 0.08, 8), leaf(STEM, [0, 0.14, 0.04], [0.52, 0.32, 0.2], 0.2), leaf(STEM, [0, 0.14, 0.04], [-0.52, 0.32, 0.2], 0.2), ...Array.from({ length: 22 }, (_, i) => strut(i % 2 ? HONEY : AMBER, 0.05, [Math.cos((i / 22) * Math.PI * 2) * 0.46, Y + Math.sin((i / 22) * Math.PI * 2) * 0.46, 0], [Math.cos(((i + 1) / 22) * Math.PI * 2) * 0.46, Y + Math.sin(((i + 1) / 22) * Math.PI * 2) * 0.46, 0], 0.05, 6)));
  const fluff = moving(g, Y, ...Array.from({ length: 24 }, (_, i) => seed((i / 24) * Math.PI * 2, 0.47, 0.62 + (i % 2) * 0.05, (i % 3) * 0.07 - 0.07)).flat(), ...Array.from({ length: 12 }, (_, i) => ball(lamp, 0.026, Math.cos((i / 6) * Math.PI) * 0.53, Math.sin((i / 6) * Math.PI) * 0.53, 0.03, 0)));
  const pool = horizon(light, 0.42, Y);
  g.add(pool);
  const flying = [0, 1, 2].map(() => moving(g, Y, ...seed(Math.PI / 2, 0, 0.12, 0), ball(lamp, 0.02, 0, 0, 0, 0)));
  return {
    detail: g,
    height: 1.84,
    animate: (t) => {
      pool.rotation.z = t;
      fluff.rotation.z = 0.06 * Math.sin(t * 0.8);
      flying.forEach((one, i) => {
        const p = (t * 0.22 + i / 3) % 1;
        one.position.set(0.42 + 0.22 * p, Y + 0.3 + 0.5 * p + 0.05 * Math.sin(t * 2 + i), 0.1 + i * 0.12);
        one.rotation.z = -0.4 + 0.3 * Math.sin(t * 1.7 + i);
        one.scale.setScalar(Math.sin(p * Math.PI) + 0.01);
      });
    },
  };
};

export const POLLEN: readonly Builder[] = [beeQuarry, honeyPress, honeyFountain, hiveReactor, sunflowerTower, honeycombMatrix, queensStar, dandelionGate];
