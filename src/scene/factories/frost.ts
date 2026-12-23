// Fabricile sectorului 2, Frost Belt: carcase albe, oțel albăstrui și multă gheață.
import { Group } from 'three';
import { around, ball, box, cone, dome, gem, glow, hoop, horizon, moving, ring, solid, still, strut, tube, turned, type Builder } from '../parts';

const SNOW = solid('#eaf4fb');
const HULL = solid('#b7cfdf');
const STEEL = solid('#7d9db4');
const DARK = solid('#2b4761');
const ICE = solid('#9fe6ff', '#2f9fd0', 0.4);

/** Un ciob de gheață, cu baza în (x, y, z), aplecat în afară. */
const shard = (x: number, y: number, z: number, h: number, lean = 0.25) => strut(ICE, h * 0.22, [x, y, z], [x * (1 + lean), y + h, z * (1 + lean)], 0.015);

/** Foreza: un burghiu pe patru picioare, peste o gaură în gheață. */
const iceDrill: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    tube(DARK, 0.48, 0.52, 0.08),
    tube(ICE, 0.24, 0.24, 0.02, 0, 0.08),
    ...around(4, 0.42, Math.PI / 4).map(({ x, z }) => strut(STEEL, 0.032, [x, 0.06, z], [x * 0.42, 0.82, z * 0.42])),
    box(SNOW, 0.44, 0.08, 0.44, 0, 0.78),
    box(HULL, 0.28, 0.22, 0.28, 0, 0.86),
    ball(lamp, 0.06, 0, 1.13),
    hoop(lamp, 0.24, 0.016, 0, 0.1),
    shard(0.4, 0.06, 0.24, 0.28),
    shard(-0.42, 0.06, 0.2, 0.2),
    shard(-0.26, 0.06, 0.4, 0.14),
  );
  const drill = moving(
    g,
    0,
    tube(STEEL, 0.045, 0.045, 0.4, 0, 0.42),
    turned(cone(HULL, 0.17, 0.36, 0, 0.14, 0, 5), Math.PI),
    hoop(lamp, 0.13, 0.014, 0, 0.42, 0, 5),
    hoop(lamp, 0.09, 0.014, 0, 0.31, 0, 5),
  );
  return {
    detail: g,
    height: 1.2,
    animate: (t) => {
      drill.rotation.y = t * 5;
      drill.position.y = 0.04 * Math.sin(t * 2.2);
    },
  };
};

/** Topitoria: un bloc de gheață atârnat deasupra unei cuve încinse. */
const thermalMelter: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    box(DARK, 0.92, 0.12, 0.74),
    tube(HULL, 0.32, 0.28, 0.34, 0, 0.12),
    ...[0.2, 0.3, 0.4].map((y) => hoop(lamp, 0.33, 0.018, 0, y)),
    tube(lamp, 0.27, 0.27, 0.02, 0, 0.45),
    box(STEEL, 0.07, 0.86, 0.07, -0.41, 0.12),
    box(STEEL, 0.07, 0.86, 0.07, 0.41, 0.12),
    box(SNOW, 0.96, 0.09, 0.18, 0, 0.96),
    strut(STEEL, 0.015, [0, 0.98, 0], [0, 0.82, 0]),
  );
  const block = moving(g, 0.68, box(ICE, 0.3, 0.3, 0.3, 0, -0.15));
  return {
    detail: g,
    height: 1.05,
    animate: (t) => {
      // Blocul se topește încet, apoi vine altul.
      const melt = (t * 0.12) % 1;
      block.scale.setScalar(1 - 0.45 * melt);
      block.rotation.y = 0.6 + t * 0.4;
    },
  };
};

