// Fabricile sectorului 5, Galactic Rim: fildeș, aur și albastru de noapte, ca niște temple.
import { DoubleSide, Group, MeshLambertMaterial, SphereGeometry } from 'three';
import { around, ball, box, cone, dome, gem, glow, hoop, horizon, moving, part, ring, solid, still, strut, tube, turned, type Builder } from '../parts';

const IVORY = solid('#f3e9d0');
const GOLD = solid('#e9b54c', '#7a4c08', 0.4);
const NAVY = solid('#3a3670');
const BRONZE = solid('#94713c');

/** Cariera de aur: trepte de piatră albă, o pepită uriașă și o macara. */
const goldenQuarry: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    box(BRONZE, 0.96, 0.1, 0.9),
    box(IVORY, 0.72, 0.15, 0.68, -0.08, 0.1, -0.08),
    box(IVORY, 0.48, 0.15, 0.46, -0.16, 0.25, -0.16),
    gem(GOLD, 0.2, 0.42, -0.16, 0.34, -0.16),
    gem(GOLD, 0.09, 0.2, 0.08, 0.22, 0.1),
    box(lamp, 0.5, 0.035, 0.02, -0.08, 0.15, 0.262),
    box(lamp, 0.02, 0.035, 0.46, 0.282, 0.15, -0.08),
    box(lamp, 0.3, 0.03, 0.02, -0.16, 0.31, 0.072),
    tube(NAVY, 0.045, 0.06, 0.72, 0.36, 0.1, 0.24, 6),
  );
  const crane = moving(g, 0.84, box(GOLD, 0.62, 0.06, 0.07, -0.18, -0.03), box(NAVY, 0.12, 0.1, 0.12, 0.08, -0.05), strut(BRONZE, 0.01, [-0.42, 0, 0], [-0.42, -0.24, 0]), box(GOLD, 0.12, 0.1, 0.12, -0.42, -0.34));
  crane.position.x = 0.36;
  crane.position.z = 0.24;
  return { detail: g, height: 0.98, animate: (t) => (crane.rotation.y = 0.35 + 0.35 * Math.sin(t * 0.6)) };
};

/** Oglinda soarelui: un taler de aur care strânge lumina într-un creuzet. */
const sunMirror: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    tube(NAVY, 0.46, 0.52, 0.1, 0, 0, 0, 10),
    tube(IVORY, 0.12, 0.2, 0.42, 0, 0.1, -0.14, 8),
    strut(GOLD, 0.03, [-0.26, 0.08, -0.14], [-0.08, 0.5, -0.14]),
    strut(GOLD, 0.03, [0.26, 0.08, -0.14], [0.08, 0.5, -0.14]),
    tube(IVORY, 0.12, 0.085, 0.16, 0, 0.1, 0.34, 8),
    tube(lamp, 0.1, 0.1, 0.02, 0, 0.25, 0.34, 8),
  );
  const dish = moving(
    g,
    0.72,
    turned(part(new SphereGeometry(0.62, 16, 5, 0, Math.PI * 2, 0, 0.78), new MeshLambertMaterial({ color: '#e9b54c', emissive: '#8a5a10', emissiveIntensity: 0.5, side: DoubleSide, flatShading: true }), 0, 0, 0.6), -Math.PI / 2),
    ball(lamp, 0.1, 0, 0, 0.2),
    strut(IVORY, 0.012, [0, 0, 0], [0, 0, 0.2]),
    ring(GOLD, 0.44, 0.03, 0, 0, 0.15),
  );
  dish.position.z = -0.16;
  return {
    detail: g,
    height: 1.18,
    animate: (t) => {
      dish.rotation.set(-0.28 + 0.06 * Math.sin(t * 0.7), 0.25 * Math.sin(t * 0.45), 0);
    },
  };
};

