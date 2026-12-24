// Fabricile sectorului 7, Time Ruins: gresie, bronz și turcoaz, mecanisme care măsoară, îngroapă și opresc timpul.
// Fiecare folosește ce a scos fabrica dinainte (poveștile sunt în config.ts).
import { CylinderGeometry, Group, type Material, type Mesh } from 'three';
import { around, ball, box, cone, dome, gem, glass, glow, hoop, horizon, moving, part, ring, solid, still, strut, tube, turned, type Builder } from '../parts';

const SAND = solid('#e2c284');
const STONE = solid('#b8935a');
const DARK = solid('#56401f');
const BRONZE = solid('#c4812f');
const GOLD = solid('#f2c552');
const TEAL = solid('#1fa99b');
const BONE = solid('#f5e6c4');

/** Un disc în picioare, cu fața spre +Z. */
const disc = (m: Material, r: number, thick: number, x: number, y: number, z: number, sides = 20): Mesh => turned(part(new CylinderGeometry(r, r, thick, sides), m, x, y, z), Math.PI / 2);
/** Doisprezece semne pe un cerc în picioare, ca pe un cadran. */
const marks = (m: Material, r: number, y: number, z: number, size = 0.05, count = 12) =>
  Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2;
    return box(m, i % 3 ? size * 0.4 : size * 0.7, i % 3 ? size : size * 1.6, 0.02, Math.sin(angle) * r, y + Math.cos(angle) * r - size / 2, z);
  });

/** Draga de nisip: o roată cu cupe care scoate orele îngropate. */
const sandDredger: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    box(DARK, 1.1, 0.1, 0.8),
    cone(SAND, 0.32, 0.26, -0.42, 0.08, 0.16, 9),
    cone(SAND, 0.2, 0.18, 0.46, 0.08, 0.24, 8),
    ...[-0.2, 0.2].flatMap((z) => [strut(BRONZE, 0.035, [-0.28, 0.1, z], [0.02, 0.62, z]), strut(BRONZE, 0.035, [0.32, 0.1, z], [0.02, 0.62, z])]),
    ball(lamp, 0.06, -0.42, 0.34, 0.16, 0),
  );
  const wheel = moving(
    g,
    0.62,
    ring(BRONZE, 0.34, 0.035, 0, 0, -0.09, 16),
    ring(BRONZE, 0.34, 0.035, 0, 0, 0.09, 16),
    turned(tube(GOLD, 0.07, 0.07, 0.46, 0, -0.23, 0, 8), Math.PI / 2),
    ...Array.from({ length: 8 }, (_, i) => {
      const angle = (i / 8) * Math.PI * 2;
      const [x, y] = [Math.cos(angle), Math.sin(angle)];
      return [strut(STONE, 0.02, [0, 0, 0], [x * 0.33, y * 0.33, 0], 0.02, 4), box(i % 2 ? TEAL : GOLD, 0.13, 0.1, 0.2, x * 0.38, y * 0.38 - 0.05, 0)];
    }).flat(),
  );
  wheel.position.x = 0.02;
  return {
    detail: g,
    height: 1.12,
    animate: (t) => {
      wheel.rotation.z = -t * 0.8;
      lamp.color.set(light).multiplyScalar(0.8 + 0.2 * Math.sin(t * 3));
    },
  };
};

/** Cuptorul solar: un cadran înclinat, a cărui umbră arde. */
const sundialFurnace: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    tube(DARK, 0.56, 0.62, 0.1, 0, 0, 0, 8),
    tube(STONE, 0.42, 0.52, 0.34, 0, 0.1, 0, 8),
    box(DARK, 0.3, 0.24, 0.1, 0, 0.12, 0.42),
    box(lamp, 0.2, 0.15, 0.05, 0, 0.14, 0.465),
    ...around(4, 0.5, Math.PI / 4).map(({ x, z }) => box(SAND, 0.12, 0.4, 0.12, x, 0.08, z)),
  );
  const dial = new Group();
  dial.position.y = 0.6;
  dial.rotation.x = 0.42;
  g.add(dial);
  still(dial, tube(BRONZE, 0.52, 0.48, 0.07, 0, -0.07, 0, 24), hoop(GOLD, 0.5, 0.025, 0, 0.01), tube(BONE, 0.44, 0.44, 0.015, 0, 0, 0, 24), ...around(12, 0.38).map(({ angle, x, z }, i) => turned(box(DARK, 0.02, 0.012, i % 3 ? 0.06 : 0.1, x, 0.012, z), 0, angle)), strut(GOLD, 0.05, [0, 0, 0.02], [0, 0.4, -0.24], 0.012, 4));
  const shadow = moving(dial, 0.026, box(lamp, 0.045, 0.012, 0.34, 0, 0, 0.17));
  return {
    detail: g,
    height: 1.02,
    animate: (t) => {
      shadow.rotation.y = -t * 0.7;
      lamp.color.set(light).multiplyScalar(0.85 + 0.15 * Math.sin(t * 7));
    },
  };
};

