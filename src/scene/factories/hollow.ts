// Fabricile sectorului 14, Mushroom Hollow: pălării portocalii, lamele aprinse și spori care plutesc.
// Fiecare folosește ce a lăsat fabrica dinainte (poveștile sunt în config.ts).
import { Group } from 'three';
import { around, aura, ball, box, cone, dome, glow, hoop, horizon, leaf, moving, solid, squash, still, strut, tube, type Builder } from '../parts';

const ORANGE = solid('#ff8a3c');
const RUST = solid('#d9552b');
const CREAM = solid('#ffeecb');
const STEM = solid('#f3d7a6');
const EARTH = solid('#5b3a2c');
const LOAM = solid('#8a5a3c');
const TEAL = solid('#2f8f8a');
const MOSS = solid('#7d9a45');
const INK = solid('#2b1c18');

/** Soclul: pământ afânat, cu câteva fire de mușchi. */
const loam = (r = 0.5) => [tube(EARTH, r, r + 0.07, 0.09, 0, 0, 0, 10), tube(LOAM, r - 0.08, r - 0.01, 0.06, 0, 0.08, 0, 9)];
/** Pălăria unei ciuperci, cu lamele luminoase dedesubt și pete pe ea; baza pălăriei e la y. */
const cap = (m: typeof ORANGE, lamp: ReturnType<typeof glow>, r: number, x: number, y: number, z: number, tall = 0.62, dots = 5) => [
  squash(dome(m, r, x, y, z), tall),
  tube(lamp, r * 0.8, r * 0.5, 0.03, x, y - 0.03, z, 12),
  tube(CREAM, r * 0.97, r * 0.82, 0.03, x, y - 0.015, z, 12),
  ...around(dots, r * 0.6, 0.4).map((p, i) => {
    const h = Math.sqrt(1 - 0.36) * r * tall;
    return squash(ball(CREAM, r * (0.13 + (i % 2) * 0.04), x + p.x, y + h, z + p.z, 1), 0.5);
  }),
  squash(ball(CREAM, r * 0.16, x, y + r * tall, z, 1), 0.4),
];
const stem = (h: number, r: number, x = 0, z = 0, y = 0.1) => strut(STEM, r, [x, y, z], [x, y + h, z], r * 0.72, 8);

/** Săpătorul de trufe: un nas curios pe două labe, care scurmă pământul. */
const truffleDigger: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...loam(0.54), cone(LOAM, 0.26, 0.2, 0.32, 0.08, 0.3, 8), ball(INK, 0.1, 0.3, 0.26, 0.32, 1), ball(lamp, 0.05, 0.42, 0.2, 0.42, 0), ball(INK, 0.08, -0.42, 0.16, 0.3, 1));
  const mole = moving(
    g,
    0.4,
    squash(ball(EARTH, 0.32, 0, 0, 0, 1), 0.92),
    ...cap(ORANGE, lamp, 0.36, 0, 0.14, -0.04),
    ball(RUST, 0.075, 0, -0.02, 0.34, 1),
    ball(CREAM, 0.15, 0, -0.06, 0.22, 1),
    ball(lamp, 0.035, -0.11, 0.08, 0.28, 0),
    ball(lamp, 0.035, 0.11, 0.08, 0.28, 0),
  );
  const paws = [-1, 1].map((side) => {
    const paw = moving(g, 0.26, strut(EARTH, 0.07, [0, 0.06, 0], [side * 0.08, 0, 0.18], 0.06), ...[-0.05, 0, 0.05].map((x) => strut(CREAM, 0.022, [side * 0.08 + x, 0, 0.2], [side * 0.08 + x * 1.3, -0.07, 0.29], 0.006, 5)));
    paw.position.set(side * 0.24, 0.26, 0.12);
    return paw;
  });
  return {
    detail: g,
    height: 0.86,
    animate: (t) => {
      paws.forEach((paw, i) => (paw.rotation.x = 0.55 * Math.sin(t * 5 + i * Math.PI)));
      mole.rotation.z = 0.05 * Math.sin(t * 5);
      mole.position.y = 0.4 + 0.02 * Math.abs(Math.sin(t * 5));
    },
  };
};

