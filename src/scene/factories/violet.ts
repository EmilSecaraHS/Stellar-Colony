// Fabricile sectorului 11, Violet Abyss: ametist, carcase de perlă și metal de culoarea prunei, în fața unei găuri negre.
import { CircleGeometry, DoubleSide, Group, MeshBasicMaterial, MeshLambertMaterial, SphereGeometry, type Mesh } from 'three';
import { around, ball, box, gem, glass, glow, hoop, horizon, moving, part, ring, solid, still, strut, tube, turned, type Builder } from '../parts';

const PEARL = solid('#eee4fb');
const PLUM = solid('#3d2468');
const SILVER = solid('#b8a4dc');
const AMETHYST = solid('#9a50f4', '#5a14c8', 0.5);
const LILAC = solid('#cfa4ff', '#7a30e0', 0.35);
const NIGHT = solid('#150a26');

/** O coloană de ametist cu vârf scurt, din (x, y, z); `lean` o apleacă în afară. */
function point(x: number, y: number, z: number, h: number, lean = 0, material = AMETHYST): Mesh[] {
  const r = h * 0.17;
  const at = (t: number) => [x * (1 + lean * t), y + h * t, z * (1 + lean * t)] as const;
  return [strut(material, r * 0.85, at(0), at(0.68), r), strut(material, r, at(0.68), at(1), 0.004)];
}

/** Spărgătorul de geode: două jumătăți de piatră cu ametist înăuntru, desfăcute de o pană. */
const geodeCracker: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    box(PLUM, 0.98, 0.1, 0.8),
    box(PEARL, 0.7, 0.06, 0.5, 0, 0.1, 0.06),
    tube(SILVER, 0.04, 0.05, 1, -0.4, 0.1, -0.3, 6),
    tube(SILVER, 0.04, 0.05, 1, 0.4, 0.1, -0.3, 6),
    box(PEARL, 0.98, 0.12, 0.16, 0, 1.08, -0.3),
    box(PEARL, 0.12, 0.08, 0.24, 0, 1.06, -0.18),
    box(lamp, 0.5, 0.03, 0.02, 0, 1.125, -0.212),
    box(lamp, 0.7, 0.03, 0.02, 0, 0.12, 0.315),
  );
  // Fiecare jumătate se deschide din balamaua de jos.
  const halves = [-1, 1].map((side) => {
    const shell = part(new SphereGeometry(0.34, 9, 7, side < 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI), new MeshLambertMaterial({ color: '#7a6699', flatShading: true, side: DoubleSide }), 0, 0.34);
    return moving(
      g,
      0.17,
      shell,
      turned(tube(AMETHYST, 0.31, 0.31, 0.03, side * 0.015, 0.325, 0, 12), 0, 0, Math.PI / 2),
      turned(tube(lamp, 0.15, 0.15, 0.035, side * 0.01, 0.3225, 0, 9), 0, 0, Math.PI / 2),
      ...around(6, 0.21).map(({ x, z }) => strut(LILAC, 0.055, [side * 0.01, 0.34 + x, z], [side * -0.13, 0.34 + x * 0.8, z * 0.8], 0.004, 5)),
    );
  });
  halves.forEach((half) => (half.position.z = 0.06));
  const wedge = moving(g, 0, tube(SILVER, 0.035, 0.035, 0.2, 0, 0.12), strut(SILVER, 0.09, [0, 0.14, 0], [0, -0.1, 0], 0.01, 4));
  wedge.position.z = -0.14;
  return {
    detail: g,
    height: 1.24,
    animate: (t) => {
      const open = 0.5 + 0.5 * Math.sin(t * 1.3);
      halves[0].rotation.z = 0.16 + 0.3 * open;
      halves[1].rotation.z = -halves[0].rotation.z;
      halves[0].position.x = -0.02 - 0.06 * open;
      halves[1].position.x = -halves[0].position.x;
      wedge.position.y = 0.98 - 0.16 * open;
    },
  };
};

