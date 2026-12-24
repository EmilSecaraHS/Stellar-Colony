// Fabricile sectorului 8, Song Halls: instrumente uriașe din argint și indigo. Fiecare cântă mai departe ce a
// început fabrica dinainte (poveștile sunt în config.ts).
import { CylinderGeometry, Group, type Material } from 'three';
import { around, ball, box, cone, dome, gem, glow, hoop, horizon, moving, part, ring, solid, still, strut, tube, turned, type Builder } from '../parts';

const INDIGO = solid('#3f52d6');
const NIGHT = solid('#1b2470');
const BLUE = solid('#7189ff');
const SILVER = solid('#dde3f8');
const STEEL = solid('#98a6e2');
const BRASS = solid('#efc566');
const SKIN = solid('#f6f1ff');

/** Un disc în picioare, cu fața spre +Z. */
const disc = (m: Material, r: number, thick: number, x: number, y: number, z: number, sides = 20) => turned(part(new CylinderGeometry(r, r, thick, sides), m, x, y, z), Math.PI / 2);

/** O notă muzicală: capul, codița și steguletul. */
const note = (m: Material, x: number, y: number, z: number, size = 1) => [ball(m, 0.045 * size, x, y, z, 0), box(m, 0.016 * size, 0.17 * size, 0.016 * size, x + 0.036 * size, y, z), box(m, 0.07 * size, 0.03 * size, 0.016 * size, x + 0.066 * size, y + 0.14 * size, z)];

/** Cariera de tobe: două bețe bat pe rând într-o tobă mare, iar valul ei crapă piatra. */
const drumQuarry: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    tube(NIGHT, 0.56, 0.62, 0.09, 0, 0, 0, 12),
    tube(INDIGO, 0.42, 0.36, 0.42, 0, 0.09, 0, 14),
    hoop(SILVER, 0.42, 0.035, 0, 0.5, 0, 18),
    hoop(SILVER, 0.37, 0.028, 0, 0.13, 0, 18),
    tube(SKIN, 0.4, 0.4, 0.03, 0, 0.5, 0, 18),
    ...around(10, 0.4).map(({ x, z }, i) => strut(i % 2 ? BRASS : SILVER, 0.012, [x, 0.5, z], [x * 0.9, 0.13, z * 0.9], 0.012, 4)),
    gem(BLUE, 0.12, 0.3, 0.52, 0.02, 0.3),
    gem(STEEL, 0.09, 0.22, 0.6, 0.02, 0.08),
    gem(BLUE, 0.1, 0.24, -0.55, 0.02, 0.26),
  );
  const sticks = [-1, 1].map((side) => {
    const stick = moving(g, 0.94, strut(BRASS, 0.024, [0, 0, 0], [-side * 0.4, -0.02, 0.14]), ball(SILVER, 0.065, -side * 0.42, -0.02, 0.15, 0));
    stick.position.x = side * 0.5;
    return stick;
  });
  const wave = glow(light, 0.7);
  const ripple = moving(g, 0.545, hoop(wave, 0.3, 0.018, 0, 0, 0, 24));
  still(g, ...around(8, 0.46).map(({ x, z }) => ball(lamp, 0.03, x, 0.3, z, 0)));
  return {
    detail: g,
    height: 1.02,
    animate: (t) => {
      const beat = (t * 1.5) % 1;
      sticks.forEach((stick, i) => {
        const up = Math.abs(Math.sin((t * 0.75 + i * 0.5) * Math.PI));
        stick.rotation.z = (i ? 1 : -1) * (0.62 - 0.55 * up);
      });
      ripple.scale.set(0.3 + beat, 1, 0.3 + beat);
      wave.opacity = 0.8 * (1 - beat);
    },
  };
};

