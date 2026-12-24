// Fabricile sectorului 15, Firefly Marsh: broaște, trestii, nuferi și mii de licurici, noaptea.
// Fiecare folosește ce a lăsat fabrica dinainte (poveștile sunt în config.ts).
import { Group } from 'three';
import { around, aura, ball, box, cone, gem, glass, glow, hoop, horizon, leaf, mosaic, moving, solid, squash, still, strut, tube, type Builder } from '../parts';

const FROG = solid('#6cc24a');
const BELLY = solid('#e4f2a8');
const REED = solid('#4e9a68');
const DARK = solid('#1c4047');
const MUD = solid('#4a3f3a');
const WOOD = solid('#7a5a42');
const PINK = solid('#ff9ac8');
const CREAM = solid('#fff3da');
const TEAL = solid('#2aa79a');
const INK = solid('#0f2226');
const WATER = solid('#1f6f80', '#0e4a5a', 0.5);

/** Soclul: un ochi de apă cu malul de noroi. */
const pond = (r = 0.52) => [tube(DARK, r, r + 0.07, 0.08, 0, 0, 0, 12), hoop(MUD, r - 0.03, 0.05, 0, 0.08, 0, 14), tube(WATER, r - 0.06, r - 0.06, 0.03, 0, 0.06, 0, 14)];
/** O frunză de nufăr pe apă. */
const pad = (x: number, z: number, r: number, y = 0.1) => tube(FROG, r, r * 0.86, 0.025, x, y, z, 9);
/** Licurici care se plimbă fiecare pe drumul lui. */
function fireflies(g: Group, light: string, count: number, r: number, y: number, h: number) {
  const list = Array.from({ length: count }, () => moving(g, y, ball(glow(light), 0.03, 0, 0, 0, 0)));
  return (t: number) =>
    list.forEach((one, i) => {
      const a = t * (0.5 + (i % 3) * 0.17) + i * 2.4;
      one.position.set(Math.cos(a) * r * (0.7 + 0.3 * Math.sin(i * 5)), y + h * Math.sin(t * 0.8 + i * 1.9), Math.sin(a * 1.13) * r);
      one.scale.setScalar(0.55 + 0.6 * Math.max(0, Math.sin(t * 2.6 + i * 1.7)));
    });
}

/** Draga-broască: scoate limba după noroiul strălucitor. */
const frogDredger: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...pond(0.56), pad(-0.3, 0.3, 0.17), pad(0.36, -0.3, 0.14), cone(MUD, 0.17, 0.16, 0.34, 0.08, 0.34, 8), ball(lamp, 0.045, 0.34, 0.26, 0.34, 0));
  const frog = moving(
    g,
    0.1,
    squash(ball(FROG, 0.34, 0, 0.24, -0.1, 1), 0.82),
    squash(ball(BELLY, 0.26, 0, 0.18, 0.02, 1), 0.8),
    squash(ball(FROG, 0.26, 0, 0.48, 0.04, 1), 0.72),
    ...[-1, 1].flatMap((side) => [
      ball(FROG, 0.095, side * 0.15, 0.65, 0.05, 1),
      ball(lamp, 0.062, side * 0.16, 0.67, 0.1, 1),
      ball(INK, 0.03, side * 0.165, 0.68, 0.152, 0),
      squash(ball(FROG, 0.15, side * 0.31, 0.12, -0.08, 1), 0.8),
      strut(FROG, 0.055, [side * 0.22, 0.24, 0.08], [side * 0.28, 0.02, 0.26], 0.045),
      box(BELLY, 0.13, 0.03, 0.1, side * 0.28, 0, 0.29),
    ]),
    box(INK, 0.26, 0.022, 0.03, 0, 0.42, 0.265),
  );
  const tongue = moving(frog, 0.43, strut(PINK, 0.03, [0, 0, 0], [0, -0.02, 0.3], 0.034), ball(PINK, 0.055, 0, -0.02, 0.3, 0));
  tongue.position.z = 0.25;
  return {
    detail: g,
    height: 0.98,
    animate: (t) => {
      const p = (t * 0.55) % 1;
      tongue.scale.set(1, 1, 0.02 + 1.25 * Math.max(0, Math.sin(Math.min(p / 0.28, 1) * Math.PI)));
      tongue.rotation.x = 0.5;
      frog.scale.set(1, 1 + 0.03 * Math.sin(t * 2.4), 1);
    },
  };
};