/** Creuzetul: un vas de perlă ținut de ametiste, în care o prismă își topește culorile. */
const prismCrucible: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    tube(PLUM, 0.48, 0.53, 0.1, 0, 0, 0, 6),
    tube(SILVER, 0.2, 0.28, 0.14, 0, 0.1, 0, 8),
    tube(PEARL, 0.4, 0.2, 0.26, 0, 0.24, 0, 10),
    hoop(AMETHYST, 0.4, 0.035, 0, 0.5),
    tube(lamp, 0.36, 0.36, 0.02, 0, 0.485, 0, 14),
    ...around(3, 0.44, Math.PI).flatMap(({ x, z }) => point(x, 0.08, z, 0.72, 0.12)),
    ...around(3, 0.46).flatMap(({ x, z }) => point(x, 0.08, z, 0.3, 0.2, LILAC)),
  );
  const prism = moving(g, 0.98, gem(LILAC, 0.17, 0.5, 0, -0.25), hoop(lamp, 0.23, 0.014, 0, 0, 0, 6));
  const beam = moving(g, 0.5, tube(glow(light, 0.6), 0.02, 0.09, 0.3, 0, 0, 0, 8));
  return {
    detail: g,
    height: 1.26,
    animate: (t) => {
      prism.rotation.y = t * 0.9;
      prism.position.y = 1 + 0.03 * Math.sin(t * 1.6);
      const flow = 0.75 + 0.25 * Math.sin(t * 5);
      beam.scale.set(flow, 1, flow);
    },
  };
};

/** Fântâna: trei boluri de perlă din care eterul urcă în inele. */
const aetherFountain: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const thread = glow(light, 0.55);
  still(
    g,
    tube(PLUM, 0.54, 0.57, 0.08, 0, 0, 0, 12),
    tube(PEARL, 0.52, 0.4, 0.16, 0, 0.08, 0, 12),
    tube(lamp, 0.47, 0.47, 0.02, 0, 0.225, 0, 16),
    tube(AMETHYST, 0.08, 0.13, 0.26, 0, 0.22, 0, 6),
    tube(PEARL, 0.32, 0.1, 0.14, 0, 0.46, 0, 12),
    tube(lamp, 0.28, 0.28, 0.02, 0, 0.585, 0, 14),
    tube(AMETHYST, 0.05, 0.08, 0.18, 0, 0.58, 0, 6),
    tube(PEARL, 0.18, 0.05, 0.1, 0, 0.74, 0, 10),
    tube(lamp, 0.15, 0.15, 0.02, 0, 0.825, 0, 10),
    // Firele de eter care curg dintr-un bol în altul.
    ...around(6, 0.31).map(({ x, z }) => strut(thread, 0.018, [x, 0.58, z], [x * 1.2, 0.24, z * 1.2], 0.028, 5)),
    ...around(4, 0.52, Math.PI / 4).flatMap(({ x, z }) => point(x, 0.06, z, 0.24, 0.05, LILAC)),
  );
  const rings = [0, 1, 2].map(() => {
    const material = glow(light, 0.99);
    return { material, group: moving(g, 0.9, hoop(material, 0.15, 0.018, 0, 0, 0, 16)) };
  });
  return {
    detail: g,
    height: 1.32,
    animate: (t) =>
      rings.forEach(({ material, group }, i) => {
        const p = (t * 0.4 + i / rings.length) % 1;
        group.position.y = 0.88 + p * 0.5;
        group.scale.set(0.6 + p * 1.1, 1, 0.6 + p * 1.1);
        material.opacity = 0.95 * (1 - p);
      }),
  };
};