/** Uzina cu clepsidre de apă: lumina curge din vas în vas și le umple pe rând. */
const clepsydraWorks: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const bowls = [
    { x: -0.3, z: -0.18, y: 0.92, r: 0.2 },
    { x: 0.08, z: -0.02, y: 0.58, r: 0.23 },
    { x: 0.34, z: 0.24, y: 0.24, r: 0.25 },
  ];
  still(
    g,
    box(DARK, 1.16, 0.09, 1),
    ...bowls.flatMap(({ x, z, y, r }) => [
      tube(STONE, 0.1, 0.14, y - 0.06, x, 0.08, z, 6),
      tube(BRONZE, r, r * 0.55, 0.2, x, y, z, 12),
      hoop(GOLD, r, 0.022, x, y + 0.2, z, 14),
    ]),
    tube(TEAL, 0.07, 0.07, 0.24, -0.42, 0.08, 0.3, 6),
    dome(BONE, 0.09, -0.42, 0.32, 0.3),
  );
  const levels = bowls.map(({ x, z, y, r }) => {
    const level = moving(g, y, tube(lamp, r * 0.92, r * 0.92, 0.012, 0, 0, 0, 14));
    level.position.set(x, y + 0.198, z);
    return level;
  });
  const flows = bowls.slice(0, 2).map(({ x, z, y, r }, i) => {
    const next = bowls[i + 1];
    return moving(g, 0, strut(lamp, 0.022, [x + r * 0.7, y + 0.18, z + r * 0.5], [next.x - next.r * 0.2, next.y + 0.16, next.z], 0.03, 5));
  });
  return {
    detail: g,
    height: 1.22,
    animate: (t) => {
      // Luciul apei crește cât se umple vasul.
      levels.forEach((level, i) => {
        const full = 0.82 + 0.18 * Math.sin(t * 0.9 - i * 1.4);
        level.scale.set(full, 1, full);
      });
      flows.forEach((flow, i) => (flow.visible = Math.sin(t * 0.9 - i * 1.4 - 0.7) > -0.45));
    },
  };
};

/** Reactorul cu pendul: bila aprinsă trece prin fața bobinelor la fiecare bătaie. */
const pendulumReactor: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const TOP = 1.36;
  still(
    g,
    box(DARK, 1.2, 0.1, 0.72),
    box(STONE, 1, 0.08, 0.5, 0, 0.1),
    ...[-0.24, 0.24].flatMap((z) => [strut(BRONZE, 0.045, [-0.48, 0.14, z], [0, TOP, z * 0.5], 0.03), strut(BRONZE, 0.045, [0.48, 0.14, z], [0, TOP, z * 0.5], 0.03)]),
    turned(tube(GOLD, 0.05, 0.05, 0.4, 0, TOP - 0.2, 0, 8), Math.PI / 2),
    ...[-0.4, 0.4].flatMap((x) => [tube(TEAL, 0.1, 0.12, 0.2, x, 0.18, 0, 8), hoop(GOLD, 0.11, 0.02, x, 0.38, 0, 10)]),
  );
  // Tubul se rotește în jurul mijlocului lui, deci axul e pus după mijloc.
  const pendulum = moving(g, TOP, strut(BONE, 0.022, [0, 0, 0], [0, -0.8, 0]), ring(GOLD, 0.17, 0.026, 0, -0.9, 0, 16), ball(lamp, 0.13, 0, -0.9, 0));
  return {
    detail: g,
    height: 1.44,
    animate: (t) => {
      pendulum.rotation.z = 0.42 * Math.sin(t * 2.1);
      lamp.color.set(light).multiplyScalar(0.8 + 0.3 * Math.abs(Math.cos(t * 2.1)));
    },
  };
};