/** Cuptorul din trestii: șapte papuri care ard mocnit. */
const reedFurnace: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...pond(0.52), tube(MUD, 0.26, 0.34, 0.2, 0, 0.08, 0, 9), hoop(WOOD, 0.26, 0.035, 0, 0.28, 0, 14), tube(lamp, 0.23, 0.23, 0.02, 0, 0.27, 0, 12), box(lamp, 0.16, 0.08, 0.05, 0, 0.13, 0.3));
  const reeds = [[0, 0], [0.13, 0.06], [-0.12, 0.08], [0.06, -0.14], [-0.09, -0.12], [0.18, -0.06], [-0.19, -0.02]].map(([x, z], i) => {
    const h = 0.46 + ((i * 3) % 7) * 0.065;
    const reed = mosaic(g, 0.24, strut(REED, 0.02, [0, 0, 0], [x * 0.7, h, z * 0.7], 0.016, 5), tube(WOOD, 0.045, 0.045, 0.2, x * 0.7, h - 0.02, z * 0.7, 7), cone(WOOD, 0.014, 0.09, x * 0.7, h + 0.17, z * 0.7, 4));
    still(reed, tube(lamp, 0.048, 0.048, 0.05, x * 0.7, h + 0.05, z * 0.7, 7));
    reed.position.set(x, 0.24, z);
    return reed;
  });
  still(g, ...around(6, 0.42, 0.3).map(({ x, z }, i) => leaf(REED, [x, 0.08, z], [x * 1.16, 0.46 + (i % 2) * 0.16, z * 1.16], 0.08)));
  return {
    detail: g,
    height: 1.28,
    animate: (t) => {
      reeds.forEach((reed, i) => {
        reed.rotation.z = 0.06 * Math.sin(t * 1.1 + i * 0.5);
        reed.rotation.x = 0.04 * Math.sin(t * 0.8 + i);
      });
      lamp.color.set(light).multiplyScalar(0.78 + 0.22 * Math.sin(t * 4.2));
    },
  };
};

/** Rafinăria-nufăr: o floare pe apă, care se strânge în jurul picăturii ei. */
const lilyRefinery: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...pond(0.58), pad(0, 0, 0.42, 0.11), pad(0.42, 0.3, 0.15), pad(-0.42, -0.26, 0.17), tube(REED, 0.14, 0.2, 0.08, 0, 0.13, 0, 9));
  const petals = [
    { n: 8, r: 0.44, h: 0.24, m: PINK },
    { n: 6, r: 0.32, h: 0.42, m: CREAM },
  ].flatMap(({ n, r, h, m }, k) =>
    around(n, 1, k * 0.4).map(({ angle }, i) => {
      const petal = moving(g, 0.2, leaf(m, [0, 0, 0.05], [0, h, r], 0.2 - k * 0.03, 0.025));
      petal.rotation.order = 'YXZ';
      petal.rotation.y = angle;
      return { petal, i, k };
    }),
  );
  const drop = moving(g, 0.56, squash(ball(lamp, 0.13, 0, 0, 0, 1), 1.25), cone(lamp, 0.075, 0.16, 0, 0.12, 0, 8));
  const fly = fireflies(g, light, 4, 0.5, 0.7, 0.14);
  return {
    detail: g,
    height: 0.98,
    animate: (t) => {
      const open = 0.5 + 0.5 * Math.sin(t * 0.8);
      for (const { petal, k } of petals) petal.rotation.x = (k ? -0.42 : -0.2) + 0.5 * open;
      drop.position.y = 0.52 + 0.08 * open;
      drop.rotation.y = t * 0.8;
      fly(t);
    },
  };
};

