// Fabricile sectorului 10, The First Light: marmură albă și aur. Fiecare ridică mai sus lumina primită de la
// fabrica dinainte, până la poarta prin care iese o stea nouă (poveștile sunt în config.ts).
import { Group } from 'three';
import { around, ball, box, cone, dome, gem, glass, glow, hoop, horizon, moving, ring, solid, still, strut, tube, turned, type Builder } from '../parts';

const MARBLE = solid('#fffaf0');
const IVORY = solid('#eadbb6');
const GOLD = solid('#f4c145');
const DEEP = solid('#a27c36');
const LIGHT_GOLD = solid('#ffe08a', '#ffb52e', 0.35);

/** Pene deschise în evantai, de la umăr spre afară; `side` alege partea. */
const wing = (side: number, y: number, size: number, count = 4) =>
  Array.from({ length: count }, (_, i) => {
    const angle = 0.85 - i * 0.36;
    const far = size * (1 - i * 0.14);
    const feather = gem(i % 2 ? LIGHT_GOLD : MARBLE, 0.1 - i * 0.012, far);
    feather.geometry.scale(1, 1, 0.3).translate(0, far / 2, 0).rotateZ(-side * (Math.PI / 2 - angle));
    feather.position.set(side * 0.1, y, -0.02 * i);
    return feather;
  });

/** Nicovala zorilor: ciocanul de aur cade, iar prima scânteie a dimineții sare. */
const dawnAnvil: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    tube(DEEP, 0.58, 0.64, 0.09, 0, 0, 0, 10),
    tube(MARBLE, 0.3, 0.42, 0.2, 0, 0.09, 0, 8),
    box(GOLD, 0.3, 0.1, 0.26, 0, 0.29),
    box(GOLD, 0.62, 0.13, 0.32, -0.02, 0.39),
    turned(cone(GOLD, 0.12, 0.26, 0.42, 0.33, 0, 6), 0, 0, -Math.PI / 2),
    box(lamp, 0.2, 0.02, 0.2, -0.04, 0.515),
    ...around(4, 0.5, Math.PI / 4).map(({ x, z }) => gem(LIGHT_GOLD, 0.05, 0.2, x, 0.07, z)),
    tube(MARBLE, 0.05, 0.06, 0.72, -0.52, 0.08, -0.12, 8),
    ball(GOLD, 0.07, -0.52, 0.82, -0.12, 0),
  );
  const hammer = moving(g, 0.82, strut(MARBLE, 0.028, [0, 0, 0], [0.46, 0, 0.1]), box(GOLD, 0.16, 0.26, 0.2, 0.48, -0.13, 0.1), box(LIGHT_GOLD, 0.18, 0.05, 0.22, 0.48, -0.15, 0.1));
  hammer.position.set(-0.52, 0.82, -0.12);
  const sparks = moving(g, 0.54, ...around(7, 0.12).map(({ x, z }, i) => strut(lamp, 0.014, [x, 0.02, z], [x * 2.6, 0.1 + (i % 3) * 0.06, z * 2.6], 0.003, 4)));
  return {
    detail: g,
    height: 1.1,
    animate: (t) => {
      const p = (t * 0.7) % 1;
      // Urcă încet, cade repede.
      const lift = p < 0.75 ? Math.sin((p / 0.75) * Math.PI * 0.5) : 1 - ((p - 0.75) / 0.25) ** 2;
      hammer.rotation.z = -0.12 + 0.62 * lift;
      const burst = Math.max(0, 1 - p * 3);
      sparks.scale.setScalar(0.01 + (1 - burst) * (burst > 0 ? 1.3 : 0));
    },
  };
};

/** Cuptorul de aureole: o cupolă de marmură din care se ridică inele de aur. */
const haloKiln: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    tube(DEEP, 0.56, 0.62, 0.09, 0, 0, 0, 12),
    tube(MARBLE, 0.46, 0.5, 0.26, 0, 0.09, 0, 12),
    dome(MARBLE, 0.45, 0, 0.35),
    hoop(GOLD, 0.46, 0.032, 0, 0.35, 0, 20),
    ring(GOLD, 0.15, 0.03, 0, 0.3, 0.44, 12, Math.PI),
    box(lamp, 0.24, 0.17, 0.05, 0, 0.13, 0.46),
    turned(dome(lamp, 0.12, 0, 0.29, 0.435), Math.PI / 2),
    tube(GOLD, 0.15, 0.2, 0.12, 0, 0.75, 0, 12),
    tube(lamp, 0.12, 0.12, 0.02, 0, 0.86, 0, 12),
    ...around(6, 0.49).map(({ x, z }) => tube(IVORY, 0.035, 0.04, 0.26, x, 0.09, z, 6)),
  );
  const halos = [0, 1, 2].map(() => moving(g, 0.9, hoop(LIGHT_GOLD, 0.2, 0.024, 0, 0, 0, 20)));
  return {
    detail: g,
    height: 1.32,
    animate: (t) => {
      halos.forEach((halo, i) => {
        const p = (t * 0.3 + i / 3) % 1;
        halo.position.y = 0.88 + p * 0.46;
        halo.scale.setScalar(Math.sin(Math.min(p * 1.2, 1) * Math.PI) * (0.75 + p * 0.6) + 0.01);
        halo.rotation.z = 0.12 * Math.sin(t * 2 + i);
      });
      lamp.color.set(light).multiplyScalar(0.85 + 0.15 * Math.sin(t * 6));
    },
  };
};

