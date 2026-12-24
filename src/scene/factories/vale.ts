// Fabricile sectorului 17, Butterfly Vale: omizi, mătase, coconi și aripi.
// Fiecare folosește ce a lăsat fabrica dinainte (poveștile sunt în config.ts).
import { Group, type Mesh } from 'three';
import { around, aura, ball, box, cone, gem, glow, hoop, horizon, leaf, mosaic, moving, petal, ring, solid, squash, still, strut, tube, turned, type Builder } from '../parts';

const TEAL = solid('#1fb8ae');
const DEEP = solid('#146a78');
const PINK = solid('#ff7fbf');
const LILAC = solid('#c79bff');
const CREAM = solid('#fff2e6');
const LEAF = solid('#6fd08a');
const WOOD = solid('#8a6a72');
const INK = solid('#2a2340');
const GOLD = solid('#ffcf5a');

/** Soclul: o movilă de iarbă cu flori mărunte. */
const meadow = (r = 0.54) => [tube(DEEP, r, r + 0.07, 0.09, 0, 0, 0, 11), tube(LEAF, r - 0.07, r - 0.01, 0.05, 0, 0.09, 0, 11), ...around(6, r - 0.02, 0.4).map(({ x, z }, i) => ball(i % 2 ? PINK : CREAM, 0.036, x, 0.14, z, 0))];

/** O aripă de fluture (dreapta la side = 1), de mărimea `s`: două petale cu vene de lumină. */
const wingParts = (m: typeof PINK, edge: typeof PINK, side: number, s: number) => [
  petal(edge, [0, 0, 0], [side * s, s * 0.78, 0], s * 0.8, 0.012),
  petal(m, [side * s * 0.06, s * 0.04, 0.008], [side * s * 0.86, s * 0.66, 0.008], s * 0.6, 0.014),
  petal(edge, [0, 0, 0], [side * s * 0.72, -s * 0.62, 0], s * 0.62, 0.012),
  petal(m, [side * s * 0.05, -s * 0.03, 0.008], [side * s * 0.6, -s * 0.5, 0.008], s * 0.44, 0.014),
];
/** Luminile de pe aripă. */
const wingLights = (lamp: ReturnType<typeof glow>, side: number, s: number) => [ball(lamp, s * 0.085, side * s * 0.62, s * 0.5, 0.02, 0), ball(lamp, s * 0.065, side * s * 0.45, -s * 0.38, 0.02, 0)];
/** Aripa întreagă, care se mișcă în jurul trupului; `more` sunt desenele de pe ea. */
function wingOf(parent: Group, m: typeof PINK, edge: typeof PINK, lamp: ReturnType<typeof glow>, side: number, s: number, ...more: Mesh[]) {
  const wing = mosaic(parent, 0, ...wingParts(m, edge, side, s), ...more);
  still(wing, ...wingLights(lamp, side, s));
  return wing;
}

/** Un fluture mic, cu aripile care bat. */
function butterfly(parent: Group, lamp: ReturnType<typeof glow>, m: typeof PINK, edge: typeof PINK, s: number) {
  const body = moving(parent, 0, strut(INK, s * 0.09, [0, -s * 0.4, 0], [0, s * 0.4, 0], s * 0.07, 6), ball(INK, s * 0.12, 0, s * 0.45, 0, 0), strut(INK, s * 0.02, [0, s * 0.5, 0], [-s * 0.2, s * 0.85, 0], s * 0.02, 4), strut(INK, s * 0.02, [0, s * 0.5, 0], [s * 0.2, s * 0.85, 0], s * 0.02, 4));
  const wings = [-1, 1].map((side) => ({ wing: wingOf(body, m, edge, lamp, side, s), side }));
  return { body, flap: (t: number, speed = 7) => wings.forEach(({ wing, side }) => (wing.rotation.y = side * (-0.5 + 0.7 * Math.sin(t * speed)))) };
}

