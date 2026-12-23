// Fabricile sectorului 4, Crimson Nebula: obsidian, cupru, sticlă rubinie și foc.
import { Group } from 'three';
import { around, ball, box, cone, gem, glass, glow, hoop, horizon, moving, solid, still, strut, tube, turned, type Builder } from '../parts';

const OBSIDIAN = solid('#43252f', '#1c0a10', 0.6);
const STONE = solid('#8a4c54');
const COPPER = solid('#cf7d50');
const RUBY = solid('#e8294f', '#d0103c', 0.55);
const EMBER = '#ff6a35';

/** Fântâna de magmă: un puț de piatră cu trepied și o găleată care scoate lavă. */
const magmaWell: Builder = (light) => {
  const g = new Group();
  const lava = glow(light);
  still(
    g,
    tube(OBSIDIAN, 0.5, 0.54, 0.08),
    hoop(STONE, 0.37, 0.115, 0, 0.17, 0, 10),
    tube(lava, 0.33, 0.33, 0.02, 0, 0.17),
    ...around(3, 0.47, Math.PI / 3).map(({ x, z }) => strut(OBSIDIAN, 0.045, [x, 0.06, z], [x * 0.06, 0.96, z * 0.06], 0.03)),
    gem(COPPER, 0.1, 0.18, 0, 0.88),
    ...around(5, 0.52, 0.3).map(({ x, z }) => ball(STONE, 0.06, x, 0.07, z, 0)),
  );
  const cable = strut(STONE, 0.01, [0, 0.4, 0], [0, 0.92, 0]);
  g.add(cable);
  const bucket = moving(g, 0, tube(COPPER, 0.105, 0.075, 0.14), tube(lava, 0.088, 0.088, 0.02, 0, 0.128));
  return {
    detail: g,
    height: 1.06,
    animate: (t) => {
      bucket.position.y = 0.34 + 0.16 * Math.sin(t * 1.1);
      bucket.rotation.y = 0.5 * Math.sin(t * 0.8);
    },
  };
};

/** Cuptorul de cărămidă: un stup de piatră cu fante aprinse. */
const emberKiln: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    tube(OBSIDIAN, 0.5, 0.54, 0.08),
    tube(STONE, 0.42, 0.46, 0.22, 0, 0.08, 0, 10),
    tube(COPPER, 0.43, 0.44, 0.045, 0, 0.29, 0, 10),
    tube(STONE, 0.33, 0.41, 0.2, 0, 0.33, 0, 10),
    tube(COPPER, 0.34, 0.35, 0.045, 0, 0.52, 0, 10),
    tube(STONE, 0.17, 0.32, 0.2, 0, 0.56, 0, 10),
    tube(OBSIDIAN, 0.13, 0.17, 0.08, 0, 0.75, 0, 10),
    box(lamp, 0.2, 0.18, 0.12, 0, 0.09, 0.39),
    box(COPPER, 0.28, 0.05, 0.14, 0, 0.27, 0.4),
    ...around(7, 0.375, Math.PI / 7).map(({ angle, x, z }) => turned(box(lamp, 0.09, 0.075, 0.05, x, 0.4, z), 0, angle)),
    box(RUBY, 0.14, 0.08, 0.1, 0.42, 0.08, 0.32),
    box(COPPER, 0.14, 0.08, 0.1, 0.4, 0.16, 0.32),
  );
  const flame = moving(g, 0.82, cone(glow(light, 0.85), 0.1, 0.26, 0, 0, 0, 6));
  return {
    detail: g,
    height: 1.06,
    animate: (t) => {
      flame.scale.y = 0.8 + 0.3 * Math.sin(t * 8) * Math.sin(t * 3.1);
      flame.rotation.y = t * 2;
    },
  };
};

/** Alambicul: un balon de sticlă roșie, un gât de cupru și picături de lumină. */
const crimsonAlembic: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    tube(OBSIDIAN, 0.5, 0.54, 0.08),
    hoop(COPPER, 0.22, 0.03, -0.14, 0.3),
    ...around(3, 0.24).map(({ x, z }) => strut(COPPER, 0.022, [-0.14 + x * 1.2, 0.07, z * 1.2], [-0.14 + x * 0.9, 0.3, z * 0.9])),
    cone(glow(EMBER), 0.07, 0.16, -0.14, 0.08, 0, 6),
    tube(COPPER, 0.07, 0.1, 0.12, -0.14, 0.74),
    strut(COPPER, 0.055, [-0.14, 0.84, 0], [-0.04, 1.02, 0.02], 0.05),
    strut(COPPER, 0.05, [-0.06, 1.02, 0.02], [0.34, 0.66, 0.1], 0.03),
    tube(STONE, 0.1, 0.13, 0.12, 0.34, 0.07, 0.1),
    ball(lamp, 0.085, 0.34, 0.27, 0.1),
  );
  const flask = glass('#ff3f66', 0.3);
  const brew = ball(lamp, 0.18, -0.14, 0.5);
  const drop = gem(lamp, 0.03, 0.08, 0.34, 0.6, 0.1);
  g.add(brew, drop, ball(flask, 0.28, -0.14, 0.52, 0, 2), ball(flask, 0.14, 0.34, 0.31, 0.1, 2));
  return {
    detail: g,
    height: 1.12,
    animate: (t) => {
      brew.scale.set(1 + 0.05 * Math.sin(t * 3), 1 + 0.1 * Math.sin(t * 2.1), 1);
      drop.position.y = 0.62 - 0.28 * ((t * 0.9) % 1) ** 2;
    },
  };
};