/** Fântâna de lumină: un puț fără fund, sub un acoperiș pe coloane. */
const wellOfLight: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    tube(DEEP, 0.6, 0.66, 0.08, 0, 0, 0, 12),
    tube(IVORY, 0.5, 0.56, 0.08, 0, 0.08, 0, 12),
    hoop(MARBLE, 0.34, 0.075, 0, 0.26, 0, 16),
    hoop(GOLD, 0.34, 0.03, 0, 0.35, 0, 16),
    tube(lamp, 0.29, 0.29, 0.02, 0, 0.28, 0, 16),
    ...around(4, 0.46, Math.PI / 4).flatMap(({ x, z }) => [tube(MARBLE, 0.045, 0.055, 0.78, x, 0.16, z, 8), box(GOLD, 0.13, 0.05, 0.13, x, 0.92, z)]),
    hoop(MARBLE, 0.46, 0.05, 0, 1, 0, 4 * 5),
    hoop(GOLD, 0.46, 0.022, 0, 1.07, 0, 20),
  );
  const beam = glow(light, 0.3);
  const column = moving(g, 0.3, tube(beam, 0.2, 0.25, 0.86, 0, 0, 0, 14));
  const motes = [0, 1, 2, 3, 4].map((i) => moving(g, 0.3, gem(i % 2 ? LIGHT_GOLD : lamp, 0.035, 0.1, 0.15, -0.05)));
  return {
    detail: g,
    height: 1.24,
    animate: (t) => {
      column.scale.set(0.92 + 0.08 * Math.sin(t * 2), 1, 0.92 + 0.08 * Math.sin(t * 2));
      beam.opacity = 0.28 + 0.1 * Math.sin(t * 2.7);
      motes.forEach((mote, i) => {
        const p = (t * 0.32 + i / 5) % 1;
        mote.position.y = 0.34 + p * 0.82;
        mote.rotation.y = i * 1.3 + t * 1.2;
        mote.scale.setScalar(Math.sin(p * Math.PI));
      });
    },
  };
};

/** Motorul-serafim: șase aripi care bat în jurul unui miez de lumină. */
const seraphEngine: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.9;
  still(g, tube(DEEP, 0.46, 0.54, 0.09, 0, 0, 0, 10), tube(MARBLE, 0.3, 0.38, 0.12, 0, 0.09, 0, 10), hoop(GOLD, 0.31, 0.026, 0, 0.21, 0, 18), tube(GOLD, 0.05, 0.13, 0.32, 0, 0.21, 0, 8), hoop(lamp, 0.22, 0.014, 0, 0.215, 0, 18));
  const pairs = [
    { y: 0.12, size: 0.56, beat: 0.2 },
    { y: -0.02, size: 0.46, beat: 0.28 },
    { y: -0.16, size: 0.34, beat: 0.36 },
  ].map(({ y, size, beat }, i) => ({ beat, i, wings: [-1, 1].map((side) => moving(g, Y + y, ...wing(side, 0, size, 4 - i))) }));
  const core = moving(g, Y, ball(lamp, 0.17, 0, 0, 0, 1), ring(GOLD, 0.21, 0.022, 0, 0, 0, 20), turned(ring(GOLD, 0.21, 0.022, 0, 0, 0, 20), 0, Math.PI / 2));
  const halo = moving(g, Y + 0.42, hoop(LIGHT_GOLD, 0.16, 0.02, 0, 0, 0, 20));
  return {
    detail: g,
    height: 1.52,
    animate: (t) => {
      for (const { wings, beat, i } of pairs) wings.forEach((item, k) => (item.rotation.z = (k ? 1 : -1) * beat * Math.sin(t * 2.4 - i * 0.7)));
      core.rotation.y = t * 0.9;
      core.position.y = Y + 0.03 * Math.sin(t * 2.4);
      halo.position.y = Y + 0.42 + 0.03 * Math.sin(t * 2.4 + 0.6);
    },
  };
};