/** Reactorul cu licurici: un borcan cu capacul deschis. */
const fireflyReactor: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const jar = glass('#c8fff0', 0.24);
  still(g, ...pond(0.52), tube(WOOD, 0.36, 0.4, 0.1, 0, 0.08, 0, 10), hoop(TEAL, 0.36, 0.03, 0, 0.19), ...around(4, 0.36, 0.8).map(({ x, z }) => leaf(REED, [x, 0.1, z], [x * 1.3, 0.42, z * 1.3], 0.1)));
  still(g, hoop(CREAM, 0.23, 0.035, 0, 0.88, 0, 16), tube(MUD, 0.27, 0.3, 0.06, 0, 0.18, 0, 12), strut(REED, 0.022, [0.05, 0.22, 0], [-0.04, 0.6, 0.04], 0.012, 5), leaf(FROG, [0, 0.42, 0.02], [0.16, 0.54, 0.06], 0.1));
  const lid = moving(g, 0.96, tube(WOOD, 0.24, 0.24, 0.05, 0, 0, 0, 12), ball(WOOD, 0.045, 0, 0.08, 0, 0));
  lid.position.set(-0.17, 0.98, -0.05);
  lid.rotation.z = 0.62;
  const swarm = fireflies(g, light, 7, 0.19, 0.54, 0.22);
  const free = fireflies(g, light, 5, 0.44, 0.98, 0.18);
  const heart = moving(g, 0.52, ball(lamp, 0.08, 0, 0, 0, 1));
  still(g, tube(jar, 0.33, 0.33, 0.52, 0, 0.22, 0, 14), tube(jar, 0.22, 0.33, 0.13, 0, 0.74, 0, 14));
  return {
    detail: g,
    height: 1.24,
    animate: (t) => {
      swarm(t * 1.4);
      free(t);
      heart.scale.setScalar(0.8 + 0.35 * Math.max(0, Math.sin(t * 2.2)));
      lid.rotation.z = 0.62 + 0.05 * Math.sin(t * 1.7);
    },
  };
};

/** Turnul-salcie: crengi lungi, cu lumini până aproape de apă. */
const willowTower: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    ...pond(0.5),
    strut(WOOD, 0.17, [0.02, 0.05, 0], [-0.08, 0.7, 0.02], 0.12, 8),
    strut(WOOD, 0.12, [-0.08, 0.68, 0.02], [0.04, 1.34, 0], 0.08, 8),
    ...around(5, 0.3, 0.2).map(({ x, z }) => strut(WOOD, 0.06, [0, 0.26, 0], [x, 0.06, z], 0.02)),
    ...around(6, 0.36).map(({ x, z }) => strut(WOOD, 0.045, [0.03, 1.24, 0], [x, 1.56, z], 0.03)),
    squash(ball(REED, 0.44, 0.02, 1.6, 0, 1), 0.6),
    squash(ball(FROG, 0.28, -0.05, 1.76, 0.05, 1), 0.6),
  );
  // Patru perdele a câte trei crengi: fiecare se leagănă deodată.
  const strands = [0, 1, 2, 3].map((k) => {
    const spots = around(12, 0.42).slice(k * 3, k * 3 + 3).map(({ x, z }, i) => ({ x, z, long: 0.72 + ((i + k) % 3) * 0.2, m: i % 2 ? REED : FROG }));
    const strand = mosaic(
      g,
      1.58,
      ...spots.flatMap(({ x, z, long, m }) => [
        strut(m, 0.02, [x, 0, z], [x * 1.16, -long, z * 1.16], 0.01, 4),
        ...[0.4, 0.7, 1].map((p) => leaf(m, [x * (1 + 0.16 * p), -long * p + 0.12, z * (1 + 0.16 * p)], [x * (1 + 0.3 * p), -long * p - 0.04, z * (1 + 0.3 * p)], 0.08)),
      ]),
    );
    still(strand, ...spots.map(({ x, z, long }) => ball(lamp, 0.035, x * 1.17, -long - 0.03, z * 1.17, 0)));
    return strand;
  });
  return {
    detail: g,
    height: 1.96,
    animate: (t) =>
      strands.forEach((strand, i) => {
        strand.rotation.z = 0.05 * Math.sin(t * 0.9 + i * 0.9);
        strand.rotation.x = 0.04 * Math.sin(t * 0.7 + i * 1.3);
      }),
  };
};