/** Turnătoria de clopote: un clopot de argint se leagănă în rama lui, deasupra jarului. */
const bellFoundry: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const TOP = 1.1;
  still(
    g,
    box(NIGHT, 1.14, 0.1, 0.74),
    ...[-0.46, 0.46].flatMap((x) => [box(INDIGO, 0.12, 1.02, 0.16, x, 0.1), box(SILVER, 0.18, 0.07, 0.24, x, 0.1), cone(BRASS, 0.08, 0.12, x, 1.18, 0, 4)]),
    box(INDIGO, 1.06, 0.1, 0.18, 0, TOP - 0.02),
    tube(STEEL, 0.32, 0.24, 0.12, 0, 0.1, 0, 12),
    tube(lamp, 0.27, 0.27, 0.02, 0, 0.21, 0, 12),
  );
  const bell = moving(g, TOP, tube(BRASS, 0.05, 0.05, 0.08, 0, -0.1, 0, 8), dome(SILVER, 0.19, 0, -0.27), tube(SILVER, 0.19, 0.23, 0.2, 0, -0.47, 0, 14), tube(SILVER, 0.23, 0.33, 0.14, 0, -0.61, 0, 14), hoop(BRASS, 0.32, 0.026, 0, -0.6, 0, 18), hoop(BLUE, 0.21, 0.018, 0, -0.42, 0, 16));
  const clapper = moving(g, TOP, strut(BRASS, 0.018, [0, -0.3, 0], [0, -0.64, 0]), ball(lamp, 0.07, 0, -0.67, 0));
  const wave = glow(light, 0.6);
  const ring1 = moving(g, 0.62, ring(wave, 0.42, 0.012, 0, 0, 0.1, 26));
  return {
    detail: g,
    height: 1.28,
    animate: (t) => {
      bell.rotation.z = 0.26 * Math.sin(t * 2.6);
      clapper.rotation.z = -0.22 * Math.sin(t * 2.6 + 0.5);
      const p = (t * 0.83) % 1;
      ring1.scale.setScalar(0.5 + 0.65 * p);
      wave.opacity = 0.6 * (1 - p);
    },
  };
};

/** Distileria de flaute: un nai mare; din fiecare țeavă urcă pe rând câte o notă. */
const fluteDistillery: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const pipes = Array.from({ length: 7 }, (_, i) => ({ x: -0.48 + i * 0.16, h: 0.5 + 0.075 * i, z: -0.12 + 0.02 * Math.abs(i - 3) }));
  still(
    g,
    box(NIGHT, 1.3, 0.1, 0.76),
    box(INDIGO, 1.16, 0.12, 0.44, 0, 0.1, -0.08),
    ...pipes.flatMap(({ x, h, z }, i) => [tube(i % 2 ? SILVER : BLUE, 0.07, 0.07, h, x, 0.2, z, 10), hoop(BRASS, 0.07, 0.016, x, 0.2 + h, z, 10), tube(lamp, 0.052, 0.052, 0.012, x, 0.2 + h, z, 8), box(NIGHT, 0.05, 0.035, 0.03, x, 0.32, z + 0.06)]),
    strut(BRASS, 0.03, [-0.56, 0.44, -0.02], [0.56, 0.5, -0.02]),
    // Sticluțele în care se adună notele.
    ...[-0.36, 0, 0.36].flatMap((x) => [tube(STEEL, 0.07, 0.085, 0.14, x, 0.1, 0.28, 8), tube(lamp, 0.05, 0.05, 0.05, x, 0.24, 0.28, 8)]),
  );
  const notes = [0, 1, 2].map(() => moving(g, 0, ...note(lamp, 0, 0, 0)));
  return {
    detail: g,
    height: 1.3,
    animate: (t) => {
      notes.forEach((item, i) => {
        const run = t * 0.55 + i / 3;
        const { x, h, z } = pipes[(Math.floor(run) * 3 + i * 2) % pipes.length];
        const p = run % 1;
        item.position.set(x + 0.05 * Math.sin(p * 6), 0.24 + h + p * (0.95 - h), z);
        item.scale.setScalar(Math.sin(p * Math.PI));
      });
    },
  };
};

