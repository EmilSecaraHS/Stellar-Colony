// Fabricile sectorului 3, Iron Moon: tablă groasă, rugină, alamă și mașini grele.
import { Group } from 'three';
import { around, ball, box, gem, glow, hoop, horizon, moving, ring, solid, still, strut, tube, turned, type Builder } from '../parts';

const PLATE = solid('#7c828f');
const DARK = solid('#2c2e37');
const RUST = solid('#a8562e');
const BRASS = solid('#c4934a');
const STEEL = solid('#b1b7c3');
const HAZARD = solid('#dba728');

/** Un cilindru culcat: pe axa X sau pe axa Z. */
const roller = (m: typeof PLATE, r: number, length: number, axis: 'x' | 'z', x = 0, y = 0, z = 0, sides = 12) =>
  turned(tube(m, r, r, length, x, y - length / 2, z, sides), axis === 'z' ? Math.PI / 2 : 0, 0, axis === 'x' ? Math.PI / 2 : 0);

/** Concasorul: o pâlnie ruginită cu doi tamburi care se rotesc unul spre altul. */
const scrapCrusher: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    box(DARK, 0.92, 0.1, 0.76),
    box(PLATE, 0.72, 0.36, 0.52, 0, 0.1),
    box(HAZARD, 0.75, 0.05, 0.55, 0, 0.42),
    turned(tube(RUST, 0.54, 0.34, 0.22, 0, 0.47, 0, 4), 0, Math.PI / 4),
    box(lamp, 0.36, 0.15, 0.06, 0, 0.16, 0.25),
    box(DARK, 0.44, 0.05, 0.12, 0, 0.32, 0.28),
    turned(box(RUST, 0.2, 0.05, 0.16, 0.36, 0.12, 0.36), 0.2, 0.5, 0.3),
    turned(box(PLATE, 0.16, 0.05, 0.12, -0.38, 0.12, 0.34), -0.2, 0.9, 0.2),
  );
  const rollers = [-0.12, 0.12].map((z) => {
    const drum = moving(g, 0.72, roller(STEEL, 0.11, 0.52, 'x', 0, 0, 0, 6), ...[-0.18, 0, 0.18].map((x) => roller(DARK, 0.135, 0.05, 'x', x, 0, 0, 5)));
    drum.position.z = z;
    return drum;
  });
  return {
    detail: g,
    height: 0.95,
    animate: (t) => {
      rollers[0].rotation.x = t * 1.8;
      rollers[1].rotation.x = -t * 1.8;
    },
  };
};

/** Cuptorul cu arc: o oală de oțel topit, trei electrozi și fulgere între ele. */
const arcFurnace: Builder = (light) => {
  const g = new Group();
  const rods = around(3, 0.13);
  still(
    g,
    box(DARK, 0.9, 0.1, 0.78),
    tube(PLATE, 0.37, 0.28, 0.42, 0.06, 0.1, 0, 10),
    hoop(RUST, 0.36, 0.045, 0.06, 0.52),
    tube(glow(light), 0.32, 0.32, 0.02, 0.06, 0.5),
    box(RUST, 0.14, 1.08, 0.16, -0.4, 0.1),
    box(PLATE, 0.62, 0.09, 0.2, -0.12, 1.06),
    ...rods.map(({ x, z }) => tube(STEEL, 0.045, 0.045, 0.44, 0.06 + x, 0.68, z, 8)),
    box(HAZARD, 0.16, 0.06, 0.18, -0.4, 0.6),
  );
  const spark = glow('#fff6d0');
  const arcs = rods.map(({ x, z }) => {
    const arc = strut(spark, 0.018, [0.06 + x, 0.7, z], [0.06 + x * 0.4, 0.52, z * 0.4], 0.006, 4);
    g.add(arc);
    return arc;
  });
  return { detail: g, height: 1.2, animate: (t) => arcs.forEach((arc, i) => (arc.visible = Math.sin(t * 17 + i * 2.1) * Math.sin(t * 5.3 + i) > -0.1)) };
};

/** Laminorul: o placă încinsă care trece printre două perechi de cilindri. */
const rollingMill: Builder = (light) => {
  const g = new Group();
  still(
    g,
    box(DARK, 1.06, 0.12, 0.72),
    ...[-0.29, 0.29].flatMap((z) => [box(PLATE, 0.16, 0.6, 0.1, -0.24, 0.12, z), box(PLATE, 0.16, 0.6, 0.1, 0.24, 0.12, z)]),
    box(RUST, 0.18, 0.1, 0.7, -0.24, 0.72),
    box(RUST, 0.18, 0.1, 0.7, 0.24, 0.72),
    box(HAZARD, 0.36, 0.05, 0.07, 0, 0.74, 0.29),
    box(glow(light, 0.55), 1.04, 0.03, 0.34, 0, 0.36),
  );
  const drums = [-0.24, 0.24].flatMap((x) =>
    [0.27, 0.48].map((y, i) => {
      const drum = moving(g, y, roller(STEEL, 0.095, 0.5, 'z', 0, 0, 0, 8));
      drum.position.x = x;
      return { drum, way: i ? 1 : -1 };
    }),
  );
  const slabs = [0, 1, 2].map(() => {
    const slab = box(glow(light), 0.2, 0.045, 0.32, 0, 0.352);
    g.add(slab);
    return slab;
  });
  return {
    detail: g,
    height: 0.88,
    animate: (t) => {
      drums.forEach(({ drum, way }) => (drum.rotation.z = way * t * 2.6));
      slabs.forEach((slab, i) => (slab.position.x = (((t * 0.25 + i / 3) % 1) - 0.5) * 0.86));
    },
  };
};