/** Războiul libelulelor: țes drumurile nopții pe un cadru de trestie. */
const dragonflyLoom: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    ...pond(0.54),
    ...[-1, 1].map((side) => strut(WOOD, 0.045, [side * 0.42, 0.06, 0], [side * 0.38, 1.1, 0], 0.035)),
    strut(WOOD, 0.04, [-0.46, 1.06, 0], [0.46, 1.06, 0]),
    strut(WOOD, 0.035, [-0.44, 0.28, 0], [0.44, 0.28, 0]),
    // Firele: drepte și în diagonală, ca o hartă cu noduri aprinse.
    ...Array.from({ length: 7 }, (_, i) => strut(TEAL, 0.009, [-0.33 + i * 0.11, 0.28, 0], [-0.33 + i * 0.11, 1.06, 0], 0.009, 4)),
    ...[
      [-0.33, 0.44, 0.0, 0.66],
      [0, 0.66, 0.33, 0.5],
      [-0.33, 0.88, 0, 0.66],
      [0, 0.66, 0.22, 0.94],
      [-0.11, 0.38, 0, 0.66],
    ].map(([x, y, x2, y2]) => strut(lamp, 0.011, [x, y, 0.01], [x2, y2, 0.01], 0.011, 4)),
    ...[[-0.33, 0.44], [0, 0.66], [0.33, 0.5], [-0.33, 0.88], [0.22, 0.94], [-0.11, 0.38]].map(([x, y]) => gem(lamp, 0.035, 0.07, x, y - 0.035, 0.01)),
  );
  const flies = [0, 1].map((k) => {
    const fly = moving(g, 0.8, strut(k ? TEAL : PINK, 0.03, [0, 0, 0.1], [0, 0, -0.3], 0.01, 6), ball(k ? TEAL : PINK, 0.05, 0, 0.01, 0.13, 0), ball(lamp, 0.026, -0.03, 0.03, 0.16, 0), ball(lamp, 0.026, 0.03, 0.03, 0.16, 0));
    const wings = [-1, 1].map((side) => moving(fly, 0.03, leaf(glass('#d8fff4', 0.6), [0, 0, 0.05], [side * 0.3, 0.02, 0.1], 0.1, 0.008), leaf(glass('#d8fff4', 0.6), [0, 0, -0.02], [side * 0.27, 0.02, -0.08], 0.09, 0.008)));
    return { fly, wings };
  });
  return {
    detail: g,
    height: 1.24,
    animate: (t) =>
      flies.forEach(({ fly, wings }, i) => {
        const a = t * 1.1 + i * Math.PI;
        fly.position.set(Math.sin(a) * 0.42, 0.72 + 0.26 * Math.sin(a * 2 + i), Math.cos(a) * 0.26);
        fly.rotation.y = a + Math.PI / 2;
        wings.forEach((wing, k) => (wing.rotation.z = (k ? 1 : -1) * 0.35 * Math.sin(t * 26)));
      }),
  };
};