/** Războiul de țesut: fire de lumină între două bârne de aur. */
const stardustLoom: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    box(NAVY, 1, 0.12, 0.56),
    tube(IVORY, 0.055, 0.07, 0.9, -0.42, 0.12),
    tube(IVORY, 0.055, 0.07, 0.9, 0.42, 0.12),
    box(GOLD, 1, 0.09, 0.16, 0, 0.98),
    box(GOLD, 0.84, 0.07, 0.14, 0, 0.18),
    gem(GOLD, 0.07, 0.18, -0.42, 1.04),
    gem(GOLD, 0.07, 0.18, 0.42, 1.04),
    ...Array.from({ length: 9 }, (_, i) => strut(lamp, 0.011, [-0.32 + i * 0.08, 0.24, 0], [-0.32 + i * 0.08, 0.99, 0], 0.011, 4)),
    box(glow(light, 0.5), 0.68, 0.3, 0.015, 0, 0.25),
  );
  const shuttle = moving(g, 0.62, turned(gem(GOLD, 0.055, 0.26, 0, -0.13), 0, 0, Math.PI / 2), ball(glow('#ffffff'), 0.035, 0, 0, 0.04));
  shuttle.position.z = 0.05;
  return {
    detail: g,
    height: 1.22,
    animate: (t) => {
      const p = (t * 0.5) % 1;
      shuttle.position.x = (p < 0.5 ? p * 4 - 1 : 3 - p * 4) * 0.3;
    },
  };
};

/** Forja cometelor: un dom alb în jurul căruia se rotesc comete aprinse. */
const cometForge: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    tube(NAVY, 0.48, 0.53, 0.12, 0, 0, 0, 12),
    tube(IVORY, 0.33, 0.36, 0.12, 0, 0.12),
    dome(IVORY, 0.32, 0, 0.24),
    ...around(6, 0.33).map(({ x, z }) => tube(GOLD, 0.03, 0.03, 0.16, x * 1.05, 0.12, z * 1.05, 6)),
    hoop(GOLD, 0.33, 0.026, 0, 0.27),
    tube(GOLD, 0.05, 0.09, 0.1, 0, 0.54),
    gem(lamp, 0.075, 0.2, 0, 0.62),
  );
  const tail = glow(light, 0.45);
  const comets = [0, 1].map((i) => {
    const orbit = moving(g, 0.46, ball(lamp, 0.075, 0.46, 0, 0), strut(tail, 0.06, [0.46, 0, 0.02], [0.36, 0, 0.36], 0.005));
    orbit.rotation.order = 'ZYX';
    orbit.rotation.z = i ? -0.32 : 0.32;
    return orbit;
  });
  return { detail: g, height: 0.9, animate: (t) => comets.forEach((orbit, i) => (orbit.rotation.y = i * Math.PI + t * 1.3)) };
};

/** Obeliscul: o coloană de fildeș cu vârf aprins și sfere în procesiune. */
const celestialObelisk: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const square = (mesh: ReturnType<typeof tube>) => turned(mesh, 0, Math.PI / 4);
  still(
    g,
    box(NAVY, 0.74, 0.1, 0.74),
    box(IVORY, 0.56, 0.1, 0.56, 0, 0.1),
    square(tube(IVORY, 0.17, 0.27, 1.36, 0, 0.2, 0, 4)),
    square(tube(GOLD, 0.265, 0.275, 0.07, 0, 0.36, 0, 4)),
    square(tube(GOLD, 0.2, 0.205, 0.06, 0, 1.18, 0, 4)),
    square(cone(lamp, 0.185, 0.32, 0, 1.56, 0, 4)),
    box(lamp, 0.045, 0.5, 0.02, 0, 0.54, 0.172),
  );
  const orbit = moving(g, 1.14, hoop(GOLD, 0.44, 0.014, 0, 0, 0, 28), ...around(3, 0.44).map(({ x, z }, i) => ball(i ? GOLD : lamp, i ? 0.055 : 0.075, x, 0, z)));
  orbit.rotation.order = 'ZYX';
  orbit.rotation.z = 0.28;
  return { detail: g, height: 1.95, animate: (t) => (orbit.rotation.y = t * 0.5) };
};

/** Arhiva: un templu cu patru coloane, în care plutesc cuburi de lumină. */
const astralArchive: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    box(NAVY, 0.88, 0.1, 0.88),
    box(IVORY, 0.72, 0.08, 0.72, 0, 0.1),
    ...around(4, 0.38, Math.PI / 4).flatMap(({ x, z }) => [tube(IVORY, 0.05, 0.06, 0.6, x, 0.18, z, 8), box(GOLD, 0.14, 0.05, 0.14, x, 0.76, z)]),
    // Acoperișul e o ramă: prin ea se văd cuburile.
    box(IVORY, 0.78, 0.08, 0.14, 0, 0.81, -0.32),
    box(IVORY, 0.78, 0.08, 0.14, 0, 0.81, 0.32),
    box(IVORY, 0.14, 0.08, 0.52, -0.32, 0.81),
    box(IVORY, 0.14, 0.08, 0.52, 0.32, 0.81),
    ...around(4, 0.45, Math.PI / 4).map(({ x, z }) => gem(GOLD, 0.05, 0.16, x, 0.87, z)),
  );
  const cubes = [
    { y: 0.5, size: 0.24 },
    { y: 0.98, size: 0.17 },
    { y: 1.28, size: 0.11 },
  ].map(({ y, size }) => {
    const cube = moving(g, y, box(lamp, size, size, size, 0, -size / 2));
    cube.rotation.x = 0.6;
    return { cube, y };
  });
  return {
    detail: g,
    height: 1.42,
    animate: (t) =>
      cubes.forEach(({ cube, y }, i) => {
        cube.rotation.y = t * (0.5 + i * 0.3) * (i % 2 ? -1 : 1);
        cube.position.y = y + 0.03 * Math.sin(t * 1.5 + i);
      }),
  };
};