/** Reactorul de bas: o boxă uriașă, ale cărei membrane împing aerul. */
const bassReactor: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const FRONT = 0.27;
  still(
    g,
    box(NIGHT, 1.1, 0.1, 0.78),
    box(INDIGO, 0.84, 1.1, 0.5, 0, 0.1),
    box(NIGHT, 0.74, 1, 0.03, 0, 0.15, 0.25),
    box(SILVER, 0.9, 0.05, 0.56, 0, 1.18),
    ring(SILVER, 0.29, 0.032, 0, 0.47, FRONT, 24),
    ring(SILVER, 0.18, 0.026, 0, 0.94, FRONT, 20),
    ring(lamp, 0.255, 0.013, 0, 0.47, FRONT + 0.02, 24),
    ring(lamp, 0.15, 0.012, 0, 0.94, FRONT + 0.02, 20),
    ...[-0.31, 0.31].flatMap((x) => [0.8, 1.08].map((y) => ball(BRASS, 0.026, x, y, FRONT, 0))),
    ...[-1, 1].flatMap((side) => [box(STEEL, 0.07, 0.8, 0.36, side * 0.46, 0.2), box(lamp, 0.02, 0.6, 0.05, side * 0.5, 0.3, 0.06)]),
  );
  const woofer = moving(g, 0.47, disc(STEEL, 0.24, 0.03, 0, 0, FRONT - 0.02), disc(BLUE, 0.17, 0.04, 0, 0, FRONT), turned(dome(SILVER, 0.09, 0, 0, FRONT + 0.02), Math.PI / 2));
  const tweeter = moving(g, 0.94, disc(STEEL, 0.14, 0.03, 0, 0, FRONT - 0.02), turned(dome(BRASS, 0.07, 0, 0, FRONT), Math.PI / 2));
  const wave = glow(light, 0.6);
  const boom = moving(g, 0.47, ring(wave, 0.3, 0.014, 0, 0, FRONT + 0.05, 26));
  return {
    detail: g,
    height: 1.26,
    animate: (t) => {
      const p = (t * 1.4) % 1;
      const kick = Math.exp(-p * 7);
      woofer.position.z = 0.07 * kick;
      tweeter.position.z = 0.03 * Math.abs(Math.sin(t * 11));
      boom.position.z = 0.26 * p;
      boom.scale.setScalar(0.9 + 0.55 * p);
      wave.opacity = 0.65 * (1 - p);
    },
  };
};

/** Turla orgii: țevile urcă spre mijloc, iar luminile lor se aprind pe rând, ca un imn. */
const organSpire: Builder = (light) => {
  const g = new Group();
  const ranks = [
    { r: 0, count: 1, h: 1.42, thick: 0.13 },
    { r: 0.25, count: 6, h: 1.05, thick: 0.095 },
    { r: 0.43, count: 10, h: 0.62, thick: 0.075 },
  ];
  still(
    g,
    tube(NIGHT, 0.6, 0.66, 0.1, 0, 0, 0, 12),
    tube(INDIGO, 0.54, 0.58, 0.14, 0, 0.1, 0, 12),
    hoop(BRASS, 0.55, 0.028, 0, 0.24, 0, 20),
    ...ranks.flatMap(({ r, count, h, thick }, rank) =>
      around(count, r).flatMap(({ x, z }, i) => [tube(rank === 1 ? BLUE : i % 2 ? STEEL : SILVER, thick, thick * 0.92, h - (i % 2) * 0.09, x, 0.22, z, 9), hoop(BRASS, thick, 0.016, x, 0.22 + h - (i % 2) * 0.09, z, 9)]),
    ),
    cone(SILVER, 0.09, 0.14, 0, 1.64, 0, 8),
  );
  // Gurile țevilor: o lumină pentru fiecare rând.
  const lamps = ranks.map(({ r, count, h, thick }) => {
    const lamp = glow(light);
    still(g, ...around(count, r).flatMap(({ x, z }, i) => [tube(lamp, thick * 0.78, thick * 0.78, 0.014, x, 0.225 + h - (i % 2) * 0.09, z, 8), ...(r === 0.43 ? [turned(box(lamp, 0.06, 0.09, 0.02, x * 1.16, 0.34, z * 1.16), 0, (i / count) * Math.PI * 2)] : [])]));
    return lamp;
  });
  const wave = glow(light, 0.6);
  const hymn = moving(g, 1, hoop(wave, 0.3, 0.014, 0, 0, 0, 26));
  return {
    detail: g,
    height: 1.84,
    animate: (t) => {
      lamps.forEach((lamp, i) => lamp.color.set(light).multiplyScalar(0.55 + 0.5 * Math.max(0, Math.sin(t * 2.4 - i * 1.5))));
      const p = (t * 0.5) % 1;
      hymn.position.y = 1.1 + 0.66 * p;
      hymn.scale.set(0.6 + p, 1, 0.6 + p);
      wave.opacity = 0.6 * (1 - p);
    },
  };
};