/** Sala turbinei: o carcasă rotundă, cu elicea în față. */
const turbineHall: Builder = (light) => {
  const g = new Group();
  still(
    g,
    box(DARK, 0.92, 0.12, 0.84),
    box(PLATE, 0.6, 0.2, 0.62, 0, 0.12),
    roller(PLATE, 0.38, 0.6, 'z', 0, 0.54, -0.04, 14),
    ring(RUST, 0.39, 0.05, 0, 0.54, 0.27),
    ring(RUST, 0.39, 0.03, 0, 0.54, -0.1),
    roller(DARK, 0.34, 0.02, 'z', 0, 0.54, 0.265, 14),
    tube(RUST, 0.07, 0.09, 0.3, 0.26, 0.82, -0.2),
    tube(RUST, 0.07, 0.09, 0.2, 0.06, 0.88, -0.2),
  );
  const fan = moving(
    g,
    0.54,
    ...Array.from({ length: 7 }, (_, i) => {
      const angle = (i / 7) * Math.PI * 2;
      return strut(STEEL, 0.03, [Math.cos(angle) * 0.07, Math.sin(angle) * 0.07, 0], [Math.cos(angle) * 0.33, Math.sin(angle) * 0.33, 0.02], 0.065, 4);
    }),
  );
  fan.position.z = 0.32;
  const hub = ball(glow(light), 0.1, 0, 0.54, 0.35);
  g.add(hub);
  return { detail: g, height: 1.14, animate: (t) => (fan.rotation.z = -t * 3.2) };
};

/** Turnul magnetic: bobine de alamă și un magnet în vârf, cu o sarcină prinsă între poli. */
const magnetTower: Builder = (light) => {
  const g = new Group();
  still(
    g,
    box(DARK, 0.7, 0.14, 0.7),
    tube(PLATE, 0.12, 0.2, 1.2, 0, 0.14, 0, 8),
    ...[0.36, 0.5, 0.64, 0.78, 0.92].map((y, i) => hoop(BRASS, 0.27 - i * 0.015, 0.052, 0, y)),
    ...around(4, 0.42, Math.PI / 4).map(({ x, z }) => strut(RUST, 0.035, [x * 0.8, 0.12, z * 0.8], [x * 0.3, 0.56, z * 0.3])),
    turned(ring(RUST, 0.25, 0.075, 0, 1.58, 0, 14, Math.PI), 0, 0, Math.PI),
    box(RUST, 0.15, 0.12, 0.15, -0.25, 1.56),
    box(RUST, 0.15, 0.12, 0.15, 0.25, 1.56),
    box(STEEL, 0.155, 0.12, 0.155, -0.25, 1.68),
    box(STEEL, 0.155, 0.12, 0.155, 0.25, 1.68),
  );
  const charge = ball(glow(light), 0.11, 0, 1.72);
  const halo = hoop(glow(light, 0.8), 0.36, 0.022, 0, 1.12);
  g.add(charge, halo);
  return {
    detail: g,
    height: 1.95,
    animate: (t) => {
      charge.position.set(0.05 * Math.sin(t * 9), 1.72 + 0.05 * Math.sin(t * 2.3), 0);
      const climb = (t * 0.5) % 1;
      halo.position.y = 0.3 + climb * 1;
      halo.scale.setScalar(1.05 - climb * 0.35);
    },
  };
};

/** Motorul giroscopic: trei inele grele, unul în altul. */
const gyroEngine: Builder = (light) => {
  const g = new Group();
  still(g, tube(DARK, 0.42, 0.5, 0.14, 0, 0, 0, 8), box(PLATE, 0.1, 0.82, 0.18, -0.5, 0.08), box(PLATE, 0.1, 0.82, 0.18, 0.5, 0.08), box(HAZARD, 0.12, 0.06, 0.2, -0.5, 0.6), box(HAZARD, 0.12, 0.06, 0.2, 0.5, 0.6));
  const outer = moving(g, 0.86, ring(RUST, 0.43, 0.05), box(STEEL, 0.1, 0.12, 0.12, 0, 0.36), box(STEEL, 0.1, 0.12, 0.12, 0, -0.48));
  const middle = moving(outer, 0, ring(BRASS, 0.33, 0.042));
  const inner = moving(middle, 0, ring(STEEL, 0.24, 0.036));
  const core = ball(glow(light), 0.14, 0, 0.86);
  g.add(core);
  return {
    detail: g,
    height: 1.4,
    animate: (t) => {
      outer.rotation.x = t * 0.6;
      middle.rotation.y = 2.2 + t * 1.1;
      inner.rotation.x = 0.8 + t * 1.7;
      core.scale.setScalar(1 + 0.08 * Math.sin(t * 5));
    },
  };
};