/** Luna mlaștinii: o lună căzută în apă, păzită de un stârc. */
const marshMoon: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const shine = aura(light, 0.22);
  still(
    g,
    ...pond(0.58),
    pad(-0.4, 0.22, 0.14),
    // Stârcul de pe mal.
    strut(WOOD, 0.014, [0.4, 0.08, 0.16], [0.4, 0.4, 0.16], 0.014, 4),
    strut(WOOD, 0.014, [0.46, 0.08, 0.12], [0.44, 0.4, 0.14], 0.014, 4),
    squash(ball(CREAM, 0.12, 0.42, 0.46, 0.14, 1), 0.75),
    strut(CREAM, 0.035, [0.38, 0.5, 0.16], [0.34, 0.74, 0.22], 0.022, 6),
    ball(CREAM, 0.045, 0.33, 0.77, 0.23, 0),
    strut(PINK, 0.018, [0.32, 0.77, 0.25], [0.24, 0.72, 0.38], 0.004, 5),
    leaf(DARK, [0.42, 0.5, 0.1], [0.56, 0.4, -0.02], 0.12),
    ...around(5, 0.48, 2.2).map(({ x, z }, i) => leaf(REED, [x, 0.08, z], [x * 1.08, 0.5 + (i % 2) * 0.18, z * 1.08], 0.07)),
  );
  // Secera: un arc gros de bile, subțiat spre vârfuri, cu o față rotundă de lumină.
  const moon = moving(
    g,
    0.72,
    ...Array.from({ length: 12 }, (_, i) => {
      const at = (k: number): [number, number, number] => [Math.cos(0.75 + k * 0.4) * 0.33, Math.sin(0.75 + k * 0.4) * 0.33, 0];
      const thick = (k: number) => 0.012 + 0.11 * Math.sin((k / 12) * Math.PI);
      return strut(lamp, thick(i), at(i), at(i + 1), thick(i + 1), 8);
    }),
    gem(CREAM, 0.05, 0.12, 0.16, 0.1, 0),
  );
  moon.position.x = -0.06;
  const haze = moving(g, 0.72, ball(shine, 0.46, 0, 0, 0, 2));
  haze.position.x = -0.06;
  const ripples = [0, 1].map(() => moving(g, 0.1, hoop(lamp, 0.3, 0.012, 0, 0, 0, 20)));
  const fly = fireflies(g, light, 5, 0.42, 0.9, 0.25);
  return {
    detail: g,
    height: 1.24,
    animate: (t) => {
      moon.position.y = 0.72 + 0.04 * Math.sin(t * 0.9);
      moon.rotation.z = 0.12 * Math.sin(t * 0.7);
      shine.opacity = 0.17 + 0.08 * Math.sin(t * 1.4);
      ripples.forEach((one, i) => {
        const p = (t * 0.35 + i * 0.5) % 1;
        one.scale.set(0.4 + 1.1 * p, 1 - p, 0.4 + 1.1 * p);
      });
      fly(t);
    },
  };
};

/** Poarta de ceață: doi copaci bătrâni se ating sus, iar între ei e doar lumină. */
const mistGate: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.84;
  still(
    g,
    ...pond(0.6),
    ...[-1, 1].flatMap((side) => [
      strut(WOOD, 0.11, [side * 0.56, 0.05, 0], [side * 0.66, 0.6, 0], 0.09, 7),
      strut(WOOD, 0.09, [side * 0.66, 0.58, 0], [side * 0.5, 1.2, 0], 0.065, 7),
      strut(WOOD, 0.065, [side * 0.5, 1.18, 0], [0, 1.5, 0], 0.045, 7),
      strut(WOOD, 0.05, [side * 0.6, 0.9, 0.02], [side * 0.6, 1.14, 0.3], 0.02, 6),
      squash(ball(REED, 0.15, side * 0.6, 1.18, 0.32, 1), 0.7),
      squash(ball(FROG, 0.2, side * 0.48, 1.4, 0, 1), 0.65),
      strut(WOOD, 0.05, [side * 0.56, 0.2, 0], [side * 0.72, 0.06, 0.2], 0.02),
      strut(REED, 0.008, [side * 0.6, 1.12, 0.34], [side * 0.6, 0.84, 0.34], 0.008, 4),
      ball(lamp, 0.05, side * 0.6, 0.8, 0.34, 1),
    ]),
    squash(ball(REED, 0.24, 0, 1.54, 0, 1), 0.6),
    ball(lamp, 0.045, 0, 1.36, 0.06, 0),
  );
  const pool = horizon(light, 0.52, Y);
  g.add(pool);
  const mist = [0, 1, 2].map((i) => moving(g, 0.16, squash(ball(glass('#d6fff2', 0.22), 0.26 - i * 0.04, 0, 0, 0, 1), 0.4)));
  const fly = fireflies(g, light, 6, 0.55, 0.8, 0.36);
  return {
    detail: g,
    height: 1.74,
    animate: (t) => {
      pool.rotation.z = -t * 0.8;
      mist.forEach((puff, i) => puff.position.set(Math.sin(t * 0.4 + i * 2.1) * 0.42, 0.16 + i * 0.05, 0.16 + 0.12 * Math.cos(t * 0.3 + i)));
      fly(t);
    },
  };
};

export const MARSH: readonly Builder[] = [frogDredger, reedFurnace, lilyRefinery, fireflyReactor, willowTower, dragonflyLoom, marshMoon, mistGate];