/** Matricea de harpă: corzi de lumină într-o ramă curbată; fiecare tremură altfel. */
const harpMatrix: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  // Gâtul harpei: o curbă de la coloană la cutia de rezonanță.
  const neck = (p: number): [number, number, number] => [-0.42 + 0.86 * p, 1.38 - 0.3 * Math.sin(p * Math.PI * 0.9) - 0.16 * p, 0];
  const board = (p: number): [number, number, number] => [-0.3 + 0.76 * p, 0.2 + 0.82 * p, 0];
  const steps = Array.from({ length: 8 }, (_, i) => i);
  still(
    g,
    tube(NIGHT, 0.52, 0.58, 0.1, 0, 0, 0, 10),
    box(INDIGO, 0.8, 0.09, 0.4, 0, 0.09),
    strut(SILVER, 0.055, [-0.42, 0.14, 0], [-0.42, 1.4, 0], 0.045, 8),
    ball(BRASS, 0.075, -0.42, 1.42, 0),
    hoop(BRASS, 0.06, 0.018, -0.42, 0.3, 0, 10),
    ...steps.map((i) => strut(BLUE, 0.05, neck(i / 8), neck((i + 1) / 8), 0.05, 7)),
    strut(INDIGO, 0.12, [-0.32, 0.16, 0], [0.48, 1.0, 0], 0.07, 6),
    ball(BRASS, 0.06, 0.45, 1, 0, 0),
  );
  const strings = steps.map((i) => {
    const p = (i + 0.7) / 8.6;
    const [x, top] = neck(p);
    const bottom = board((x + 0.3) / 0.76 < 0 ? 0 : (x + 0.3) / 0.76)[1];
    const string = moving(g, 0, strut(lamp, 0.009, [0, bottom, 0], [0, top, 0], 0.009, 4));
    string.position.x = x;
    return string;
  });
  const spark = moving(g, 0, gem(lamp, 0.05, 0.15, 0, -0.07));
  return {
    detail: g,
    height: 1.5,
    animate: (t) => {
      const run = (t * 0.5) % 1;
      strings.forEach((string, i) => {
        const pluck = Math.max(0, 1 - Math.abs(run * 9 - i - 0.5) / 2);
        string.position.z = 0.03 * pluck * Math.sin(t * 38);
      });
      const [x, y] = neck(run);
      spark.position.set(x, y - 0.16, 0.1);
      spark.rotation.y = t * 4;
    },
  };
};