/** Arzătorul: un vas de cupru între coarne de obsidian, cu flăcări înalte. */
const nebulaBurner: Builder = (light) => {
  const g = new Group();
  still(
    g,
    tube(OBSIDIAN, 0.5, 0.54, 0.12, 0, 0, 0, 8),
    tube(COPPER, 0.32, 0.18, 0.22, 0, 0.12, 0, 10),
    hoop(RUBY, 0.32, 0.03, 0, 0.34),
    ...around(4, 0.44, Math.PI / 4).flatMap(({ x, z }) => [
      strut(OBSIDIAN, 0.08, [x, 0.1, z], [x * 1.12, 0.46, z * 1.12], 0.055),
      strut(OBSIDIAN, 0.055, [x * 1.12, 0.45, z * 1.12], [x * 0.8, 0.8, z * 0.8], 0.008),
    ]),
  );
  const lamp = glow(light, 0.85);
  const flames = [
    { x: 0, z: 0, r: 0.17, h: 0.62 },
    { x: 0.13, z: 0.08, r: 0.1, h: 0.36 },
    { x: -0.13, z: 0.06, r: 0.1, h: 0.42 },
  ].map(({ x, z, r, h }) => {
    const flame = moving(g, 0.32, cone(lamp, r, h, 0, 0, 0, 6));
    flame.position.x = x;
    flame.position.z = z;
    return flame;
  });
  g.add(cone(glow('#ffe3f4'), 0.08, 0.26, 0, 0.34, 0.02, 6));
  return {
    detail: g,
    height: 1,
    animate: (t) =>
      flames.forEach((flame, i) => {
        flame.scale.y = 0.85 + 0.22 * Math.sin(t * (6 + i) + i * 2);
        flame.rotation.y = t * (1 + i * 0.4);
      }),
  };
};

/** Acul de obsidian: cioburi negre, cu muchiile aprinse. */
const obsidianSpire: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const lean = (mesh: ReturnType<typeof gem>, x: number, z: number) => turned(mesh, x, 0, z);
  still(
    g,
    tube(OBSIDIAN, 0.42, 0.5, 0.1, 0, 0, 0, 7),
    gem(OBSIDIAN, 0.25, 1.86, 0, 0.06),
    lean(gem(OBSIDIAN, 0.16, 1.05, 0.26, 0.02, 0.04), 0.05, -0.28),
    lean(gem(OBSIDIAN, 0.15, 0.85, -0.27, 0.02, 0.06), 0.05, 0.32),
    lean(gem(RUBY, 0.1, 0.55, 0.06, 0.02, 0.34), 0.35, -0.05),
    // Muchiile din față și din lateral, de la mijloc spre vârf și spre bază.
    strut(lamp, 0.016, [0, 0.99, 0.25], [0, 1.9, 0]),
    strut(lamp, 0.016, [0, 0.99, 0.25], [0, 0.3, 0.07]),
    strut(lamp, 0.016, [0.25, 0.99, 0], [0, 1.9, 0]),
    strut(lamp, 0.016, [-0.25, 0.99, 0], [0, 1.9, 0]),
  );
  const shards = moving(g, 1.34, ...around(4, 0.42).map(({ x, z }, i) => gem(i % 2 ? RUBY : lamp, 0.05, 0.2, x, -0.1 + (i % 2) * 0.16, z)));
  return {
    detail: g,
    height: 2,
    animate: (t) => {
      shards.rotation.y = t * 0.6;
      shards.position.y = 1.34 + 0.06 * Math.sin(t * 1.4);
    },
  };
};