/** Cuptorul-pufai: o bilă care se umflă și suflă un nor de aur. */
const puffballKiln: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...loam(0.52), tube(RUST, 0.2, 0.32, 0.16, 0, 0.12, 0, 9), hoop(CREAM, 0.24, 0.03, 0, 0.27), stem(0.26, 0.05, 0.42, 0.2), ...cap(ORANGE, lamp, 0.15, 0.42, 0.36, 0.2, 0.7, 3), stem(0.18, 0.045, -0.42, 0.24), ...cap(RUST, lamp, 0.13, -0.42, 0.28, 0.24, 0.7, 3));
  const puff = moving(g, 0.6, ball(CREAM, 0.35, 0, 0, 0, 2), ...around(6, 0.31).map(({ x, z }) => ball(ORANGE, 0.05, x, 0.14, z, 0)), ...around(5, 0.34, 0.5).map(({ x, z }) => ball(lamp, 0.045, x, -0.04, z, 0)), tube(RUST, 0.1, 0.13, 0.08, 0, 0.31, 0, 8), tube(lamp, 0.08, 0.08, 0.02, 0, 0.385, 0, 8));
  const cloud = Array.from({ length: 6 }, (_, i) => moving(g, 1, ball(lamp, 0.05 + (i % 3) * 0.012, 0, 0, 0, 0)));
  return {
    detail: g,
    height: 1.12,
    animate: (t) => {
      const p = (t * 0.42) % 1;
      const full = p < 0.7 ? p / 0.7 : 1 - (p - 0.7) / 0.3;
      puff.scale.set(0.88 + 0.18 * full, 0.86 + 0.2 * full, 0.88 + 0.18 * full);
      cloud.forEach((dot, i) => {
        const age = Math.max((p - 0.7) / 0.3, 0);
        dot.visible = age > 0;
        const angle = i * 1.05 + 0.4;
        dot.position.set(Math.cos(angle) * 0.36 * age, 1.02 + 0.12 * age + (i % 2) * 0.08, Math.sin(angle) * 0.36 * age);
        dot.scale.setScalar(Math.max(1.3 - age, 0.01));
      });
    },
  };
};

/** Alambicul de rouă: o pălărie largă picură în oala de dedesubt. */
const dewcapStill: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    ...loam(0.54),
    strut(STEM, 0.1, [-0.26, 0.1, -0.12], [-0.14, 0.62, -0.1], 0.08, 8),
    strut(STEM, 0.08, [-0.14, 0.6, -0.1], [0.02, 1, 0], 0.07, 8),
    ...cap(TEAL, lamp, 0.5, 0.04, 1, 0.02, 0.5, 6),
    tube(RUST, 0.26, 0.19, 0.26, 0.2, 0.12, 0.14, 11),
    hoop(CREAM, 0.26, 0.03, 0.2, 0.38, 0.14, 14),
    tube(lamp, 0.23, 0.23, 0.02, 0.2, 0.35, 0.14, 12),
  );
  const drops = [
    [0.4, 0.2],
    [0.14, 0.32],
    [0.2, 0],
  ].map(([x, z]) => {
    const drop = moving(g, 0.9, squash(ball(lamp, 0.045, 0, 0, 0, 1), 1.5));
    drop.position.set(x, 0.9, z);
    return drop;
  });
  return {
    detail: g,
    height: 1.28,
    animate: (t) =>
      drops.forEach((drop, i) => {
        const p = (t * 0.55 + i / 3) % 1;
        const fall = Math.max(p - 0.35, 0) / 0.65;
        drop.position.y = 0.95 - 0.58 * fall * fall;
        drop.scale.setScalar(Math.min(p / 0.35, 1));
      }),
  };
};