/** Orhideea: o floare de perlă și ametist care se deschide în jurul unui miez de plasmă. */
const plasmaOrchid: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const leaf = (angle: number) => {
    const x = Math.sin(angle);
    const z = Math.cos(angle);
    return [strut(AMETHYST, 0.05, [x * 0.1, 0.1, z * 0.1], [x * 0.4, 0.3, z * 0.4], 0.09, 4), strut(AMETHYST, 0.09, [x * 0.4, 0.3, z * 0.4], [x * 0.62, 0.22, z * 0.62], 0.004, 4)];
  };
  still(
    g,
    tube(PLUM, 0.44, 0.52, 0.12, 0, 0, 0, 7),
    hoop(lamp, 0.4, 0.016, 0, 0.13),
    tube(SILVER, 0.06, 0.12, 0.46, 0, 0.1, 0, 7),
    ...[0.5, 2.6, 4.7].flatMap(leaf),
    tube(AMETHYST, 0.17, 0.06, 0.12, 0, 0.5, 0, 7),
  );
  /** Un rând de petale, desenat dintr-o bucată: se deschide lățindu-se și coborând. */
  const petals = (count: number, length: number, width: number, lean: number, material: MeshLambertMaterial, start: number) =>
    moving(
      g,
      0.58,
      ...around(count, 0, start).map(({ angle }) => {
        const petal = gem(material, width, length);
        // Petala se înclină din baza ei, apoi se rotește la locul ei în cerc.
        petal.geometry.scale(1, 1, 0.28).translate(0, length / 2, 0).rotateX(lean).rotateY(angle);
        petal.position.set(0, 0, 0);
        return petal;
      }),
    );
  const outer = petals(5, 0.66, 0.17, 0.95, PEARL, 0);
  const inner = petals(5, 0.5, 0.13, 0.55, LILAC, Math.PI / 5);
  const heart = moving(g, 0.76, ball(lamp, 0.12), ...around(5, 0.09).map(({ x, z }) => strut(lamp, 0.01, [x * 0.5, 0, z * 0.5], [x * 1.7, 0.26, z * 1.7], 0.018, 4)));
  return {
    detail: g,
    height: 1.2,
    animate: (t) => {
      const bloom = 0.5 + 0.5 * Math.sin(t * 0.9);
      outer.scale.set(0.8 + 0.28 * bloom, 1.15 - 0.4 * bloom, 0.8 + 0.28 * bloom);
      inner.scale.set(0.72 + 0.4 * bloom, 1.05 - 0.2 * bloom, 0.72 + 0.4 * bloom);
      heart.scale.setScalar(0.9 + 0.2 * bloom + 0.05 * Math.sin(t * 7));
    },
  };
};

/** Diapazonul: două brațe de perlă care vibrează, cu scântei care urcă între ele. */
const resonanceFork: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    tube(PLUM, 0.44, 0.52, 0.12, 0, 0, 0, 6),
    tube(SILVER, 0.2, 0.3, 0.12, 0, 0.12, 0, 6),
    tube(PEARL, 0.075, 0.1, 0.36, 0, 0.24, 0, 8),
    hoop(lamp, 0.13, 0.02, 0, 0.42),
    turned(ring(PEARL, 0.2, 0.068, 0, 0.8, 0, 10, Math.PI), 0, 0, Math.PI),
    ...around(5, 0.38, 0.4).flatMap(({ x, z }, i) => point(x, 0.08, z, i % 2 ? 0.34 : 0.22, 0.25)),
  );
  const tines = moving(
    g,
    0.8,
    ...[-0.2, 0.2].flatMap((x) => [box(PEARL, 0.115, 0.86, 0.115, x, 0), box(AMETHYST, 0.15, 0.16, 0.15, x, 0.84), box(lamp, 0.03, 0.6, 0.02, x, 0.12, 0.06)]),
  );
  const sparks = [0, 1, 2].map(() => moving(g, 0.8, strut(lamp, 0.016, [-0.15, 0, 0], [-0.04, 0.05, 0], 0.016, 4), strut(lamp, 0.016, [-0.04, 0.05, 0], [0.05, -0.04, 0], 0.016, 4), strut(lamp, 0.016, [0.05, -0.04, 0], [0.15, 0.02, 0], 0.016, 4)));
  const wave = glow(light, 0.6);
  const halo = moving(g, 1.5, hoop(wave, 0.36, 0.014, 0, 0, 0, 26));
  return {
    detail: g,
    height: 1.84,
    animate: (t) => {
      tines.scale.x = 1 + 0.03 * Math.sin(t * 22);
      sparks.forEach((spark, i) => {
        const p = (t * 0.55 + i / sparks.length) % 1;
        spark.position.y = 0.84 + p * 0.72;
        spark.scale.y = i % 2 ? -1 : 1;
      });
      const p = (t * 0.7) % 1;
      halo.scale.set(0.7 + p * 0.8, 1, 0.7 + p * 0.8);
      wave.opacity = 0.7 * (1 - p);
    },
  };
};