/** Distileria: trei rezervoare albe, de înălțimi diferite, legate cu țevi. */
const cryoDistillery: Builder = (light) => {
  const g = new Group();
  const tanks = [
    { x: -0.27, z: 0.12, h: 0.46 },
    { x: 0.28, z: 0.14, h: 0.3 },
    { x: 0.02, z: -0.2, h: 0.82 },
  ];
  still(
    g,
    tube(DARK, 0.5, 0.53, 0.08),
    ...tanks.flatMap(({ x, z, h }) => [tube(SNOW, 0.17, 0.17, h, x, 0.08, z), dome(HULL, 0.17, x, 0.08 + h, z), dome(ICE, 0.09, x * 1.5, 0.07, z + 0.22)]),
    strut(STEEL, 0.03, [-0.27, 0.68, 0.12], [0.02, 0.8, -0.1]),
    strut(STEEL, 0.03, [0.28, 0.5, 0.14], [0.06, 0.72, -0.1]),
    tube(STEEL, 0.03, 0.03, 0.14, 0.02, 1.05, -0.2),
  );
  const lamp = glow(light);
  const bands = tanks.map(({ x, z, h }) => {
    const band = hoop(lamp, 0.178, 0.022, x, 0.1 + h / 2, z);
    g.add(band);
    return { band, y: 0.1 + h / 2, reach: h * 0.32 };
  });
  return {
    detail: g,
    height: 1.2,
    animate: (t) => bands.forEach(({ band, y, reach }, i) => (band.position.y = y + reach * Math.sin(t * 1.6 + i * 2))),
  };
};

/** Reactorul: o flacără rece într-o coroană de gheață. */
const frostfireReactor: Builder = (light) => {
  const g = new Group();
  still(
    g,
    tube(DARK, 0.5, 0.54, 0.1, 0, 0, 0, 6),
    tube(HULL, 0.27, 0.17, 0.2, 0, 0.1),
    ...around(6, 0.36, Math.PI / 6).map(({ x, z }, i) => shard(x, 0.08, z, i % 2 ? 0.42 : 0.6, 0.32)),
  );
  const lamp = glow(light, 0.85);
  const flame = moving(g, 0.26, cone(lamp, 0.19, 0.58, 0, 0, 0, 7));
  const heart = moving(g, 0.26, cone(glow('#ffffff'), 0.09, 0.3, 0, 0.02, 0, 6));
  const rim = hoop(glow(light), 0.27, 0.024, 0, 0.3);
  g.add(rim);
  return {
    detail: g,
    height: 0.92,
    animate: (t) => {
      flame.scale.set(1 + 0.08 * Math.sin(t * 7), 0.9 + 0.16 * Math.sin(t * 5) * Math.sin(t * 2.3), 1);
      flame.rotation.y = t * 1.5;
      heart.scale.y = 0.85 + 0.25 * Math.sin(t * 6.1);
    },
  };
};

/** Turnul aurorelor: un ac de gheață cu panglici de lumină în jur. */
const auroraSpire: Builder = (light) => {
  const g = new Group();
  still(
    g,
    tube(DARK, 0.38, 0.46, 0.14, 0, 0, 0, 6),
    tube(ICE, 0.045, 0.24, 1.62, 0, 0.14, 0, 6),
    tube(SNOW, 0.25, 0.28, 0.1, 0, 0.3, 0, 6),
    tube(SNOW, 0.18, 0.2, 0.07, 0, 0.86, 0, 6),
    ...around(3, 0.34, 0.5).map(({ x, z }) => shard(x, 0.08, z, 0.4, 0.2)),
    gem(glow(light), 0.09, 0.28, 0, 1.7),
  );
  const ribbons = [0.62, 1.08, 1.46].map((y, i) => {
    const ribbon = moving(g, y, turned(ring(glow(i === 1 ? '#7dffd0' : light, 0.9), 0.43 - i * 0.08, 0.032, 0, 0, 0, 20, Math.PI * 1.35), Math.PI / 2 + 0.22));
    ribbon.rotation.y = i * 2;
    return ribbon;
  });
  return {
    detail: g,
    height: 2,
    animate: (t) =>
      ribbons.forEach((ribbon, i) => {
        ribbon.rotation.y = i * 2 + t * (i % 2 ? -0.7 : 0.55);
        ribbon.position.y = [0.62, 1.08, 1.46][i] + 0.05 * Math.sin(t * 1.3 + i);
      }),
  };
};