/** Sfredelul-omidă: o omidă care trece prin deal, veșnic flămândă. */
const caterpillarDrill: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...meadow(0.58), squash(ball(LEAF, 0.26, -0.36, 0.24, -0.1, 1), 0.9), squash(ball(DEEP, 0.17, 0.42, 0.16, -0.26, 1), 0.8), leaf(LEAF, [0.2, 0.12, 0.34], [0.52, 0.42, 0.42], 0.22, 0.02), leaf(TEAL, [0.12, 0.12, 0.38], [0.28, 0.5, 0.52], 0.18, 0.02));
  const COUNT = 8;
  const rings = Array.from({ length: COUNT }, (_, i) => {
    const r = 0.15 - Math.abs(i - 4) * 0.008;
    const head = i === 0;
    const one = mosaic(
      g,
      0.3,
      squash(ball(i % 2 ? TEAL : LEAF, head ? 0.19 : r, 0, 0, 0, 1), 0.95),
      ...(head
        ? [ball(CREAM, 0.06, -0.075, 0.05, 0.155, 1), ball(CREAM, 0.06, 0.075, 0.05, 0.155, 1), ball(INK, 0.032, -0.08, 0.055, 0.205, 0), ball(INK, 0.032, 0.08, 0.055, 0.205, 0), strut(INK, 0.014, [-0.06, 0.16, 0.04], [-0.12, 0.33, 0.08], 0.01, 4), strut(INK, 0.014, [0.06, 0.16, 0.04], [0.12, 0.33, 0.08], 0.01, 4), turned(cone(GOLD, 0.05, 0.1, 0, -0.1, 0.17, 6), 1.8)]
        : [ball(PINK, 0.036, -r * 0.6, -r * 0.8, 0, 0), ball(PINK, 0.036, r * 0.6, -r * 0.8, 0, 0)]),
    );
    still(one, ...[-1, 1].map((side) => (head ? ball(lamp, 0.034, side * 0.12, 0.34, 0.08, 0) : ball(lamp, 0.026, side * r * 0.8, r * 0.55, 0, 0))));
    return one;
  });
  return {
    detail: g,
    height: 0.96,
    animate: (t) =>
      rings.forEach((one, i) => {
        // Un arc peste movilă: capul coboară în față, coada iese din deal.
        const p = i / (COUNT - 1);
        const hump = Math.max(0, Math.sin(t * 2 - i * 0.8)) * 0.07;
        one.position.set(0.3 - 0.66 * p, 0.28 + 0.36 * Math.sin(0.35 + p * 2.3) + hump, 0.34 - 0.5 * p);
        one.rotation.y = 0.35;
      }),
  };
};

/** Cuptorul de mătase: un fus uriaș înfășoară un singur fir aprins. */
const silkFurnace: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...meadow(0.54), tube(DEEP, 0.3, 0.38, 0.14, 0, 0.12, 0, 11), hoop(GOLD, 0.3, 0.026, 0, 0.27), tube(lamp, 0.26, 0.26, 0.02, 0, 0.26, 0, 14), ...[-1, 1].map((side) => strut(WOOD, 0.045, [side * 0.44, 0.1, 0], [side * 0.36, 1.12, 0], 0.035)), strut(WOOD, 0.04, [-0.4, 1.1, 0], [0.4, 1.1, 0]));
  const spool = moving(g, 0.34, tube(PINK, 0.05, 0.05, 0.7, 0, 0, 0, 8), squash(ball(CREAM, 0.22, 0, 0.34, 0, 1), 1.25), ...Array.from({ length: 6 }, (_, i) => hoop(i % 2 ? lamp : LILAC, 0.1 + 0.12 * Math.sin(((i + 0.5) / 6) * Math.PI), 0.016, 0, 0.12 + i * 0.088, 0, 14)), tube(GOLD, 0.12, 0.12, 0.04, 0, 0, 0, 8), tube(GOLD, 0.12, 0.12, 0.04, 0, 0.66, 0, 8));
  const thread = moving(g, 1.1, strut(lamp, 0.01, [0, 0, 0], [0, -0.42, 0], 0.01, 4));
  return {
    detail: g,
    height: 1.22,
    animate: (t) => {
      spool.rotation.y = t * 3.2;
      const swing = Math.sin(t * 1.5);
      thread.position.set(0.32 * swing, 1.1, 0);
      thread.rotation.z = 0.5 * swing;
      thread.rotation.x = -0.35;
    },
  };
};