/** Clepsidra: nisipul de lumină curge, apoi tot vasul se răstoarnă și o ia de la capăt. */
const echoHourglass: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const CENTER = 0.8;
  still(
    g,
    box(PLUM, 1.04, 0.1, 0.62),
    box(PEARL, 0.8, 0.06, 0.4, 0, 0.1),
    ...[-0.46, 0.46].flatMap((x) => [tube(SILVER, 0.05, 0.075, 0.72, x, 0.1, 0, 6), ball(AMETHYST, 0.095, x, CENTER, 0)]),
    box(lamp, 0.6, 0.03, 0.02, 0, 0.115, 0.205),
  );
  const vessel = moving(
    g,
    CENTER,
    tube(PLUM, 0.34, 0.34, 0.07, 0, 0.42, 0, 6),
    tube(PLUM, 0.34, 0.34, 0.07, 0, -0.49, 0, 6),
    turned(ring(AMETHYST, 0.34, 0.026, 0, 0.42, 0, 6), Math.PI / 2, 0, Math.PI / 6),
    turned(ring(AMETHYST, 0.34, 0.026, 0, -0.42, 0, 6), Math.PI / 2, 0, Math.PI / 6),
    ...around(3, 0.29, Math.PI).map(({ x, z }) => tube(PEARL, 0.022, 0.022, 0.84, x, -0.42, z, 6)),
    strut(SILVER, 0.03, [-0.44, 0, 0], [-0.27, 0, 0]),
    strut(SILVER, 0.03, [0.27, 0, 0], [0.44, 0, 0]),
    hoop(SILVER, 0.27, 0.02, 0, 0),
  );
  // Nisipul: conul de sus scade spre gât, cel de jos crește de pe fund.
  const top = moving(vessel, 0.02, tube(lamp, 0.2, 0.02, 0.32, 0, 0, 0, 10));
  const bottom = moving(vessel, -0.41, tube(lamp, 0.02, 0.2, 0.32, 0, 0, 0, 10));
  const stream = moving(vessel, -0.4, tube(lamp, 0.012, 0.012, 0.42, 0, 0, 0, 5));
  const pane = glass('#e2ccff', 0.32);
  still(vessel, tube(pane, 0.25, 0.035, 0.41, 0, 0.01, 0, 12), tube(pane, 0.035, 0.25, 0.41, 0, -0.42, 0, 12));
  return {
    detail: g,
    height: 1.36,
    animate: (t) => {
      const p = (t / 7) % 1;
      const run = Math.min(p / 0.86, 1);
      const turn = Math.max((p - 0.86) / 0.14, 0);
      // Forma e simetrică: după răsturnare, plinul e din nou sus.
      vessel.rotation.x = Math.PI * turn * turn * (3 - 2 * turn);
      const left = Math.max(Math.cbrt(1 - run), 0.02);
      const right = Math.max(Math.cbrt(run), 0.02);
      top.scale.set(left, left, left);
      bottom.scale.set(1, right, 1);
      stream.visible = run < 1;
    },
  };
};

