// Fabricile sectorului 13, Coral Deep: corali, scoici și viețuitoare care luminează în adânc.
// Fiecare folosește ce a lăsat fabrica dinainte (poveștile sunt în config.ts).
import { Group } from 'three';
import { around, ball, cone, dome, glass, glow, hoop, horizon, leaf, moving, ring, solid, squash, still, strut, tube, turned, type Builder } from '../parts';

const CORAL = solid('#ff6f61');
const ROSE = solid('#ff9fa8');
const SAND = solid('#f2dcae');
const SEA = solid('#1f8fb8');
const DEEP = solid('#1b3f72');
const PEARL = solid('#f6f2ff', '#bcd4ff', 0.25);
const KELP = solid('#2f9e7c');
const SHELL = solid('#ffd9c2');
const VIOLET = solid('#9a7bea');
const INK = solid('#14233f');
const BUBBLE = glass('#cdf3ff', 0.4);

/** Soclul: o stâncă de recif cu nisip pe ea. */
const reef = (r = 0.5) => [tube(DEEP, r, r + 0.08, 0.09, 0, 0, 0, 9), tube(SAND, r - 0.08, r - 0.01, 0.06, 0, 0.08, 0, 11)];
/** O ramură de coral cu două vârfuri. */
const branch = (m: typeof CORAL, x: number, z: number, h: number, lean = 1.25) => [
  strut(m, 0.06, [x, 0.08, z], [x * lean, h * 0.6, z * lean], 0.045),
  strut(m, 0.045, [x * lean, h * 0.58, z * lean], [x * lean * 1.45, h, z * lean * 1.2], 0.028),
  strut(m, 0.04, [x * lean, h * 0.58, z * lean], [x * lean * 0.8, h * 0.94, z * lean * 1.4], 0.025),
  ball(m, 0.036, x * lean * 1.45, h, z * lean * 1.2, 0),
  ball(m, 0.034, x * lean * 0.8, h * 0.94, z * lean * 1.4, 0),
];
/** Bule care urcă și dispar: grupul lor și mișcarea. */
function bubbles(g: Group, spots: readonly (readonly [number, number, number])[], rise: number) {
  const list = spots.map(([x, y, z]) => {
    const one = moving(g, y, ball(BUBBLE, 0.05, 0, 0, 0, 1));
    one.position.set(x, y, z);
    return { one, y };
  });
  return (t: number) =>
    list.forEach(({ one, y }, i) => {
      const p = (t * 0.45 + i / list.length) % 1;
      one.position.y = y + p * rise;
      one.scale.setScalar(0.4 + p);
    });
}

/** Cariera-scoică: o scoică uriașă se închide peste nisipul strălucitor. */
const clamQuarry: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const shell = (up: number) => [
    squash(turned(dome(up > 0 ? SHELL : ROSE, 0.5, 0, 0, 0.36), up > 0 ? 0 : Math.PI), 0.5),
    ...Array.from({ length: 7 }, (_, i) => {
      const angle = -1.05 + i * 0.35;
      return strut(CORAL, 0.03, [0, 0.02 * up, -0.08], [Math.sin(angle) * 0.5, up * 0.05, 0.36 + Math.cos(angle) * 0.48], 0.05, 5);
    }),
  ];
  still(g, ...reef(0.56), ...branch(CORAL, -0.4, -0.3, 0.6), ...branch(VIOLET, 0.42, -0.28, 0.5));
  const base = moving(g, 0.34, ...shell(-1), squash(ball(SAND, 0.3, 0, 0, 0.34, 1), 0.4));
  const lid = moving(g, 0.36, ...shell(1));
  base.position.z = lid.position.z = -0.3;
  const pearl = moving(g, 0.5, ball(lamp, 0.13, 0, 0, 0, 2));
  pearl.position.z = 0.06;
  return {
    detail: g,
    height: 0.98,
    animate: (t) => {
      lid.rotation.x = -0.42 - 0.3 * Math.sin(t * 1.2);
      pearl.position.y = 0.5 + 0.03 * Math.sin(t * 1.2);
      pearl.rotation.y = t;
    },
  };
};