/** Turla zorilor: o scară de lumină care urcă în jurul unui turn alb. */
const dawnSpire: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const STEPS = 22;
  still(
    g,
    tube(DEEP, 0.54, 0.6, 0.09, 0, 0, 0, 12),
    tube(IVORY, 0.44, 0.5, 0.08, 0, 0.09, 0, 12),
    tube(MARBLE, 0.15, 0.25, 1.24, 0, 0.17, 0, 10),
    hoop(GOLD, 0.24, 0.026, 0, 0.2, 0, 16),
    hoop(GOLD, 0.165, 0.024, 0, 1.4, 0, 16),
    cone(GOLD, 0.17, 0.4, 0, 1.42, 0, 10),
    ...Array.from({ length: STEPS }, (_, i) => {
      const p = i / (STEPS - 1);
      const angle = p * Math.PI * 4.2;
      const r = 0.34 - 0.13 * p;
      return turned(box(i % 2 ? MARBLE : GOLD, 0.17, 0.035, 0.11, Math.sin(angle) * r, 0.2 + p * 1.12, Math.cos(angle) * r), 0, angle);
    }),
    ...[0.42, 0.8, 1.14].map((y, i) => turned(box(lamp, 0.07, 0.15, 0.04, Math.sin(i * 1.3) * (0.215 - y * 0.05), y, Math.cos(i * 1.3) * (0.215 - y * 0.05)), 0, i * 1.3)),
  );
  const climbers = [0, 1, 2, 3].map(() => moving(g, 0.2, ball(lamp, 0.045, 0, 0, 0, 0)));
  const top = moving(g, 1.84, gem(lamp, 0.06, 0.2, 0, -0.1));
  return {
    detail: g,
    height: 1.94,
    animate: (t) => {
      climbers.forEach((ball, i) => {
        const p = (t * 0.14 + i / 4) % 1;
        const angle = p * Math.PI * 4.2;
        const r = 0.36 - 0.13 * p;
        ball.position.set(Math.sin(angle) * r, 0.31 + p * 1.12, Math.cos(angle) * r);
      });
      top.rotation.y = t * 1.4;
      top.scale.setScalar(1 + 0.15 * Math.sin(t * 2.6));
    },
  };
};

/** Arhiva-lotus: o floare de marmură care se deschide; deasupra ei plutesc tăblițele cu stele. */
const lotusArchive: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, tube(DEEP, 0.52, 0.58, 0.09, 0, 0, 0, 12), tube(GOLD, 0.24, 0.4, 0.12, 0, 0.09, 0, 12), hoop(lamp, 0.36, 0.016, 0, 0.17, 0, 20));
  const petals = (count: number, length: number, width: number, lean: number, m: typeof MARBLE, start: number) =>
    moving(
      g,
      0.19,
      ...around(count, 0, start).map(({ angle }) => {
        const petal = gem(m, width, length);
        petal.geometry.scale(1, 1, 0.3).translate(0, length / 2, 0).rotateX(lean).rotateY(angle);
        petal.position.set(0, 0, 0);
        return petal;
      }),
    );
  const outer = petals(8, 0.6, 0.15, 1.05, MARBLE, 0);
  const middle = petals(8, 0.54, 0.13, 0.7, IVORY, Math.PI / 8);
  const inner = petals(6, 0.44, 0.1, 0.36, LIGHT_GOLD, 0);
  const seed = moving(g, 0.52, ball(lamp, 0.12));
  const tablets = moving(
    g,
    1.04,
    ...around(4, 0.3).flatMap(({ angle, x, z }) => [turned(box(MARBLE, 0.18, 0.24, 0.03, x, -0.12, z), 0, angle), turned(box(lamp, 0.1, 0.025, 0.036, x, 0.03, z), 0, angle), turned(box(lamp, 0.12, 0.025, 0.036, x, -0.04, z), 0, angle), turned(box(GOLD, 0.2, 0.03, 0.04, x, 0.12, z), 0, angle)]),
  );
  return {
    detail: g,
    height: 1.28,
    animate: (t) => {
      const bloom = 0.5 + 0.5 * Math.sin(t * 0.8);
      outer.scale.set(0.86 + 0.16 * bloom, 1.12 - 0.2 * bloom, 0.86 + 0.16 * bloom);
      middle.scale.set(0.82 + 0.22 * bloom, 1.1 - 0.16 * bloom, 0.82 + 0.22 * bloom);
      inner.scale.set(0.8 + 0.3 * bloom, 1.05 - 0.1 * bloom, 0.8 + 0.3 * bloom);
      seed.scale.setScalar(0.85 + 0.25 * bloom);
      tablets.rotation.y = t * 0.45;
      tablets.position.y = 1.03 + 0.03 * Math.sin(t * 1.5);
    },
  };
};