/** Coroana eclipsei: o lună neagră în fața unei lumini, deasupra unei coroane de ametist. */
const eclipseCrown: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    tube(PLUM, 0.48, 0.54, 0.1, 0, 0, 0, 8),
    tube(PEARL, 0.36, 0.42, 0.1, 0, 0.1, 0, 8),
    tube(SILVER, 0.33, 0.27, 0.12, 0, 0.2, 0, 12),
    hoop(lamp, 0.33, 0.02, 0, 0.3),
    ...around(8, 0.33).flatMap(({ x, z }, i) => point(x, 0.28, z, i % 2 ? 0.22 : 0.34, 0.35, i % 2 ? LILAC : AMETHYST)),
  );
  const moon = moving(g, 0.98, ball(NIGHT, 0.27, 0, 0, 0, 2));
  const corona = moving(
    g,
    0.98,
    ring(lamp, 0.285, 0.03, 0, 0, -0.02, 30),
    ...Array.from({ length: 12 }, (_, i) => {
      const angle = (i / 12) * Math.PI * 2;
      const far = i % 3 === 0 ? 0.52 : 0.41;
      return strut(lamp, 0.032, [Math.cos(angle) * 0.29, Math.sin(angle) * 0.29, -0.03], [Math.cos(angle) * far, Math.sin(angle) * far, -0.03], 0.002, 4);
    }),
  );
  // Marginea soarelui care scapă pe lângă lună.
  const pearl = moving(g, 0.98, ball(glow('#ffffff'), 0.055, 0.29, 0, 0.03), ball(glow(light, 0.45), 0.1, 0.29, 0, 0.02));
  return {
    detail: g,
    height: 1.46,
    animate: (t) => {
      const lift = 0.98 + 0.02 * Math.sin(t * 1.2);
      moon.position.y = corona.position.y = pearl.position.y = lift;
      corona.rotation.z = t * 0.2;
      corona.scale.setScalar(1 + 0.035 * Math.sin(t * 3));
      pearl.rotation.z = 0.8 - t * 0.6;
    },
  };
};

/** Poarta golului: o ramă de ametist crescută din stâncă, cu o gaură neagră în mijlocul vârtejului. */
const voidGate: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.84;
  still(
    g,
    box(PLUM, 1.1, 0.09, 0.62),
    box(PEARL, 0.78, 0.08, 0.44, 0, 0.09),
    box(PLUM, 0.46, 0.14, 0.2, 0, 0.17),
    turned(ring(PLUM, 0.5, 0.075, 0, Y, 0, 6), 0, 0, Math.PI / 6),
    turned(ring(lamp, 0.445, 0.016, 0, Y, 0.05, 6), 0, 0, Math.PI / 6),
    ...[-1, 1].flatMap((side) => [
      ...point(side * 0.46, 0.06, 0.02, 0.82, 0.22),
      ...point(side * 0.54, 0.06, 0.16, 0.46, 0.28, LILAC),
      ...point(side * 0.4, 0.06, 0.2, 0.28, 0.1),
      ...point(side * 0.5, 0.06, -0.18, 0.58, 0.2),
    ]),
    gem(AMETHYST, 0.09, 0.32, 0, Y + 0.46),
  );
  const shards = moving(
    g,
    Y,
    ...Array.from({ length: 6 }, (_, i) => {
      const angle = (i / 6) * Math.PI * 2;
      return gem(i % 2 ? LILAC : lamp, 0.035, 0.13, Math.cos(angle) * 0.62, Math.sin(angle) * 0.62 - 0.065);
    }),
  );
  const sky = horizon(light, 0.43, Y);
  const hole = part(new CircleGeometry(0.17, 24), new MeshBasicMaterial({ color: '#04010a', side: DoubleSide }), 0, Y, 0.012);
  const rim = moving(g, Y, ring(glow('#ff9af0'), 0.175, 0.014, 0, 0, 0.012, 26));
  g.add(sky, hole);
  return {
    detail: g,
    height: 1.64,
    animate: (t) => {
      shards.rotation.z = t * 0.35;
      sky.rotation.z = -t * 1.4;
      rim.scale.setScalar(1 + 0.05 * Math.sin(t * 3));
    },
  };
};

export const VIOLET: readonly Builder[] = [geodeCracker, prismCrucible, aetherFountain, plasmaOrchid, resonanceFork, echoHourglass, eclipseCrown, voidGate];