/** Rețeaua: un cristal verde din care cresc, în toate direcțiile, ace de gheață. */
const crystalLattice: Builder = (light) => {
  const g = new Group();
  still(g, tube(DARK, 0.32, 0.42, 0.16, 0, 0, 0, 6), tube(SNOW, 0.13, 0.22, 0.16, 0, 0.16, 0, 6));
  const spikes = [
    [0, 1, 0],
    [0, -1, 0],
    ...around(5, 1).map(({ x, z }) => [x * 0.9, 0.42, z * 0.9] as const),
    ...around(5, 1, Math.PI / 5).map(({ x, z }) => [x * 0.9, -0.42, z * 0.9] as const),
  ] as [number, number, number][];
  const cluster = moving(
    g,
    0.84,
    ...spikes.map(([x, y, z]) => strut(ICE, 0.075, [x * 0.16, y * 0.16, z * 0.16], [x * 0.48, y * 0.48, z * 0.48], 0.012)),
  );
  const heart = ball(glow(light), 0.19, 0, 0.84, 0, 0);
  g.add(heart);
  return {
    detail: g,
    height: 1.4,
    animate: (t) => {
      cluster.rotation.y = t * 0.35;
      heart.scale.setScalar(1 + 0.14 * Math.sin(t * 2.6));
      heart.rotation.y = -t;
    },
  };
};

/** Steaua iernii: un soare rece în mijlocul unui fulg de zăpadă. */
const winterStar: Builder = (light) => {
  const g = new Group();
  still(g, tube(DARK, 0.3, 0.44, 0.16, 0, 0, 0, 8), tube(SNOW, 0.2, 0.28, 0.1, 0, 0.16, 0, 8), ...around(5, 0.2, 0.3).map(({ x, z }) => shard(x, 0.2, z, 0.44, 0.9)));
  const arms = Array.from({ length: 6 }, (_, i) => {
    const angle = (i / 6) * Math.PI * 2;
    const at = (r: number, side = 0): [number, number, number] => [Math.cos(angle) * r - Math.sin(angle) * side, Math.sin(angle) * r + Math.cos(angle) * side, 0];
    return [strut(SNOW, 0.026, at(0.2), at(0.52)), strut(ICE, 0.02, at(0.34), at(0.45, 0.11)), strut(ICE, 0.02, at(0.34), at(0.45, -0.11))];
  }).flat();
  const flake = moving(g, 1.06, ...arms);
  const star = ball(glow(light), 0.19, 0, 1.06);
  g.add(star);
  return {
    detail: g,
    height: 1.6,
    animate: (t) => {
      flake.rotation.z = t * 0.3;
      star.scale.setScalar(1 + 0.09 * Math.sin(t * 2.2));
    },
  };
};

/** Poarta ghețarului: un arc din blocuri de gheață, cu țurțuri în creștet. */
const glacierGate: Builder = (light) => {
  const g = new Group();
  const blocks = Array.from({ length: 9 }, (_, i) => {
    const angle = (i / 8) * Math.PI;
    return turned(box(i % 2 ? SNOW : ICE, 0.2, 0.17, 0.22, Math.cos(angle) * 0.47, 0.8 + Math.sin(angle) * 0.47, 0), 0, 0, angle);
  });
  still(
    g,
    box(DARK, 1, 0.1, 0.46),
    box(SNOW, 0.19, 0.36, 0.22, -0.47, 0.1),
    box(SNOW, 0.19, 0.36, 0.22, 0.47, 0.1),
    box(ICE, 0.17, 0.4, 0.2, -0.47, 0.46),
    box(ICE, 0.17, 0.4, 0.2, 0.47, 0.46),
    ...blocks,
    strut(ICE, 0.07, [0, 1.36, 0], [0, 1.66, 0], 0.01),
    strut(ICE, 0.055, [0.2, 1.3, 0], [0.3, 1.54, 0], 0.01),
    strut(ICE, 0.055, [-0.2, 1.3, 0], [-0.3, 1.54, 0], 0.01),
  );
  const sky = horizon(light, 0.4, 0.86);
  g.add(sky);
  return { detail: g, height: 1.66, animate: (t) => (sky.rotation.z = -t * 1.1) };
};

export const FROST: readonly Builder[] = [iceDrill, thermalMelter, cryoDistillery, frostfireReactor, auroraSpire, crystalLattice, winterStar, glacierGate];