/** Prisma de rubin: o coloană triunghiulară de sticlă, din care pleacă raze. */
const rubyPrism: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const posts = around(3, 0.36, Math.PI / 3);
  still(
    g,
    tube(OBSIDIAN, 0.46, 0.54, 0.14, 0, 0, 0, 3),
    ...posts.map(({ x, z }) => strut(COPPER, 0.032, [x, 0.12, z], [x * 0.75, 1.22, z * 0.75])),
    tube(COPPER, 0.32, 0.36, 0.07, 0, 1.2, 0, 3),
    gem(RUBY, 0.09, 0.22, 0, 1.24),
    tube(COPPER, 0.26, 0.3, 0.06, 0, 0.14, 0, 3),
  );
  const prism = moving(g, 0.26, tube(solid('#ff3a62', '#c00d38', 0.5), 0.22, 0.22, 0.84, 0, 0, 0, 3));
  const beams = moving(g, 0.68, ...around(3, 0.5).map(({ x, z }) => strut(lamp, 0.028, [x * 0.2, 0, z * 0.2], [x, 0.05, z], 0.012)), hoop(lamp, 0.25, 0.022));
  return {
    detail: g,
    height: 1.48,
    animate: (t) => {
      prism.rotation.y = t * 0.5;
      beams.rotation.y = -t * 0.9;
      beams.position.y = 0.68 + 0.2 * Math.sin(t * 1.2);
    },
  };
};

/** Cuibul păsării Phoenix: ghimpi negri, o stea și două aripi de foc. */
const phoenixNest: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    tube(OBSIDIAN, 0.34, 0.46, 0.16, 0, 0, 0, 9),
    ...around(11, 1).map(({ x, z }, i) => strut(i % 3 ? OBSIDIAN : STONE, 0.055, [x * 0.2, 0.14, z * 0.2], [x * 0.5, i % 2 ? 0.52 : 0.64, z * 0.5], 0.01)),
    tube(glow(EMBER), 0.2, 0.16, 0.06, 0, 0.24, 0, 9),
  );
  const star = ball(lamp, 0.18, 0, 0.82);
  g.add(star, gem(lamp, 0.075, 0.26, 0, 0.98), cone(RUBY, 0.05, 0.16, 0, 1.2, 0, 5));
  const wings = [-1, 1].map((side) => {
    const wing = moving(
      g,
      0.86,
      strut(RUBY, 0.06, [0, 0, 0], [side * 0.5, 0.5, -0.04], 0.012, 4),
      strut(glow(EMBER), 0.05, [0, -0.02, 0], [side * 0.56, 0.26, -0.02], 0.01, 4),
      strut(RUBY, 0.045, [0, -0.05, 0], [side * 0.5, 0.04, 0], 0.01, 4),
    );
    wing.position.x = side * 0.12;
    return { wing, side };
  });
  return {
    detail: g,
    height: 1.5,
    animate: (t) => {
      star.scale.setScalar(1 + 0.1 * Math.sin(t * 2.4));
      wings.forEach(({ wing, side }) => (wing.rotation.z = side * (0.02 + 0.22 * Math.sin(t * 2))));
    },
  };
};

/** Poarta infernului: două coarne de obsidian care se închid deasupra unui vârtej. */
const infernoGate: Builder = (light) => {
  const g = new Group();
  const ember = glow(EMBER);
  const horn = [
    [0.44, 0.1, 0],
    [0.56, 0.66, 0],
    [0.46, 1.18, 0],
    [0.12, 1.54, 0],
  ] as const;
  const mirrored = ([x, y, z]: readonly [number, number, number], side: number, dz = 0) => [x * side, y, z + dz] as const;
  const horns = [-1, 1].flatMap((side) => [
    strut(OBSIDIAN, 0.13, mirrored(horn[0], side), mirrored(horn[1], side), 0.11),
    strut(OBSIDIAN, 0.11, mirrored(horn[1], side), mirrored(horn[2], side), 0.085),
    strut(OBSIDIAN, 0.085, mirrored(horn[2], side), mirrored(horn[3], side), 0.012),
    strut(ember, 0.018, mirrored(horn[0], side, 0.125), mirrored(horn[1], side, 0.105)),
    strut(ember, 0.018, mirrored(horn[1], side, 0.105), mirrored(horn[2], side, 0.08), 0.01),
    ball(STONE, 0.12, side * 0.44, 0.12, 0, 0),
  ]);
  still(g, box(OBSIDIAN, 1.04, 0.1, 0.48), box(STONE, 0.7, 0.05, 0.36, 0, 0.1), ...horns);
  const sky = horizon(light, 0.4, 0.76);
  const crown = gem(RUBY, 0.1, 0.28, 0, 1.24);
  g.add(sky, crown);
  return {
    detail: g,
    height: 1.62,
    animate: (t) => {
      sky.rotation.z = t * 1.5;
      crown.rotation.y = t;
      crown.position.y = 1.38 + 0.03 * Math.sin(t * 2);
    },
  };
};

export const CRIMSON: readonly Builder[] = [magmaWell, emberKiln, crimsonAlembic, nebulaBurner, obsidianSpire, rubyPrism, phoenixNest, infernoGate];