/** Inima Genezei: o machetă a Genesis Engine, cu inelele ei în jurul unei inimi de lumină. */
const genesisHeart: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 1.02;
  const arcs = (m: typeof GOLD, r: number, thick: number) => Array.from({ length: 4 }, (_, i) => turned(ring(m, r, thick, 0, 0, 0, 8, Math.PI / 2 - 0.16), 0, 0, (i * Math.PI) / 2));
  still(
    g,
    tube(DEEP, 0.52, 0.58, 0.09, 0, 0, 0, 12),
    tube(MARBLE, 0.36, 0.46, 0.12, 0, 0.09, 0, 12),
    hoop(GOLD, 0.37, 0.028, 0, 0.21, 0, 20),
    ...around(3, 0.34).map(({ x, z }) => strut(GOLD, 0.045, [x, 0.18, z], [x * 0.5, 0.42, z * 0.5], 0.014)),
    tube(lamp, 0.05, 0.12, 0.16, 0, 0.2, 0, 8),
  );
  const rings = [moving(g, Y, ...arcs(GOLD, 0.54, 0.034)), moving(g, Y, ...arcs(MARBLE, 0.42, 0.034)), moving(g, Y, ...arcs(LIGHT_GOLD, 0.31, 0.03))];
  // Inima: două bile și un vârf.
  const heart = moving(g, Y, ball(lamp, 0.115, -0.075, 0.055, 0), ball(lamp, 0.115, 0.075, 0.055, 0), strut(lamp, 0.165, [0, 0.03, 0], [0, -0.2, 0], 0.01, 8));
  const aura = glass('#fff2c4', 0.22);
  const shell = moving(g, Y, ball(aura, 0.25, 0, 0, 0, 2));
  return {
    detail: g,
    height: 1.6,
    animate: (t) => {
      // Două bătăi, apoi o pauză.
      const p = (t * 0.9) % 1;
      const beat = Math.exp(-(((p - 0.1) / 0.06) ** 2)) + 0.7 * Math.exp(-(((p - 0.32) / 0.07) ** 2));
      heart.scale.setScalar(0.92 + 0.2 * beat);
      shell.scale.setScalar(0.95 + 0.16 * beat);
      rings[0].rotation.set(0.5, t * 0.4, t * 0.1);
      rings[1].rotation.set(t * 0.55, 0.4, 0);
      rings[2].rotation.set(0.9, -t * 0.7, 0);
    },
  };
};

/** Poarta creației: un arc de aur cu raze și aripi, prin care se vede lumina de dincolo. */
const creationGate: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.96;
  still(
    g,
    box(DEEP, 1.26, 0.09, 0.72),
    box(MARBLE, 1, 0.08, 0.54, 0, 0.09),
    box(IVORY, 0.7, 0.07, 0.4, 0, 0.17),
    ring(GOLD, 0.48, 0.06, 0, Y, 0, 30),
    ring(MARBLE, 0.55, 0.035, 0, Y, -0.03, 30),
    ...[-1, 1].flatMap((side) => [tube(MARBLE, 0.06, 0.075, 0.5, side * 0.52, 0.16, 0.12, 8), box(GOLD, 0.17, 0.05, 0.17, side * 0.52, 0.64, 0.12), ball(lamp, 0.055, side * 0.52, 0.75, 0.12, 0)]),
    // Razele de sus, ca un răsărit.
    ...Array.from({ length: 9 }, (_, i) => {
      const angle = (0.12 + (i / 8) * 0.76) * Math.PI;
      const far = i % 2 ? 0.7 : 0.78;
      return strut(i % 2 ? LIGHT_GOLD : GOLD, 0.034, [Math.cos(angle) * 0.56, Y + Math.sin(angle) * 0.56, -0.03], [Math.cos(angle) * far, Y + Math.sin(angle) * far, -0.03], 0.006, 4);
    }),
  );
  const sky = horizon(light, 0.43, Y);
  g.add(sky);
  const star = moving(g, Y, gem(lamp, 0.07, 0.42, 0, -0.21), turned(gem(lamp, 0.07, 0.42, -0.21, 0), 0, 0, Math.PI / 2), ball(glow('#ffffff'), 0.07, 0, 0, 0, 0));
  star.position.z = 0.05;
  return {
    detail: g,
    height: 1.76,
    animate: (t) => {
      sky.rotation.z = -t * 1.1;
      star.rotation.z = 0.12 * Math.sin(t * 0.9);
      star.scale.setScalar(0.85 + 0.3 * Math.sin(t * 1.8) ** 2);
    },
  };
};

export const DAWN: readonly Builder[] = [dawnAnvil, haloKiln, wellOfLight, seraphEngine, dawnSpire, lotusArchive, genesisHeart, creationGate];