/** Reactorul de spori: o ciupercă dansează, iar sporii i se aprind în jur. */
const sporeReactor: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...loam(0.52), tube(EARTH, 0.24, 0.32, 0.12, 0, 0.12, 0, 9), hoop(lamp, 0.25, 0.022, 0, 0.24), ...around(5, 0.42, 0.3).flatMap(({ x, z }, i) => [stem(0.1 + (i % 2) * 0.06, 0.028, x, z), squash(dome(i % 2 ? RUST : ORANGE, 0.085, x, 0.2 + (i % 2) * 0.06, z), 0.8)]));
  const dancer = moving(g, 0.22, stem(0.42, 0.13, 0, 0, 0), hoop(CREAM, 0.14, 0.03, 0, 0.3, 0, 12), ...cap(RUST, lamp, 0.42, 0, 0.42, 0, 0.72, 7));
  const spores = moving(g, 0.6, ...around(9, 0.54).map(({ x, z }, i) => ball(lamp, 0.03 + (i % 3) * 0.008, x, 0.16 * Math.sin(i * 2.2), z, 0)));
  const inner = moving(g, 0.6, ...around(6, 0.4, 0.3).map(({ x, z }, i) => ball(lamp, 0.024, x, -0.12 + 0.1 * Math.cos(i * 1.9), z, 0)));
  return {
    detail: g,
    height: 1.02,
    animate: (t) => {
      dancer.rotation.z = 0.1 * Math.sin(t * 3);
      dancer.scale.y = 1 + 0.05 * Math.sin(t * 6);
      spores.rotation.y = t * 0.8;
      spores.position.y = 0.6 + 0.08 * Math.sin(t * 1.3);
      inner.rotation.y = -t * 1.3;
    },
  };
};

/** Turnul de pălării: o ciupercă la care în fiecare an a crescut încă una. */
const toadstoolTower: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...loam(0.46), strut(STEM, 0.15, [0, 0.1, 0], [0, 1.6, 0], 0.07, 9), ...around(3, 0.32).map(({ x, z }) => strut(STEM, 0.05, [0, 0.3, 0], [x, 0.1, z], 0.02)), box(RUST, 0.13, 0.2, 0.03, 0, 0.14, 0.14), ball(lamp, 0.02, 0.035, 0.24, 0.16, 0));
  const hats = [
    { y: 0.48, r: 0.5, m: ORANGE },
    { y: 0.94, r: 0.4, m: RUST },
    { y: 1.32, r: 0.31, m: ORANGE },
    { y: 1.64, r: 0.23, m: RUST },
  ].map(({ y, r, m }) => moving(g, y, ...cap(m, lamp, r, 0, 0, 0, 0.6, 5)));
  return {
    detail: g,
    height: 1.82,
    animate: (t) =>
      hats.forEach((hat, i) => {
        hat.rotation.y = (i % 2 ? -1 : 1) * t * 0.35;
        hat.position.y = 0.48 + [0, 0.46, 0.84, 1.16][i] + 0.018 * Math.sin(t * 2 - i);
      }),
  };
};

/** Rețeaua de miceliu: fire care leagă ciupercile între ele, pe care aleargă semnale. */
const myceliumMatrix: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const nodes: [number, number, number][] = [
    [0, 1.02, 0],
    [0.44, 0.7, 0.14],
    [-0.42, 0.78, 0.16],
    [0.1, 0.5, 0.44],
    [-0.16, 0.6, -0.42],
    [0.36, 0.42, -0.32],
    [-0.4, 0.34, -0.08],
  ];
  const links: [number, number][] = [[0, 1], [0, 2], [0, 4], [1, 3], [2, 3], [1, 5], [4, 5], [2, 6], [4, 6], [3, 6]];
  still(
    g,
    ...loam(0.56),
    ...nodes.flatMap(([x, y, z], i) => [strut(STEM, 0.028, [x * 0.8, 0.1, z * 0.8], [x, y, z], 0.022, 6), squash(dome(i % 2 ? RUST : ORANGE, i ? 0.14 : 0.2, x, y, z), 0.75), tube(lamp, i ? 0.1 : 0.15, i ? 0.06 : 0.09, 0.025, x, y - 0.02, z, 9)]),
    ...links.map(([a, b]) => strut(CREAM, 0.012, nodes[a], nodes[b], 0.012, 4)),
  );
  const signals = links.map(() => moving(g, 0, ball(lamp, 0.034, 0, 0, 0, 0)));
  return {
    detail: g,
    height: 1.2,
    animate: (t) =>
      signals.forEach((signal, i) => {
        const [a, b] = links[i].map((k) => nodes[k]);
        const p = (t * 0.7 + i * 0.37) % 1;
        signal.position.set(a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p);
      }),
  };
};