/** Turnul cu ceas: patru cadrane, ale căror ace merg fiecare cu altă viteză. */
const clockTower: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 1.12;
  still(
    g,
    box(DARK, 0.9, 0.1, 0.9),
    box(STONE, 0.7, 0.12, 0.7, 0, 0.1),
    ...[0.22, 0.4, 0.58].map((y, i) => box(i % 2 ? STONE : SAND, 0.5 - i * 0.02, 0.18, 0.5 - i * 0.02, 0, y)),
    box(BRONZE, 0.58, 0.05, 0.58, 0, 0.76),
    box(SAND, 0.52, 0.56, 0.52, 0, 0.81),
    box(BRONZE, 0.6, 0.06, 0.6, 0, 1.37),
    turned(cone(TEAL, 0.4, 0.34, 0, 1.43, 0, 4), 0, Math.PI / 4),
    ball(lamp, 0.055, 0, 1.79, 0, 0),
    box(lamp, 0.12, 0.2, 0.02, 0, 0.3, 0.25),
    ...around(4, 0.33, Math.PI / 4).map(({ x, z }) => tube(BONE, 0.035, 0.045, 0.56, x, 0.81, z, 6)),
  );
  // Cadranele din față și din dreapta au ace; celelalte două nu se văd de la pornire.
  const faces = [0, Math.PI / 2, Math.PI, -Math.PI / 2].map((turn, i) => {
    const face = new Group();
    face.position.y = Y;
    face.rotation.y = turn;
    g.add(face);
    still(face, disc(BONE, 0.2, 0.03, 0, 0, 0.27), ring(GOLD, 0.2, 0.022, 0, 0, 0.285, 18), ...marks(DARK, 0.155, 0, 0.29, 0.03, 4));
    const hand = moving(face, 0, box(i % 2 ? DARK : lamp, 0.026, 0.15, 0.015, 0, -0.01, 0.305), box(DARK, 0.03, 0.09, 0.012, 0, -0.08, 0.3));
    return hand;
  });
  return {
    detail: g,
    height: 1.86,
    animate: (t) => {
      faces.forEach((hand, i) => (hand.rotation.z = (i % 2 ? 1 : -1) * t * (0.7 + i * 0.5)));
      lamp.color.set(light).multiplyScalar(0.8 + 0.2 * Math.sin(t * 2));
    },
  };
};

/** Seiful cu astrolab: inele gradate care se rotesc unul în altul deasupra cufărului. */
const astrolabeVault: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.98;
  still(
    g,
    box(DARK, 0.92, 0.1, 0.72),
    box(STONE, 0.76, 0.32, 0.56, 0, 0.1),
    box(BRONZE, 0.8, 0.05, 0.6, 0, 0.4),
    ...[-0.32, 0.32].map((x) => box(GOLD, 0.07, 0.34, 0.6, x, 0.09)),
    disc(GOLD, 0.11, 0.05, 0, 0.26, 0.29, 14),
    disc(lamp, 0.06, 0.06, 0, 0.26, 0.295, 10),
    tube(BRONZE, 0.05, 0.12, 0.16, 0, 0.45, 0, 8),
  );
  const rings = [0.43, 0.33, 0.23].map((r, i) => moving(g, Y, ring([BRONZE, GOLD, TEAL][i], r, 0.028, 0, 0, 0, 26), ...marks(BONE, r, 0, 0, 0.045, 8)));
  const star = moving(g, Y, ball(lamp, 0.1), gem(lamp, 0.06, 0.32, 0, -0.16));
  return {
    detail: g,
    height: 1.42,
    animate: (t) => {
      rings[0].rotation.set(0.35, t * 0.5, 0);
      rings[1].rotation.set(t * 0.7, 0.5, 0);
      rings[2].rotation.set(0.8, -t * 0.9, t * 0.3);
      star.rotation.y = t;
      star.scale.setScalar(1 + 0.12 * Math.sin(t * 2.6));
    },
  };
};