/** Nicovala fuziunii: un ciocan uriaș care cade peste o stea. */
const fusionAnvil: Builder = (light) => {
  const g = new Group();
  still(
    g,
    box(DARK, 0.92, 0.12, 0.8),
    box(PLATE, 0.3, 0.2, 0.28, 0, 0.12, 0.06),
    box(STEEL, 0.56, 0.16, 0.36, 0, 0.32, 0.06),
    strut(STEEL, 0.09, [0.26, 0.41, 0.06], [0.5, 0.45, 0.06], 0.02),
    box(RUST, 0.12, 1.3, 0.14, -0.36, 0.1, -0.24),
    box(RUST, 0.12, 1.3, 0.14, 0.36, 0.1, -0.24),
    box(PLATE, 0.92, 0.16, 0.2, 0, 1.34, -0.24),
    box(PLATE, 0.24, 0.14, 0.42, 0, 1.35, -0.02),
    box(HAZARD, 0.26, 0.05, 0.1, 0, 1.33, 0.18),
  );
  const hammer = moving(g, 0, tube(STEEL, 0.055, 0.055, 0.5, 0, 0.24, 0.06, 8), box(DARK, 0.32, 0.24, 0.3, 0, 0, 0.06), box(BRASS, 0.34, 0.05, 0.32, 0, 0.02, 0.06));
  const star = ball(glow(light), 0.13, 0, 0.6, 0.06);
  g.add(star);
  return {
    detail: g,
    height: 1.55,
    animate: (t) => {
      // Ciocanul urcă încet și cade repede; steaua se turtește și se aprinde la lovitură.
      const p = (t * 0.7) % 1;
      const lift = p < 0.75 ? 1 - (1 - p / 0.75) ** 2 : 1 - ((p - 0.75) / 0.25) ** 3;
      hammer.position.y = 0.68 + 0.26 * lift;
      const hit = p < 0.2 ? 1 - p / 0.2 : 0;
      star.scale.set(1 + 0.5 * hit, 1 - 0.35 * hit, 1 + 0.5 * hit);
    },
  };
};

/** Poarta titanilor: un inel octogonal de oțel, la capătul a două șine. */
const titanRailgate: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    box(DARK, 1, 0.12, 0.5, 0, 0, -0.06),
    turned(ring(PLATE, 0.47, 0.1, 0, 0.9, -0.06, 8), 0, 0, Math.PI / 8),
    strut(RUST, 0.06, [-0.5, 0.1, -0.06], [-0.44, 0.7, -0.06]),
    strut(RUST, 0.06, [0.5, 0.1, -0.06], [0.44, 0.7, -0.06]),
    box(STEEL, 0.07, 0.08, 0.6, -0.17, 0.1, 0.2),
    box(STEEL, 0.07, 0.08, 0.6, 0.17, 0.1, 0.2),
    ...[0.06, 0.24, 0.42].map((z) => box(RUST, 0.5, 0.05, 0.07, 0, 0.08, z)),
  );
  const bolts = moving(
    g,
    0.9,
    ...Array.from({ length: 8 }, (_, i) => {
      const angle = (i / 8) * Math.PI * 2;
      return turned(box(i % 2 ? HAZARD : RUST, 0.13, 0.13, 0.24, Math.cos(angle) * 0.52, Math.sin(angle) * 0.52 - 0.065, 0), 0, 0, angle);
    }),
  );
  bolts.position.z = -0.06;
  const sky = horizon(light, 0.39, 0.9, -0.06);
  const shot = gem(lamp, 0.05, 0.12, 0, 0.16, 0);
  g.add(sky, shot);
  return {
    detail: g,
    height: 1.6,
    animate: (t) => {
      sky.rotation.z = -t * 1.6;
      bolts.rotation.z = Math.floor(t * 0.8) * (Math.PI / 4) + Math.min((t * 0.8) % 1, 0.25) * Math.PI;
      shot.position.z = 0.5 - ((t * 0.9) % 1) * 0.5;
    },
  };
};

export const IRON: readonly Builder[] = [scrapCrusher, arcFurnace, rollingMill, turbineHall, magnetTower, gyroEngine, fusionAnvil, titanRailgate];