/** Inima de sub pălărie: felinarul văii, cu un miez cald sub clopotul lui. */
const glowcapHeart: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const shine = aura(light, 0.2);
  still(g, ...loam(0.54), ...around(4, 0.44, 0.8).flatMap(({ x, z }, i) => [stem(0.14 + (i % 2) * 0.1, 0.034, x, z), ...cap(i % 2 ? ORANGE : TEAL, lamp, 0.13, x, 0.26 + (i % 2) * 0.1, z, 0.75, 3)]), strut(STEM, 0.17, [0, 0.1, 0], [0, 0.52, 0], 0.11, 9));
  const heart = moving(g, 0.74, ball(lamp, 0.23, 0, 0, 0, 2));
  const veil = moving(g, 0.74, ball(shine, 0.36, 0, 0, 0, 2));
  const hat = moving(g, 0.9, ...cap(ORANGE, lamp, 0.56, 0, 0, 0, 0.74, 8), ...around(10, 0.52).map(({ x, z }) => strut(CREAM, 0.014, [x, 0, z], [x * 0.96, -0.16, z * 0.96], 0.008, 4)));
  return {
    detail: g,
    height: 1.42,
    animate: (t) => {
      const beat = Math.sin(t * 1.6);
      heart.scale.setScalar(1 + 0.08 * beat);
      veil.scale.setScalar(1.02 + 0.12 * beat);
      shine.opacity = 0.18 + 0.1 * beat;
      hat.position.y = 0.9 + 0.025 * beat;
      hat.rotation.y = t * 0.2;
    },
  };
};

/** Poarta din cercul zânelor: ciuperci așezate în jurul unei ferestre de lumină. */
const fairyRingGate: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.88;
  still(
    g,
    ...loam(0.58),
    // Rama: un trunchi îndoit, din care cresc ciupercile în afară.
    ...Array.from({ length: 20 }, (_, i) => {
      const [a, b] = [i, i + 1].map((k) => (k / 20) * Math.PI * 2);
      return strut(EARTH, 0.075, [Math.cos(a) * 0.52, Y + Math.sin(a) * 0.52, 0], [Math.cos(b) * 0.52, Y + Math.sin(b) * 0.52, 0], 0.075, 6);
    }),
    ...Array.from({ length: 11 }, (_, i) => {
      const a = (i / 11) * Math.PI * 2 + 0.28;
      const size = 0.09 + (i % 3) * 0.022;
      const [x, y] = [Math.cos(a), Math.sin(a)];
      const hat = squash(dome(i % 2 ? ORANGE : RUST, size, x * 0.67, Y + y * 0.67, 0.03), 0.8);
      hat.rotation.z = a - Math.PI / 2;
      return [strut(STEM, 0.03, [x * 0.56, Y + y * 0.56, 0], [x * 0.67, Y + y * 0.67, 0.03], 0.024, 6), hat, ball(lamp, 0.03, x * 0.6, Y + y * 0.6, 0.08, 0)];
    }).flat(),
    ...[-1, 1].flatMap((side) => [stem(0.3, 0.07, side * 0.5, 0.22), ...cap(ORANGE, lamp, 0.2, side * 0.5, 0.4, 0.22, 0.7, 4), leaf(MOSS, [side * 0.3, 0.12, 0.34], [side * 0.44, 0.3, 0.44], 0.08)]),
  );
  const pool = horizon(light, 0.49, Y);
  g.add(pool);
  const dust = Array.from({ length: 6 }, (_, i) => {
    const dot = moving(g, Y, ball(lamp, 0.028, 0, 0, 0, 0));
    return { dot, angle: i * 1.05 };
  });
  return {
    detail: g,
    height: 1.72,
    animate: (t) => {
      pool.rotation.z = t * 0.9;
      dust.forEach(({ dot, angle }, i) => {
        const p = (t * 0.3 + i / 6) % 1;
        dot.position.set(Math.cos(angle + t * 0.4) * 0.36 * (1 - p), Y + Math.sin(angle + t * 0.4) * 0.36 * (1 - p), 0.08 + p * 0.5);
        dot.scale.setScalar(Math.sin(p * Math.PI) + 0.01);
      });
    },
  };
};

export const HOLLOW: readonly Builder[] = [truffleDigger, puffballKiln, dewcapStill, sporeReactor, toadstoolTower, myceliumMatrix, glowcapHeart, fairyRingGate];