/** Clipa înghețată: o explozie oprită la jumătate, ale cărei cioburi tremură pe loc. */
const frozenMoment: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.96;
  still(g, tube(DARK, 0.5, 0.58, 0.1, 0, 0, 0, 8), tube(STONE, 0.34, 0.44, 0.16, 0, 0.1, 0, 8), hoop(GOLD, 0.35, 0.026, 0, 0.26, 0, 8), ...around(4, 0.44).map(({ x, z }) => gem(TEAL, 0.06, 0.24, x, 0.08, z)), tube(lamp, 0.2, 0.26, 0.02, 0, 0.26, 0, 10));
  // Direcții răspândite egal pe sferă.
  const shards = Array.from({ length: 22 }, (_, i) => {
    const y = 1 - ((i + 0.5) / 22) * 2;
    const r = Math.sqrt(1 - y * y);
    const angle = i * 2.4;
    return { x: Math.cos(angle) * r, y, z: Math.sin(angle) * r, far: 0.32 + ((i * 37) % 17) / 110 };
  });
  const layer = (rest: number) =>
    moving(
      g,
      Y,
      ...shards
        .filter((_, i) => i % 2 === rest)
        .flatMap(({ x, y, z, far }, i) => [
          strut([STONE, BONE, BRONZE][i % 3], 0.065, [x * far, y * far, z * far], [x * (far + 0.14), y * (far + 0.14), z * (far + 0.14)], 0.02, 4),
          strut(lamp, 0.006, [x * 0.12, y * 0.12, z * 0.12], [x * far, y * far, z * far], 0.012, 3),
        ]),
    );
  const [inner, outer] = [layer(0), layer(1)];
  const core = moving(g, Y, ball(lamp, 0.16, 0, 0, 0, 1));
  const shell = glass('#c8fff4', 0.16);
  const bubble = moving(g, Y, ball(shell, 0.6, 0, 0, 0, 2));
  return {
    detail: g,
    height: 1.56,
    animate: (t) => {
      // Timpul merge înainte o clipă, apoi se dă înapoi.
      const slip = Math.sin(t * 0.8) ** 3;
      inner.scale.setScalar(0.9 + 0.08 * slip);
      outer.scale.setScalar(0.88 - 0.07 * slip);
      inner.rotation.y = 0.18 * slip;
      outer.rotation.y = -0.14 * slip;
      core.scale.setScalar(1 + 0.05 * Math.sin(t * 24));
      bubble.scale.setScalar(0.98 + 0.02 * Math.sin(t * 1.6));
    },
  };
};

/** Poarta zilei de ieri: un cadran uriaș între coloane rupte, ale cărui ace merg înapoi. */
const yesterdayGate: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.92;
  still(
    g,
    box(DARK, 1.3, 0.09, 0.72),
    box(STONE, 1, 0.09, 0.5, 0, 0.09),
    ring(SAND, 0.52, 0.085, 0, Y, 0, 14),
    ring(GOLD, 0.44, 0.018, 0, Y, 0.06, 26),
    ...marks(BONE, 0.525, Y, 0.09, 0.06),
    // Coloana din stânga e întreagă; cea din dreapta s-a rupt.
    box(SAND, 0.2, 0.08, 0.2, -0.56, 0.09, 0.14),
    tube(BONE, 0.065, 0.08, 1.1, -0.56, 0.17, 0.14, 8),
    box(TEAL, 0.2, 0.08, 0.2, -0.56, 1.27, 0.14),
    box(SAND, 0.2, 0.08, 0.2, 0.56, 0.09, 0.14),
    tube(BONE, 0.07, 0.08, 0.46, 0.56, 0.17, 0.14, 8),
    turned(tube(BONE, 0.065, 0.065, 0.3, 0.4, 0.12, 0.3, 8), 0, 0.5, Math.PI / 2),
  );
  const sky = horizon(light, 0.42, Y);
  g.add(sky);
  const minute = moving(g, Y, box(lamp, 0.03, 0.34, 0.02, 0, 0, 0.05), ball(GOLD, 0.05, 0, 0, 0.05, 0));
  const hour = moving(g, Y, box(GOLD, 0.04, 0.22, 0.02, 0, 0, 0.035));
  return {
    detail: g,
    height: 1.54,
    animate: (t) => {
      sky.rotation.z = t * 1.3;
      minute.rotation.z = t * 1.8;
      hour.rotation.z = t * 0.15 + 1;
    },
  };
};

export const RUINS: readonly Builder[] = [sandDredger, sundialFurnace, clepsydraWorks, pendulumReactor, clockTower, astrolabeVault, frozenMoment, yesterdayGate];