/** Rafinăria de rouă: o pânză plină de picături, care sună în vânt. */
const dewdropRefinery: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.76;
  still(g, ...meadow(0.52), strut(WOOD, 0.05, [-0.44, 0.08, -0.04], [-0.52, 1.24, -0.04], 0.03), strut(WOOD, 0.05, [0.44, 0.08, -0.04], [0.52, 1.24, -0.04], 0.03), strut(WOOD, 0.03, [-0.52, 1.22, -0.04], [0.52, 1.22, -0.04], 0.03), leaf(LEAF, [-0.5, 0.9, -0.04], [-0.75, 1.08, 0.06], 0.16), leaf(LEAF, [0.49, 0.7, -0.04], [0.75, 0.86, 0.06], 0.16), tube(DEEP, 0.2, 0.14, 0.1, 0, 0.12, 0.2, 9), tube(lamp, 0.17, 0.17, 0.02, 0, 0.21, 0.2, 9));
  const SPOKES = 8;
  const at = (i: number, r: number): [number, number, number] => [Math.cos((i / SPOKES) * Math.PI * 2 + 0.39) * r, Math.sin((i / SPOKES) * Math.PI * 2 + 0.39) * r * 0.94, 0];
  const web = moving(
    g,
    Y,
    ...Array.from({ length: SPOKES }, (_, i) => strut(CREAM, 0.009, [0, 0, 0], at(i, 0.5), 0.009, 4)),
    ...[0.16, 0.29, 0.42].flatMap((r) => Array.from({ length: SPOKES }, (_, i) => strut(CREAM, 0.008, at(i, r), at(i + 1, r), 0.008, 4))),
    ...[0.16, 0.29, 0.42].flatMap((r, k) => Array.from({ length: SPOKES }, (_, i) => ((i + k) % 2 ? null : squash(ball(lamp, 0.026 + k * 0.007, at(i, r)[0], at(i, r)[1] - 0.02, 0.015, 0), 1.3))).filter((mesh) => mesh !== null)),
    squash(ball(lamp, 0.06, 0, -0.01, 0.03, 1), 1.25),
  );
  const drop = moving(g, 0.6, squash(ball(lamp, 0.036, 0, 0, 0, 0), 1.6));
  return {
    detail: g,
    height: 1.32,
    animate: (t) => {
      web.rotation.x = 0.1 * Math.sin(t * 1.4);
      web.rotation.z = 0.03 * Math.sin(t * 2.3);
      const p = (t * 0.6) % 1;
      drop.position.set(0, 0.66 - 0.44 * p * p, 0.06 + 0.14 * p);
      lamp.color.set(light).multiplyScalar(0.86 + 0.14 * Math.sin(t * 3.3));
    },
  };
};

/** Reactorul-cocon: nu spune ce are înăuntru. Doar tresare din când în când. */
const cocoonReactor: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...meadow(0.54), strut(WOOD, 0.075, [-0.42, 0.08, -0.1], [-0.46, 0.78, -0.08], 0.06, 7), strut(WOOD, 0.06, [-0.46, 0.76, -0.08], [-0.2, 1.28, -0.02], 0.045, 7), strut(WOOD, 0.045, [-0.2, 1.27, -0.02], [0.36, 1.34, 0.04], 0.025, 7), leaf(LEAF, [0.3, 1.33, 0.04], [0.62, 1.2, 0.12], 0.2), leaf(TEAL, [-0.3, 1.1, -0.04], [-0.62, 1.24, 0.06], 0.18), tube(DEEP, 0.24, 0.3, 0.06, 0.08, 0.12, 0, 10), tube(lamp, 0.2, 0.2, 0.02, 0.08, 0.17, 0, 12));
  const cocoon = moving(
    g,
    1.3,
    strut(CREAM, 0.016, [0, 0, 0], [0, -0.16, 0], 0.016, 5),
    ...Array.from({ length: 7 }, (_, i) => hoop(i % 2 ? PINK : LILAC, 0.05 + 0.15 * Math.sin(((i + 0.7) / 7.4) * Math.PI), 0.06, 0, -0.2 - i * 0.1, 0, 12)),
    squash(ball(lamp, 0.19, 0, -0.5, 0, 1), 1.75),
  );
  cocoon.position.x = 0.08;
  const sparks = moving(g, 0.8, ...around(5, 0.42).map(({ x, z }, i) => ball(lamp, 0.024, x, 0.14 * Math.sin(i * 2.3), z, 0)));
  sparks.position.x = 0.08;
  return {
    detail: g,
    height: 1.42,
    animate: (t) => {
      const twitch = Math.max(0, Math.sin(t * 0.9)) ** 12;
      cocoon.rotation.z = 0.05 * Math.sin(t * 1.3) + 0.12 * twitch * Math.sin(t * 24);
      lamp.color.set(light).multiplyScalar(0.7 + 0.3 * Math.max(twitch, 0.5 + 0.5 * Math.sin(t * 2)));
      sparks.rotation.y = t * 0.9;
    },
  };
};