/** Cuptorul de coral: un butoi din ramuri, cu jarul în mijloc. */
const coralKiln: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    ...reef(0.52),
    tube(CORAL, 0.34, 0.26, 0.34, 0, 0.1, 0, 10),
    hoop(ROSE, 0.34, 0.045, 0, 0.45, 0, 14),
    tube(lamp, 0.3, 0.3, 0.02, 0, 0.44, 0, 12),
    ...around(6, 0.34, 0.3).flatMap(({ x, z }, i) => branch(i % 2 ? CORAL : ROSE, x, z, 0.72 + (i % 3) * 0.14, 1.12)),
    ...around(6, 0.31).map(({ x, z }) => ball(lamp, 0.035, x, 0.26, z, 0)),
  );
  const flame = moving(g, 0.46, cone(lamp, 0.15, 0.4, 0, 0, 0, 7), cone(lamp, 0.08, 0.26, 0.13, 0, 0.05, 6), cone(lamp, 0.08, 0.24, -0.12, 0, -0.05, 6));
  const rise = bubbles(g, [[0.1, 0.8, 0.1], [-0.1, 0.8, 0], [0, 0.8, -0.1]], 0.28);
  return {
    detail: g,
    height: 1.12,
    animate: (t) => {
      flame.scale.set(1, 0.85 + 0.2 * Math.sin(t * 7), 1);
      flame.rotation.y = t * 1.4;
      rise(t);
    },
  };
};

/** Pompa mareelor: trei bureți-țeavă care respiră pe rând. */
const tidePump: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...reef(0.54), tube(SEA, 0.44, 0.48, 0.12, 0, 0.12, 0, 12), hoop(SAND, 0.44, 0.03, 0, 0.25), tube(lamp, 0.4, 0.4, 0.02, 0, 0.24, 0, 14));
  const pipes = [
    { x: -0.22, z: 0.08, h: 0.62, m: VIOLET },
    { x: 0.22, z: 0.1, h: 0.78, m: CORAL },
    { x: 0, z: -0.2, h: 0.96, m: ROSE },
  ].map(({ x, z, h, m }) => {
    const pipe = moving(g, 0.22, tube(m, 0.16, 0.11, h, 0, 0, 0, 9), hoop(SAND, 0.155, 0.03, 0, h, 0, 11), tube(lamp, 0.13, 0.13, 0.02, 0, h - 0.02, 0, 9), hoop(m, 0.15, 0.022, 0, h * 0.35, 0, 10), hoop(m, 0.16, 0.022, 0, h * 0.68, 0, 10));
    pipe.position.set(x, 0.22, z);
    return pipe;
  });
  const rise = bubbles(g, [[-0.22, 0.9, 0.08], [0.22, 1.02, 0.1], [0, 1.2, -0.2]], 0.14);
  return {
    detail: g,
    height: 1.28,
    animate: (t) => {
      pipes.forEach((pipe, i) => {
        const breath = Math.sin(t * 1.5 + i * 2.1);
        pipe.scale.set(1 - 0.08 * breath, 1 + 0.08 * breath, 1 - 0.08 * breath);
      });
      rise(t);
    },
  };
};

/** Reactorul cu țipari: doi țipari electrici se fugăresc în jurul unui bulb de lumină. */
const eelReactor: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...reef(0.54), tube(DEEP, 0.24, 0.32, 0.16, 0, 0.12, 0, 9), ...branch(CORAL, 0.38, -0.3, 0.46), ...branch(ROSE, -0.4, -0.26, 0.4));
  const bulb = moving(g, 0.62, ball(lamp, 0.15, 0, 0, 0, 1));
  still(g, ball(glass('#c9f0ff', 0.28), 0.34, 0, 0.62, 0, 2));
  const eels = [0, 1].map((k) => {
    const points = Array.from({ length: 9 }, (_, i): [number, number, number] => {
      const a = i * 0.33;
      return [Math.sin(a) * 0.5, 0.1 * Math.sin(i * 0.9), Math.cos(a) * 0.5];
    });
    const [hx, hy, hz] = points[8];
    return moving(
      g,
      0.62,
      ...points.slice(1).map((to, i) => strut(k ? VIOLET : SEA, 0.026 + i * 0.006, points[i], to, 0.03 + i * 0.006, 7)),
      ball(k ? VIOLET : SEA, 0.09, hx, hy, hz, 1),
      ball(lamp, 0.024, hx * 1.13, hy + 0.05, hz - 0.03, 0),
      ball(lamp, 0.024, hx * 0.84, hy + 0.05, hz - 0.03, 0),
      ...points.slice(2, 8).map(([x, y, z]) => ball(lamp, 0.018, x * 1.08, y + 0.02, z * 1.08, 0)),
    );
  });
  return {
    detail: g,
    height: 1.12,
    animate: (t) => {
      eels.forEach((eel, i) => {
        eel.rotation.y = t * 1.7 + i * Math.PI;
        eel.rotation.x = i ? 0.35 : -0.35;
        eel.position.y = 0.62 + 0.06 * Math.sin(t * 2 + i * 3);
      });
      bulb.scale.setScalar(0.9 + 0.2 * Math.max(0, Math.sin(t * 9)) * Math.max(0, Math.sin(t * 1.3)));
    },
  };
};