/** Tronul pulsarului: un jilț de fildeș, iar deasupra lui o stea cu două fascicule. */
const pulsarThrone: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    tube(NAVY, 0.48, 0.53, 0.1, 0, 0, 0, 8),
    tube(IVORY, 0.38, 0.42, 0.09, 0, 0.1, 0, 8),
    box(IVORY, 0.42, 0.2, 0.34, 0, 0.19, 0.02),
    box(NAVY, 0.34, 0.04, 0.3, 0, 0.39, 0.04),
    box(NAVY, 0.38, 0.84, 0.08, 0, 0.19, -0.2),
    box(IVORY, 0.06, 0.86, 0.11, -0.21, 0.19, -0.2),
    box(IVORY, 0.06, 0.86, 0.11, 0.21, 0.19, -0.2),
    box(GOLD, 0.075, 0.32, 0.36, -0.23, 0.19, 0.02),
    box(GOLD, 0.075, 0.32, 0.36, 0.23, 0.19, 0.02),
    ...[-0.2, -0.1, 0, 0.1, 0.2].map((x, i) => cone(GOLD, 0.05, [0.16, 0.24, 0.34, 0.24, 0.16][i], x, 1.04, -0.2, 4)),
  );
  const pulsar = moving(g, 0.78, ball(lamp, 0.14));
  const beam = glow(light, 0.5);
  const beams = moving(g, 0.78, strut(beam, 0.02, [0, 0.1, 0], [0, 0.6, 0], 0.09), strut(beam, 0.02, [0, -0.1, 0], [0, -0.6, 0], 0.09));
  pulsar.position.z = 0.12;
  beams.position.z = 0.12;
  beams.rotation.order = 'YXZ';
  beams.rotation.z = 1.1;
  return {
    detail: g,
    height: 1.42,
    animate: (t) => {
      beams.rotation.y = t * 2;
      pulsar.scale.setScalar(1 + 0.16 * Math.max(0, Math.sin(t * 4)));
    },
  };
};

/** Poarta eternității: două inele, unul de aur și unul cu stele, peste trepte albe. */
const eternityGate: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    box(NAVY, 1.06, 0.08, 0.6),
    box(IVORY, 0.9, 0.08, 0.46, 0, 0.08),
    box(IVORY, 0.64, 0.08, 0.32, 0, 0.16),
    ring(GOLD, 0.45, 0.058, 0, 0.9),
    tube(IVORY, 0.05, 0.065, 0.56, -0.46, 0.14),
    tube(IVORY, 0.05, 0.065, 0.56, 0.46, 0.14),
    gem(GOLD, 0.08, 0.2, -0.46, 0.68),
    gem(GOLD, 0.08, 0.2, 0.46, 0.68),
  );
  const stars = moving(
    g,
    0.9,
    ring(IVORY, 0.56, 0.016, 0, 0, 0, 32),
    ...Array.from({ length: 8 }, (_, i) => {
      const angle = (i / 8) * Math.PI * 2;
      return gem(i % 2 ? GOLD : lamp, 0.045, 0.13, Math.cos(angle) * 0.56, Math.sin(angle) * 0.56 - 0.065, 0);
    }),
  );
  const sky = horizon(light, 0.41, 0.9);
  g.add(sky);
  return {
    detail: g,
    height: 1.56,
    animate: (t) => {
      stars.rotation.z = t * 0.25;
      sky.rotation.z = -t;
    },
  };
};

export const RIM: readonly Builder[] = [goldenQuarry, sunMirror, stardustLoom, cometForge, celestialObelisk, astralArchive, pulsarThrone, eternityGate];