/** Steaua-cor: o stea în jurul căreia cântă cinci capete rotunde. */
const choirStar: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 1.02;
  const ink = solid('#141a4c');
  still(g, tube(NIGHT, 0.56, 0.62, 0.1, 0, 0, 0, 10), tube(INDIGO, 0.4, 0.5, 0.12, 0, 0.1, 0, 10), tube(SILVER, 0.06, 0.16, 0.4, 0, 0.22, 0, 8), hoop(BRASS, 0.42, 0.026, 0, 0.22, 0, 18));
  const star = moving(g, Y, ball(lamp, 0.24, 0, 0, 0, 1), ...Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * Math.PI * 2;
    const far = i % 2 ? 0.36 : 0.46;
    return strut(lamp, 0.05, [Math.cos(angle) * 0.2, Math.sin(angle) * 0.2, 0], [Math.cos(angle) * far, Math.sin(angle) * far, 0], 0.004, 4);
  }));
  const singers = around(5, 0.52).map(({ angle, x, z }, i) => {
    const singer = moving(g, 0.52, ball([SILVER, BLUE, SKIN, STEEL, BRASS][i], 0.125, 0, 0, 0, 1), ball(ink, 0.024, -0.045, 0.03, 0.108, 0), ball(ink, 0.024, 0.045, 0.03, 0.108, 0), turned(tube(ink, 0.034, 0.034, 0.02, 0, -0.045, 0.108, 8), Math.PI / 2));
    singer.position.set(x, 0.52, z);
    singer.rotation.y = angle;
    return singer;
  });
  return {
    detail: g,
    height: 1.5,
    animate: (t) => {
      star.rotation.z = t * 0.3;
      star.scale.setScalar(1 + 0.05 * Math.sin(t * 2.4));
      singers.forEach((singer, i) => {
        const sing = Math.max(0, Math.sin(t * 2.4 + i * 1.26));
        singer.position.y = 0.5 + 0.09 * sing;
        singer.scale.y = 1 + 0.12 * sing;
      });
    },
  };
};

/** Poarta tăcerii: un portativ rotund; cele cinci linii se opresc la marginea golului din mijloc. */
const silenceGate: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.94;
  still(
    g,
    box(NIGHT, 1.2, 0.1, 0.66),
    box(INDIGO, 0.86, 0.1, 0.46, 0, 0.1),
    ring(SILVER, 0.56, 0.055, 0, Y, 0, 30),
    ring(INDIGO, 0.47, 0.045, 0, Y, 0.01, 28),
    ring(lamp, 0.42, 0.013, 0, Y, 0.045, 28),
    ...around(12, 0).map(({ angle }) => box(BRASS, 0.05, 0.05, 0.07, Math.cos(angle) * 0.56, Y + Math.sin(angle) * 0.56 - 0.025, 0.03)),
    ...[-1, 1].flatMap((side) => [strut(STEEL, 0.05, [side * 0.42, 0.14, 0.1], [side * 0.5, 0.66, 0.02], 0.03), tube(BLUE, 0.08, 0.1, 0.12, side * 0.42, 0.1, 0.14, 8)]),
  );
  const sky = horizon(light, 0.41, Y);
  g.add(sky);
  // Notele merg pe marginea porții și dispar când ajung jos, în tăcere.
  const notes = [0, 1, 2, 3].map((i) => moving(g, Y, ...note(i % 2 ? lamp : BRASS, 0, 0, 0.12, 1.1)));
  return {
    detail: g,
    height: 1.58,
    animate: (t) => {
      sky.rotation.z = -t * 0.9;
      notes.forEach((item, i) => {
        const p = (t * 0.16 + i / 4) % 1;
        const angle = -Math.PI / 2 + p * Math.PI * 2;
        item.position.set(Math.cos(angle) * 0.5, Y + Math.sin(angle) * 0.5 - 0.03, 0);
        item.scale.setScalar(Math.max(Math.sin(p * Math.PI), 0.01));
      });
    },
  };
};

export const HALLS: readonly Builder[] = [drumQuarry, bellFoundry, fluteDistillery, bassReactor, organSpire, harpMatrix, choirStar, silenceGate];