/** Turnul de alge: panglici înalte care se leagănă, cu o lanternă în vârf. */
const kelpTower: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...reef(0.48), ball(DEEP, 0.2, 0.16, 0.12, 0.2, 0), ball(DEEP, 0.16, -0.22, 0.1, 0.12, 0));
  // Fiecare etaj se leagănă față de cel de sub el.
  const floors: Group[] = [];
  let parent = g;
  for (let i = 0; i < 4; i++) {
    const r = 0.13 - i * 0.02;
    const floor = moving(
      parent,
      i === 0 ? 0.12 : 0.4,
      tube(KELP, r * 0.8, r, 0.42, 0, 0, 0, 7),
      ...around(4, 1, i * 0.7).map(({ x, z }) => leaf(i % 2 ? KELP : SEA, [x * r * 0.6, 0.16, z * r * 0.6], [x * (0.5 - i * 0.06), 0.42, z * (0.5 - i * 0.06)], 0.15, 0.02)),
      ...around(2, 0.17, i).map(({ x, z }) => ball(lamp, 0.045, x, 0.3, z, 1)),
    );
    floors.push(floor);
    parent = floor;
  }
  still(floors[3], squash(ball(lamp, 0.13, 0, 0.5, 0, 1), 1.2), ...around(5, 1).map(({ x, z }) => leaf(KELP, [x * 0.07, 0.38, z * 0.07], [x * 0.17, 0.66, z * 0.17], 0.1)));
  return {
    detail: g,
    height: 1.98,
    animate: (t) =>
      floors.forEach((floor, i) => {
        if (i === 0) return;
        floor.rotation.z = 0.075 * Math.sin(t * 0.9 - i * 0.7);
        floor.rotation.x = 0.05 * Math.sin(t * 0.7 - i * 0.6);
      }),
  };
};

/** Seiful nautil: o cochilie în spirală, cu o lumină în fiecare cameră. */
const nautilusVault: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, ...reef(0.5), tube(CORAL, 0.12, 0.2, 0.22, 0, 0.12, 0, 8), ...branch(ROSE, -0.4, -0.24, 0.44));
  const at = (k: number): [number, number, number, number] => {
    const angle = -0.5 + k * 0.52;
    const r = 0.055 * Math.exp(k * 0.128);
    return [Math.cos(angle) * r * 1.02, Math.sin(angle) * r * 1.02, 0, r * 0.55];
  };
  const COUNT = 17;
  const spiral = moving(
    g,
    0.86,
    ...Array.from({ length: COUNT }, (_, k) => {
      const [x, y, z, r] = at(k);
      const [x2, y2, z2, r2] = at(k + 1);
      return strut(k % 3 === 1 ? CORAL : SHELL, r, [x, y, z], [x2, y2, z2], r2, 9);
    }),
    ...Array.from({ length: 8 }, (_, i) => {
      const [x, y, , r] = at(COUNT - 1 - i * 1.3);
      return ball(lamp, r * 0.24, x, y, r * 0.96, 0);
    }),
  );
  const [mx, my, , mr] = at(COUNT);
  still(spiral, ball(INK, mr * 0.86, mx, my, 0, 1), ball(lamp, mr * 0.3, mx, my + mr * 0.2, mr * 0.75, 0), ...around(5, 1).map(({ x, z }) => strut(ROSE, 0.03, [mx + x * 0.08, my, z * 0.08], [mx + 0.2 + x * 0.16, my + 0.16, z * 0.18], 0.01, 5)));
  return {
    detail: g,
    height: 1.5,
    animate: (t) => {
      spiral.position.y = 0.86 + 0.04 * Math.sin(t * 1.1);
      spiral.rotation.z = 0.1 * Math.sin(t * 0.8);
      lamp.color.set(light).multiplyScalar(0.82 + 0.18 * Math.sin(t * 2.6));
    },
  };
};