/** Moara-fluture: în loc de pânze are patru aripi. */
const butterflyMill: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    ...meadow(0.5),
    tube(CREAM, 0.2, 0.34, 1.12, 0, 0.12, 0, 8),
    hoop(PINK, 0.29, 0.03, 0, 0.5, 0, 8),
    hoop(PINK, 0.24, 0.03, 0, 0.9, 0, 8),
    cone(TEAL, 0.32, 0.36, 0, 1.22, 0, 8),
    ball(GOLD, 0.045, 0, 1.61, 0, 0),
    box(WOOD, 0.15, 0.24, 0.04, 0, 0.13, 0.31),
    box(lamp, 0.09, 0.11, 0.03, 0, 0.68, 0.255),
    strut(WOOD, 0.045, [0, 1.16, 0.1], [0, 1.16, 0.4], 0.04),
  );
  const sails = moving(
    g,
    1.16,
    ...Array.from({ length: 4 }, (_, i) => {
      const a = (i / 4) * Math.PI * 2;
      const at = (r: number, d: number): [number, number, number] => [Math.cos(a + d) * r, Math.sin(a + d) * r, 0];
      return [strut(WOOD, 0.022, [0, 0, -0.01], at(0.66, 0), 0.012), petal(i % 2 ? PINK : LILAC, at(0.1, 0.1), at(0.74, 0.32), 0.34, 0.014), petal(i % 2 ? LILAC : PINK, at(0.1, 0.4), at(0.5, 0.72), 0.24, 0.014), ball(lamp, 0.04, ...at(0.52, 0.3), 0)];
    }).flat(),
    ball(GOLD, 0.075, 0, 0, 0.02, 1),
  );
  sails.position.z = 0.4;
  const friend = butterfly(g, lamp, TEAL, INK, 0.12);
  return {
    detail: g,
    height: 1.9,
    animate: (t) => {
      sails.rotation.z = -t * 0.9;
      friend.body.position.set(0.5 * Math.cos(t * 0.7), 1.5 + 0.14 * Math.sin(t * 1.3), 0.34 + 0.2 * Math.sin(t * 0.7));
      friend.flap(t);
    },
  };
};

/** Seiful de crisalide: nouă secrete atârnate pe un raft de crengi. */
const chrysalisVault: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    ...meadow(0.54),
    ...[-1, 1].map((side) => strut(WOOD, 0.055, [side * 0.46, 0.08, -0.02], [side * 0.44, 1.3, -0.02], 0.04, 7)),
    ...[0.52, 0.92, 1.3].map((y) => strut(WOOD, 0.035, [-0.52, y, 0], [0.52, y, 0], 0.035)),
    leaf(LEAF, [-0.44, 1.3, 0], [-0.7, 1.5, 0.06], 0.18),
    leaf(LEAF, [0.44, 1.3, 0], [0.72, 1.46, 0.06], 0.18),
    leaf(TEAL, [0, 1.3, 0], [0.12, 1.56, 0.06], 0.16),
  );
  const pods = [1.27, 0.89, 0.49].flatMap((y, row) =>
    [-0.27, 0, 0.27].map((x, k) => {
      const m = [PINK, TEAL, LILAC][(row + k) % 3];
      const pod = mosaic(g, y, strut(CREAM, 0.01, [0, 0, 0], [0, -0.05, 0], 0.01, 4), gem(m, 0.095, 0.3, 0, -0.34), hoop(GOLD, 0.068, 0.012, 0, -0.13, 0, 8));
      still(pod, ball(lamp, 0.03, 0, -0.21, 0.085, 0));
      pod.position.x = x;
      return pod;
    }),
  );
  const free = butterfly(g, lamp, PINK, INK, 0.13);
  return {
    detail: g,
    height: 1.52,
    animate: (t) => {
      const turn = Math.floor(t / 2.4) % 9;
      pods.forEach((pod, i) => (pod.rotation.z = (i === turn ? 0.28 * Math.sin(t * 15) * (1 - ((t / 2.4) % 1)) : 0) + 0.04 * Math.sin(t + i)));
      const p = (t / 2.4) % 1;
      free.body.position.set(((turn % 3) - 1) * 0.27 + 0.3 * p, [1.1, 0.72, 0.32][Math.floor(turn / 3)] + 0.4 * p, 0.2 + 0.3 * p);
      free.body.scale.setScalar(Math.max(Math.sin(p * Math.PI), 0.01));
      free.flap(t, 12);
    },
  };
};