/** Luna de perlă: o meduză uriașă ține o perlă, iar mareele o urmează. */
const pearlMoon: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const body = glass('#ffc9e6', 0.5);
  still(g, ...reef(0.54), ...branch(CORAL, 0.36, -0.26, 0.42), ...branch(VIOLET, -0.38, -0.22, 0.46), ...branch(ROSE, 0.02, 0.4, 0.3));
  const jelly = moving(g, 0.94, hoop(ROSE, 0.42, 0.035, 0, 0.02, 0, 18), ball(lamp, 0.2, 0, 0.14, 0, 2), ...around(8, 0.41).map(({ x, z }) => ball(lamp, 0.03, x, 0, z, 0)));
  const bell = moving(jelly, 0, dome(body, 0.45, 0, 0.02));
  const arms = around(7, 0.3).map(({ x, z }, i) => {
    const arm = moving(jelly, 0, strut(i % 2 ? ROSE : PEARL, 0.026, [0, 0, 0], [x * 0.24, -0.26, z * 0.24], 0.022, 5), strut(i % 2 ? ROSE : PEARL, 0.022, [x * 0.24, -0.25, z * 0.24], [x * 0.05, -0.56, z * 0.05], 0.006, 5));
    arm.position.set(x, 0, z);
    return arm;
  });
  return {
    detail: g,
    height: 1.52,
    animate: (t) => {
      const pulse = Math.sin(t * 1.8);
      jelly.position.y = 0.94 + 0.07 * Math.sin(t * 1.8 - 0.8);
      bell.scale.set(1 + 0.07 * pulse, 1 - 0.1 * pulse, 1 + 0.07 * pulse);
      arms.forEach((arm, i) => {
        arm.rotation.x = 0.16 * Math.sin(t * 1.8 - 1 + i);
        arm.rotation.z = 0.16 * Math.cos(t * 1.5 + i * 1.7);
      });
    },
  };
};

/** Poarta-vârtej: un arc de coral deasupra unui vârtej care nu udă pe nimeni. */
const whirlpoolGate: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.86;
  still(
    g,
    ...reef(0.58),
    ring(CORAL, 0.6, 0.085, 0, Y, 0, 22),
    ring(SAND, 0.6, 0.035, 0, Y, 0.075, 22),
    ...Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      const [x, y] = [Math.cos(a), Math.sin(a)];
      return i % 3 === 0 ? ball(PEARL, 0.075, x * 0.68, Y + y * 0.68, 0.04, 1) : strut(i % 2 ? ROSE : VIOLET, 0.05, [x * 0.64, Y + y * 0.64, 0], [x * 0.75, Y + y * 0.75, 0.16], 0.02, 6);
    }),
    ...branch(CORAL, -0.4, 0.22, 0.42),
    ...branch(ROSE, 0.4, 0.22, 0.36),
  );
  const pool = horizon(light, 0.55, Y);
  g.add(pool);
  const foam = moving(g, Y, ...[0.5, 0.36, 0.22].flatMap((r, k) => around(5 - k, r, k).map(({ x, z }) => ball(k === 1 ? lamp : PEARL, 0.032 - k * 0.005, x, z, 0.05 + k * 0.02, 0))));
  return {
    detail: g,
    height: 1.62,
    animate: (t) => {
      pool.rotation.z = -t * 2.4;
      foam.rotation.z = -t * 1.6;
    },
  };
};

export const CORAL_DEEP: readonly Builder[] = [clamQuarry, coralKiln, tidePump, eelReactor, kelpTower, nautilusVault, pearlMoon, whirlpoolGate];