/** Steaua monarh: un fluture uriaș cu trupul de lumină; o bătaie schimbă vremea. */
const monarchStar: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const shine = aura(light, 0.2);
  still(g, ...meadow(0.56), ...around(5, 0.36, 0.3).flatMap(({ x, z }, i) => [strut(LEAF, 0.022, [x * 0.8, 0.1, z * 0.8], [x, 0.4 + (i % 2) * 0.1, z], 0.018, 5), ...around(5, 0.075).map((p) => ball(i % 2 ? PINK : LILAC, 0.045, x + p.x, 0.42 + (i % 2) * 0.1, z + p.z, 0)), ball(lamp, 0.036, x, 0.45 + (i % 2) * 0.1, z, 0)]));
  const star = moving(g, 0.98, squash(ball(lamp, 0.13, 0, 0, 0, 2), 2.1), ball(INK, 0.09, 0, 0.3, 0, 1), strut(INK, 0.014, [-0.03, 0.36, 0], [-0.17, 0.56, 0.05], 0.008, 4), strut(INK, 0.014, [0.03, 0.36, 0], [0.17, 0.56, 0.05], 0.008, 4), ball(lamp, 0.03, -0.17, 0.57, 0.05, 0), ball(lamp, 0.03, 0.17, 0.57, 0.05, 0));
  const orange = solid('#ff8f3d');
  const wings = [-1, 1].map((side) => ({ side, wing: wingOf(star, orange, INK, lamp, side, 0.66, strut(INK, 0.012, [0, 0.02, 0.025], [side * 0.5, 0.42, 0.025], 0.006, 4), strut(INK, 0.012, [0, -0.02, 0.025], [side * 0.34, -0.32, 0.025], 0.006, 4)) }));
  const haze = moving(g, 0.98, ball(shine, 0.34, 0, 0, 0, 2));
  const dust = Array.from({ length: 6 }, () => moving(g, 0.8, ball(lamp, 0.022, 0, 0, 0, 0)));
  return {
    detail: g,
    height: 1.56,
    animate: (t) => {
      const beat = Math.sin(t * 2.1);
      star.position.y = haze.position.y = 0.98 + 0.05 * Math.sin(t * 2.1 - 0.9);
      wings.forEach(({ wing, side }) => (wing.rotation.y = side * (-0.32 + 0.46 * beat)));
      shine.opacity = 0.16 + 0.1 * Math.max(0, beat);
      dust.forEach((dot, i) => {
        const p = (t * 0.32 + i / 6) % 1;
        dot.position.set(Math.sin(i * 2.4) * 0.5, 1.15 - 0.75 * p, 0.12 + Math.cos(i * 1.7) * 0.24);
        dot.scale.setScalar(1.1 - p);
      });
    },
  };
};

/** Poarta-aripă: două aripi uriașe care se deschid în fața trecerii. */
const wingGate: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.88;
  still(g, ...meadow(0.58), ring(DEEP, 0.5, 0.06, 0, Y, 0, 24), ring(GOLD, 0.5, 0.026, 0, Y, 0.055, 24), ...Array.from({ length: 10 }, (_, i) => ball(i % 2 ? lamp : PINK, 0.045, Math.cos((i / 10) * Math.PI * 2 + 0.3) * 0.51, Y + Math.sin((i / 10) * Math.PI * 2 + 0.3) * 0.51, 0.07, 0)), strut(INK, 0.02, [-0.08, Y + 0.56, 0], [-0.26, Y + 0.84, 0.04], 0.01, 5), strut(INK, 0.02, [0.08, Y + 0.56, 0], [0.26, Y + 0.84, 0.04], 0.01, 5), ball(lamp, 0.045, -0.26, Y + 0.86, 0.04, 0), ball(lamp, 0.045, 0.26, Y + 0.86, 0.04, 0));
  const pool = horizon(light, 0.46, Y);
  g.add(pool);
  const wings = [-1, 1].map((side) => {
    const wing = wingOf(g, PINK, TEAL, lamp, side, 0.44, petal(LILAC, [side * 0.04, 0.02, 0.03], [side * 0.27, 0.2, 0.03], 0.14, 0.012));
    wing.position.set(side * 0.33, Y, 0.13);
    return { wing, side };
  });
  const friends = [butterfly(g, lamp, TEAL, INK, 0.09), butterfly(g, lamp, LILAC, INK, 0.08)];
  return {
    detail: g,
    height: 1.78,
    animate: (t) => {
      pool.rotation.z = t * 0.9;
      wings.forEach(({ wing, side }) => (wing.rotation.y = side * (-0.25 + 0.5 * Math.sin(t * 1.1))));
      friends.forEach(({ body, flap }, i) => {
        const a = t * 0.8 + i * 2.6;
        body.position.set(0.4 * Math.cos(a), Y + 0.32 * Math.sin(a * 1.3), 0.32 + 0.1 * Math.sin(a));
        flap(t + i, 11);
      });
    },
  };
};

export const VALE: readonly Builder[] = [caterpillarDrill, silkFurnace, dewdropRefinery, cocoonReactor, butterflyMill, chrysalisVault, monarchStar, wingGate];
