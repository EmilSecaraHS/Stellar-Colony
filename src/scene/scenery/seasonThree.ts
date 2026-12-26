// Fundalurile sezonului 3: ce se întâmplă la orizont, pe cer și în aer pe planetele vii, sectoarele 12–18. În stânga
// planetei mari crește Copacul-lume, deci acolo nu plutește nimic mare.
import { Group, type Mesh, type MeshLambertMaterial } from 'three';
import { around, ball, box, cone, dome, gem, glass, glow, hoop, leaf, mosaic, moving, petal, ring, solid, squash, still, strut, tube, turned } from '../parts';
import { bar, beat, chain, flock, glimmer, light, lobe, piece, puffs, trail, wing, type Make, type SceneryLook } from './kit';
import { shootingStar } from './seasonOne';

const TAU = Math.PI * 2;

/** Un copac: trunchiul și câteva moațe de frunze. */
const treeParts = (trunk: MeshLambertMaterial, crown: MeshLambertMaterial, x: number, y: number, z: number, size: number): Mesh[] => [
  strut(trunk, 0.1 * size, [x, y, z], [x + 0.05 * size, y + 0.75 * size, z], 0.06 * size, 6),
  ball(crown, 0.42 * size, x + 0.05 * size, y + 0.95 * size, z, 0),
  ball(crown, 0.3 * size, x + 0.38 * size, y + 0.75 * size, z + 0.08 * size, 0),
  ball(crown, 0.28 * size, x - 0.28 * size, y + 0.78 * size, z + 0.1 * size, 0),
];

/** O floare cu fața spre `lean` (0 = în sus): petale în jurul unui miez. */
const blossomParts = (petals: MeshLambertMaterial, heart: MeshLambertMaterial, r: number, count: number, x = 0, y = 0, z = 0): Mesh[] => [
  ...around(count, r).map(({ x: dx, z: dy }) => petal(petals, [x + dx * 0.25, y + dy * 0.25, z], [x + dx, y + dy, z + 0.06 * r], r * 0.55)),
  squash(ball(heart, r * 0.32, x, y, z + 0.05 * r, 1), 1),
];

// ---------- 12 · Jungle Moon ----------

const LEAF = solid('#3f9a3c');
const LEAF2 = solid('#7cc24a');
const LEAF3 = solid('#1f6a3a');
const TRUNK = solid('#7a5534');
const MOSS = solid('#8a9a6a');
const RUIN = solid('#a8a888');
const RUIN2 = solid('#7c8268');
const ORCHID = solid('#ff7ac0');

/** Un templu în trepte, năpădit de liane, cu o lumină verde înăuntru. */
const jungleTemple: Make = () =>
  piece((root) => {
    mosaic(
      root,
      0,
      ...[0, 1, 2, 3].map((i) => box(i % 2 ? RUIN2 : RUIN, 2.7 - i * 0.56, 0.46, 2.3 - i * 0.48, 0, -0.1 + i * 0.44, -0.1)),
      box(RUIN, 0.9, 0.6, 0.8, 0, 1.7, -0.1),
      box(MOSS, 1.1, 0.12, 1, 0, 2.28, -0.1),
      ...[0, 1, 2, 3, 4, 5].map((i) => box(solid('#c8c4a0'), 0.62, 0.3, 0.3, 0, -0.1 + i * 0.27, 1.3 - i * 0.19)),
      ...[-1.15, -0.7, 0.75, 1.2].map((x, i) => strut(LEAF, 0.05, [x, 1.25 - (i % 2) * 0.3, 0.95 - Math.abs(x) * 0.12], [x * 1.05, 0.05, 1.18], 0.03, 5)),
      ...[-0.9, 1].map((x) => ball(LEAF2, 0.24, x, 0.85, 0.75, 0)),
      ...treeParts(TRUNK, LEAF, -1.45, -0.1, 0.65, 1.15),
      ...treeParts(TRUNK, LEAF3, 1.5, -0.1, 0.35, 1.35),
      ...blossomParts(ORCHID, solid('#ffe07a'), 0.2, 5, 0.72, 1.4, 0.62),
    );
    still(root, box(glow('#c8ff8a'), 0.34, 0.4, 0.03, 0, 1.72, 0.32));
    const halo = light('#a8ff7a', 1.5, 0, 1.95, 0.5, 0.6);
    root.add(halo);
    return (time) => glimmer(halo, 0.3, 0.8, beat(time, 3.4));
  });

/** O stâncă din care cade o cascadă. */
const waterfall: Make = () =>
  piece((root) => {
    mosaic(root, 0, ...[-0.85, 0.85].map((x) => strut(RUIN2, 0.55, [x, -0.1, -0.3], [x * 0.9, 1.9, -0.45], 0.4, 6)), box(RUIN2, 1.3, 1.7, 0.6, 0, -0.1, -0.55), box(MOSS, 1.5, 0.14, 0.7, 0, 1.58, -0.5), ball(MOSS, 0.42, -0.8, 1.95, -0.4, 0), ball(LEAF, 0.36, 0.85, 1.95, -0.4, 0), ...treeParts(TRUNK, LEAF2, -0.95, 1.8, -0.4, 0.8), ...around(8, 1.05).map(({ x, z }, i) => ball(i % 2 ? RUIN : RUIN2, 0.2, x, 0, 0.55 + z * 0.55, 0)), ...[-1.3, 1.35].flatMap((x) => around(4, 0.4).map(({ x: dx, z }) => leaf(LEAF, [x, 0, 0.7], [x + dx, 0.45, 0.7 + z], 0.2))));
    const pool = tube(solid('#3fb8c8', '#1f8a9a', 0.35), 0.95, 0.95, 0.06, 0, 0, 0.55, 14);
    pool.scale.z = 0.62;
    root.add(pool);
    const water = [glass('#c8fbff', 0.75), glass('#8fe8f4', 0.6)];
    const streams = [-0.32, -0.08, 0.16, 0.36].map((x, i) => {
      const stream = box(water[i % 2], 0.26, 1.72, 0.06, x, 0, -0.2 + (i % 2) * 0.05);
      root.add(stream);
      return stream;
    });
    const foam = puffs({ count: 34, colors: ['#ffffff', '#c8f8ff'], size: 0.3, seconds: 1.5, opacity: 0.7, move: (at, life, a, b) => at.set((a - 0.5) * 1.1, b < 0.6 ? 0.05 + life * 0.55 : 1.7 - life * 1.6, -0.1 + (b < 0.6 ? life * 0.6 : 0)) });
    root.add(foam.points);
    return (time) => {
      streams.forEach((stream, i) => (stream.scale.x = 0.85 + 0.25 * Math.sin(time * 4 + i * 1.9)));
      foam.animate(time);
    };
  });

/** Insule de junglă care plutesc, cu cascade ce se pierd în gol. */
const floatingJungle: Make = () =>
  piece((root) => {
    mosaic(root, 0, cone(RUIN2, 1.7, -2, 0, 0.05, 0, 8), tube(LEAF, 1.75, 1.6, 0.26, 0, 0, 0, 9), ...treeParts(TRUNK, LEAF2, -0.7, 0.2, 0.2, 1.4), ...treeParts(TRUNK, LEAF, 0.6, 0.2, -0.3, 1.8), ...treeParts(TRUNK, LEAF3, 0.1, 0.2, 0.7, 1), ...[-1.2, -0.4, 1.3].map((x, i) => strut(LEAF, 0.045, [x, 0.1, 0.9], [x * 1.02, -1 - i * 0.3, 0.8], 0.02, 4)));
    root.add(box(glass('#c8fbff', 0.6), 0.36, 2.5, 0.06, 0.75, -2.35, 1.35));
    const mist = puffs({ count: 16, colors: ['#e8ffff', '#a8ecf0'], size: 0.55, seconds: 3, opacity: 0.5, move: (at, life, a, b) => at.set(0.75 + (a - 0.5) * (0.3 + life), -1.2 - life * 1.8, 1.35 + (b - 0.5) * 0.4) });
    root.add(mist.points);
    return mist.animate;
  });

/** Un stol de papagali. */
const parrots: Make = () => {
  const m = solid('#ffffff');
  return flock({
    body: [bar(m, 0.1, 0.15, 0.5, 0.1, 0, 0, 6), ball(m, 0.15, 0.42, 0.08, 0, 0), cone(solid('#3a3430'), 0.06, 0.16, 0.56, -0.04, 0, 4), petal(m, [-0.1, 0, 0], [-1.05, -0.05, 0], 0.17), petal(solid('#ffe05a'), [-0.1, 0, 0.04], [-0.9, -0.1, 0.12], 0.12)],
    wings: [wing(m, 0.85, 0.42, 0.25, 0.03), wing(solid('#ffd84a'), 0.62, 0.2, 0.15, 0.035, -0.12)],
    tints: ['#ff4a3c', '#2f9aff', '#38c85a', '#ff8a2a', '#c05aff'],
    count: 9,
    spread: [7, 2.4, 3],
    flap: 1.9,
    lift: 0.75,
    size: [0.62, 0.95],
    drift: 0.6,
  });
};

/** O reptilă zburătoare cât o navă. */
const pterosaur: Make = () => {
  const [a, b] = [solid('#5a8a5a'), solid('#c8d88a')];
  return flock({
    body: [bar(a, 0.12, 0.2, 0.9, 0, 0, 0, 6), strut(a, 0.1, [0.4, 0.02, 0], [0.8, 0.22, 0], 0.09), bar(b, 0.02, 0.11, 0.75, 1.15, 0.2, 0, 5), strut(solid('#ff7a4a'), 0.07, [0.75, 0.28, 0], [0.3, 0.6, 0], 0.01, 4), strut(a, 0.05, [-0.4, 0, 0], [-0.95, -0.05, 0], 0.01, 4)],
    wings: [wing(b, 2.1, 0.75, 0.55, 0.025), wing(a, 2.2, 0.14, 0.4, 0.05, 0.3)],
    count: 1,
    spread: [0, 0, 0],
    flap: 0.32,
    lift: 0.45,
    size: [1, 1],
  });
};

// ---------- 13 · Coral Deep ----------

const CORAL = solid('#ff6f61');
const CORAL2 = solid('#ffa08c');
const LAGOON = solid('#2f9ab4');
const PEARLY = solid('#fff2e4', '#ffd8c8', 0.25);
const WRECK = solid('#7a5a44');
const WRECK2 = solid('#5a4236');
const PURPLE = solid('#b07aff');

const coralParts = (m: MeshLambertMaterial, x: number, z: number, size: number): Mesh[] =>
  [0, 1, 2, 3].map((i) => strut(m, 0.11 * size, [x, -0.1, z], [x + Math.sin(i * 1.9) * 0.45 * size, (0.7 + (i % 3) * 0.28) * size, z + Math.cos(i * 1.9) * 0.35 * size], 0.05 * size, 5));

/** O corabie scufundată, în care s-au mutat coralii. */
const sunkenGalleon: Make = () =>
  piece((root) => {
    const ship = new Group();
    ship.position.set(0, 0.55, 0);
    ship.rotation.set(-0.1, 0.25, -0.22);
    ship.scale.setScalar(1.15);
    root.add(ship);
    mosaic(
      ship,
      0,
      bar(WRECK, 0.08, 0.46, 0.8, 1.05, 0, 0, 7),
      bar(WRECK2, 0.46, 0.5, 0.5, 0.42, 0, 0, 7),
      ...[0.05, -0.25, -0.55].map((x) => turned(ring(WRECK, 0.47, 0.05, x, 0.02, 0, 9), 0, Math.PI / 2, 0)),
      bar(WRECK2, 0.5, 0.46, 0.6, -0.95, 0, 0, 7),
      box(WRECK, 0.62, 0.5, 0.8, -1, 0.25),
      strut(WRECK, 0.05, [0.5, 0.3, 0], [0.55, 1.85, 0.1]),
      strut(WRECK, 0.05, [-0.6, 0.3, 0], [-0.5, 1.15, 0]),
      strut(WRECK2, 0.035, [0.53, 1.3, -0.6], [0.53, 1.35, 0.7]),
      petal(solid('#c8d8d0'), [0.56, 1.3, 0.55], [0.6, 0.6, 0.35], 0.5),
    );
    mosaic(root, 0, ...coralParts(CORAL, -1.35, 0.6, 1.1), ...coralParts(PURPLE, 1.35, 0.55, 0.9), ...coralParts(CORAL2, 0.3, 1.1, 0.75), ball(LAGOON, 0.3, 0.9, 0, 1, 0), gem(solid('#ffd24a', '#c88a1c', 0.3), 0.14, 0.24, -0.35, 0, 1.15), gem(solid('#ffd24a', '#c88a1c', 0.3), 0.1, 0.2, -0.6, 0, 1.25));
    const lamp = light('#7affe0', 1, -1.05, 1, 0.55, 0.5);
    root.add(lamp);
    const bubbles = puffs({ count: 18, colors: ['#ffffff', '#b8f4ff'], size: 0.13, seconds: 4, opacity: 0.9, move: (at, life, a, b) => at.set(-0.1 + Math.floor(a * 3) * 0.5 - 0.5 + Math.sin(life * 14 + b * 6) * 0.08, 0.8 + life * 2.4, 0.2) });
    root.add(bubbles.points);
    return (time) => {
      bubbles.animate(time);
      glimmer(lamp, 0.15, 0.7, beat(time, 4.5));
    };
  });

/** O scoică uriașă care se deschide și își arată perla. */
const giantClam: Make = () =>
  piece((root) => {
    const shell = (up: number) => Array.from({ length: 7 }, (_, i) => {
      const angle = -1.2 + i * 0.4;
      return strut(i % 2 ? CORAL2 : PEARLY, 0.16, [0, 0, 0], [Math.sin(angle) * 1.2, up * 0.34, Math.cos(angle) * 1.2], 0.3, 6);
    });
    const lower = mosaic(root, 0.18, ...shell(0.35));
    lower.position.z = -0.6;
    const upper = mosaic(root, 0.34, ...shell(1));
    upper.position.z = -0.6;
    const pearl = ball(PEARLY, 0.3, 0, 0.5, 0.05, 2);
    root.add(pearl);
    const halo = light('#fff0e0', 1.9, 0, 0.55, 0.2, 0.6);
    root.add(halo);
    mosaic(root, 0, ...coralParts(CORAL, -1.35, -0.2, 0.9), ...coralParts(PURPLE, 1.4, -0.1, 1.1), ball(LAGOON, 0.26, 1, -0.02, 0.9, 0), ball(LAGOON, 0.2, -1, -0.02, 0.85, 0));
    return (time) => {
      const open = 0.25 + 0.75 * beat(time, 9) ** 0.6;
      upper.rotation.x = -open * 0.8;
      glimmer(halo, 0, 0.75, open);
    };
  });

/** Alge înalte care se leagănă în curent. */
const kelpGrove: Make = () =>
  piece((root) => {
    mosaic(root, 0, ball(LAGOON, 0.5, -0.4, -0.1, 0.2, 0), ball(LAGOON, 0.36, 0.6, -0.1, -0.2, 0), ...coralParts(CORAL, 0.1, 0.7, 0.7), ...coralParts(CORAL2, 1, 0.4, 0.8));
    const stalks = [
      [-0.9, 0, 1],
      [-0.2, -0.3, 1.2],
      [0.55, 0.1, 0.95],
    ].map(([x, z, size]) => {
      const stalk = chain(5, 0.5, (i) => petal(i % 2 ? solid('#3fae7a') : solid('#2a8a6a'), [0, -0.05, 0], [0, 0.72, 0], 0.3 - i * 0.03, 0.03));
      stalk.base.position.set(x, 0, z);
      stalk.base.scale.setScalar(size);
      root.add(stalk.base);
      return stalk;
    });
    return (time) => stalks.forEach((stalk, k) => stalk.bend((i) => [Math.sin(time * 0.6 + k - i * 0.5) * 0.08, Math.sin(time * 0.8 + k * 1.4 - i * 0.6) * 0.2]));
  });

/** O meduză: clopotul pulsează, iar tentaculele rămân în urmă. */
const jellyfish =
  (color: string, shine: string): Make =>
  () =>
    piece((root) => {
      const skin = glass(color, 0.62);
      skin.emissive.set(shine);
      skin.emissiveIntensity = 0.5;
      const bell = new Group();
      still(bell, dome(skin, 1, 0, 0, 0), ...around(10, 0.92).map(({ x, z }) => ball(skin, 0.16, x, 0, z, 0)));
      root.add(bell);
      const arms = around(5, 0.5).map(({ x, z }, k) => {
        const arm = moving(root, 0, ...[0, 1, 2, 3].map((i) => strut(skin, 0.09 - i * 0.018, [x + Math.sin(i * 1.4 + k) * 0.12, -i * 0.6, z], [x + Math.sin((i + 1) * 1.4 + k) * 0.12, -(i + 1) * 0.6, z], 0.07 - i * 0.018, 5)));
        return arm;
      });
      const halo = light(shine, 3.4, 0, 0.2, 0, 0.5);
      root.add(halo);
      return (time) => {
        const push = Math.sin(time * 1.3);
        bell.scale.set(1 - push * 0.12, 1 + push * 0.14, 1 - push * 0.12);
        arms.forEach((arm, k) => {
          arm.rotation.set(Math.sin(time * 0.9 + k) * 0.12, 0, Math.cos(time * 0.8 + k * 1.3) * 0.12);
          arm.scale.y = 1 + push * 0.1;
        });
        root.children.forEach((child) => (child.position.y = Math.sin(time * 1.3 - 0.9) * 0.16 + (child === halo ? 0.2 : 0)));
        glimmer(halo, 0.3, 0.6, 0.5 + push * 0.5);
      };
    });

/** O balenă care înoată printre stele, cu puiul ei. */
const whale: Make = () => {
  const [a, b] = [solid('#3f7ab8'), solid('#dff0f8')];
  return flock({
    body: [
      bar(a, 0.34, 0.6, 0.8, 0.95, 0.04, 0, 9),
      ball(a, 0.36, 1.35, 0.03, 0, 1),
      bar(a, 0.6, 0.5, 0.8, 0.15, 0, 0, 9),
      bar(a, 0.5, 0.16, 1.2, -0.85, 0.02, 0, 9),
      bar(b, 0.24, 0.44, 1.5, 0.55, -0.24, 0, 9),
      strut(a, 0.14, [-1.4, 0.02, 0], [-1.8, 0.12, 0], 0.08),
      leaf(a, [-1.7, 0.1, 0], [-2.2, 0.22, 0.75], 0.44, 0.05),
      leaf(a, [-1.7, 0.1, 0], [-2.2, 0.22, -0.75], 0.44, 0.05),
      ball(solid('#12233a'), 0.05, 1.18, 0.06, 0.4, 0),
      ball(solid('#12233a'), 0.05, 1.18, 0.06, -0.4, 0),
    ],
    wings: [wing(a, 1.05, 0.42, 0.45, 0.05, 0.5)],
    count: 2,
    spread: [2.4, 1, 1],
    flap: 0.22,
    lift: 0.4,
    size: [0.42, 1],
    vee: true,
  });
};

/** Un banc de pești. */
const fishSchool: Make = () => {
  const m = solid('#ffffff');
  return flock({
    body: [bar(m, 0.04, 0.22, 0.34, 0.24, 0, 0, 6), bar(m, 0.22, 0.05, 0.42, -0.14, 0, 0, 6), petal(m, [-0.3, 0, 0], [-0.62, 0.2, 0], 0.18, 0.02), petal(m, [-0.3, 0, 0], [-0.62, -0.2, 0], 0.18, 0.02), ball(solid('#12233a'), 0.045, 0.24, 0.05, 0.13, 0)],
    wings: [wing(m, 0.26, 0.16, 0.12, 0.02)],
    tints: ['#ff7a6a', '#ffd06a', '#6ae0f0', '#ff9ac8', '#ffffff'],
    count: 22,
    spread: [8, 3, 3],
    flap: 1.4,
    lift: 0.4,
    size: [0.6, 1.1],
    drift: 0.5,
  });
};

// ---------- 14 · Mushroom Hollow ----------

const CAP = solid('#e0562c');
const CAP2 = solid('#ff9a4a');
const STEM = solid('#f6e4c4');
const TURQ = solid('#3fb0a4', '#1f8a80', 0.3);
const WOODEN = solid('#7a4a30');

/** O ciupercă: piciorul, pălăria și petele ei. */
const toadstool = (cap: MeshLambertMaterial, x: number, y: number, z: number, size: number): Mesh[] => [
  tube(STEM, 0.2 * size, 0.28 * size, 0.95 * size, x, y, z, 9),
  hoop(STEM, 0.26 * size, 0.05 * size, x, y + 0.72 * size, z, 12),
  squash(dome(cap, 0.75 * size, x, y + 0.86 * size, z), 0.72),
  tube(STEM, 0.72 * size, 0.4 * size, 0.09 * size, x, y + 0.79 * size, z, 12),
  ...around(5, 0.46 * size, 0.3).map(({ x: dx, z: dz }) => squash(ball(STEM, 0.12 * size, x + dx, y + 1.26 * size, z + dz, 0), 0.6)),
];

/** O casă într-o ciupercă, cu lumina aprinsă și fum pe horn. */
const mushroomHouse: Make = () =>
  piece((root) => {
    mosaic(
      root,
      0,
      tube(STEM, 0.62, 0.82, 1.25, -0.1, -0.1, 0, 11),
      squash(dome(CAP, 1.5, -0.1, 1.05, 0), 0.78),
      tube(solid('#e8cfa4'), 1.45, 0.75, 0.14, -0.1, 0.95, 0, 14),
      ...around(6, 0.98, 0.35).map(({ x, z }, i) => squash(ball(STEM, 0.2 + (i % 2) * 0.06, x - 0.1, 1.86, z, 1), 0.5)),
      ball(STEM, 0.24, -0.1, 2.16, 0, 1),
      box(WOODEN, 0.42, 0.66, 0.1, -0.1, -0.08, 0.74),
      ball(solid('#ffd24a'), 0.04, 0.02, 0.22, 0.82, 0),
      tube(WOODEN, 0.12, 0.14, 0.6, 0.65, 1.75, -0.3, 7),
      ...[0, 1, 2, 3].map((i) => squash(ball(solid('#b89a78'), 0.16, 0.05 + Math.sin(i) * 0.12, -0.04, 1.05 + i * 0.26, 0), 0.4)),
      ...toadstool(CAP2, 1.35, -0.1, 0.55, 0.72),
      ...toadstool(TURQ, -1.45, -0.1, 0.5, 0.6),
    );
    const window = glow('#ffd98a');
    still(root, turned(tube(window, 0.15, 0.15, 0.04, 0.42, 0.55, 0.62, 10), Math.PI / 2, 0, -0.6), turned(tube(window, 0.13, 0.13, 0.04, -0.6, 0.6, 0.62, 10), Math.PI / 2, 0, 0.6));
    const lamp = light('#ffc870', 1.5, -0.1, 0.6, 1, 0.45);
    root.add(lamp);
    const smoke = puffs({ count: 12, colors: ['#e8d8c8', '#c8b4a4'], size: 0.4, seconds: 5, opacity: 0.45, move: (at, life, a, b) => at.set(0.65 + life * 0.6 + (a - 0.5) * 0.2, 2.35 + life * 1.4, -0.3 + (b - 0.5) * life * 0.4) });
    root.add(smoke.points);
    return (time) => {
      smoke.animate(time);
      glimmer(lamp, 0.35, 0.55, beat(time, 3.7));
    };
  });

/** Un cerc de ciuperci care saltă pe rând și împrăștie spori. */
const fairyRing: Make = () =>
  piece((root) => {
    mosaic(root, 0, tube(solid('#5a7a4a'), 1.7, 1.8, 0.14, 0, -0.12, 0, 14), ...around(9, 1.62, 0.3).map(({ x, z }) => ball(solid('#6a8a52'), 0.16, x, 0, z, 0)));
    const dancers = around(6, 1.1).map(({ x, z }, i) => {
      const dancer = mosaic(root, 0, ...toadstool([CAP, CAP2, TURQ][i % 3], 0, 0, 0, 0.85 + (i % 2) * 0.25));
      dancer.position.set(x, 0, z);
      return dancer;
    });
    const halo = light('#7ff0dc', 2.4, 0, 0.5, 0, 0.4);
    root.add(halo);
    const spores = puffs({ count: 30, colors: ['#ffd08a', '#8ff0e0', '#fff0c8'], size: 0.12, seconds: 3.6, opacity: 1, light: true, move: (at, life, a, b) => at.set(Math.sin(a * TAU + life * 1.5) * 1.1, 0.7 + life * 1.8, Math.cos(a * TAU + life * 1.5) * 1.1 * (0.4 + b * 0.6)) });
    root.add(spores.points);
    return (time) => {
      dancers.forEach((dancer, i) => {
        const hop = Math.max(0, Math.sin(time * 2.4 - i * (TAU / 6)));
        dancer.position.y = hop * 0.34;
        dancer.scale.set(1 + 0.08 * (1 - hop), 0.92 + hop * 0.14, 1 + 0.08 * (1 - hop));
      });
      glimmer(halo, 0.25, 0.5, beat(time, 3));
      spores.animate(time);
    };
  });

/** Baloane-ciupercă, cu coșuri. */
const mushroomBalloons: Make = () =>
  piece((root) => {
    const fleet = [
      [1.6, 0.3, 0, 1, CAP],
      [-0.9, -0.7, 0.8, 0.72, TURQ],
      [-2.6, 0.8, -0.6, 0.6, CAP2],
    ].map(([x, y, z, size, cap]) => {
      const balloon = mosaic(
        root,
        0,
        squash(dome(cap as MeshLambertMaterial, 1.1, 0, 0.3, 0), 0.95),
        tube(STEM, 1.05, 0.35, 0.3, 0, 0.02, 0, 12),
        ...around(5, 0.72, 0.3).map(({ x: dx, z: dz }) => squash(ball(STEM, 0.17, dx, 1, dz, 0), 0.6)),
        ...around(4, 0.3, 0.8).map(({ x: dx, z: dz }) => strut(WOODEN, 0.02, [dx, 0.05, dz], [dx * 0.8, -0.75, dz * 0.8])),
        box(WOODEN, 0.48, 0.34, 0.48, 0, -1.1, 0),
        hoop(solid('#c88a4a'), 0.3, 0.04, 0, -0.77, 0, 8),
      );
      balloon.position.set(x as number, y as number, z as number);
      balloon.scale.setScalar(size as number);
      const lamp = light('#ffc870', 0.9, 0, -0.6, 0.1, 0.8);
      balloon.add(lamp);
      return { balloon, y: y as number };
    });
    return (time) =>
      fleet.forEach(({ balloon, y }, i) => {
        balloon.position.y = y + Math.sin(time * 0.6 + i * 2) * 0.18;
        balloon.rotation.z = Math.sin(time * 0.8 + i) * 0.07;
      });
  });

/** O insulă de ciuperci care plutește. */
const sporeIsle: Make = () =>
  piece((root) => {
    mosaic(root, 0, cone(solid('#5a3a2c'), 1.5, -1.6, 0, 0, 0, 8), tube(solid('#6a8a52'), 1.55, 1.45, 0.2, 0, -0.02, 0, 9), ...toadstool(CAP, -0.35, 0.15, 0, 1.7), ...toadstool(CAP2, 0.85, 0.15, 0.3, 0.95), ...toadstool(TURQ, 0.2, 0.15, 0.85, 0.7));
    const spores = puffs({ count: 18, colors: ['#ffd08a', '#fff0c8'], size: 0.16, seconds: 5, opacity: 0.9, light: true, move: (at, life, a, b) => at.set((a - 0.5) * 2.4, 1.3 - life * 2.6, (b - 0.5) * 2) });
    root.add(spores.points);
    return spores.animate;
  });

// ---------- 15 · Firefly Marsh ----------

const REED = solid('#4a9a5a');
const PAD = solid('#2f8a5a');
const PAD2 = solid('#58b86a');
const WETWOOD = solid('#5a4a3c');
const THATCH = solid('#9a8a4a');
const LILY = solid('#ffd0e8');
const FROG = solid('#6fd048');
const BELLY = solid('#e4f8b8');

/** O colibă pe piloni, cu felinare. */
const stiltHut: Make = () =>
  piece((root) => {
    mosaic(
      root,
      0,
      ...[-0.6, 0.6].flatMap((x) => [-0.45, 0.45].map((z) => strut(WETWOOD, 0.07, [x * 1.15, -0.15, z * 1.15], [x, 0.95, z]))),
      box(WETWOOD, 1.7, 0.1, 1.35, 0, 0.9, 0),
      box(solid('#7a6248'), 1.1, 0.72, 0.85, 0, 1, -0.1),
      cone(THATCH, 1.08, 0.95, 0, 1.68, -0.1, 6),
      strut(WETWOOD, 0.04, [0.3, -0.1, 1.2], [0.3, 0.95, 0.66]),
      strut(WETWOOD, 0.04, [0.62, -0.1, 1.2], [0.62, 0.95, 0.66]),
      ...[0, 1, 2, 3].map((i) => box(WETWOOD, 0.36, 0.04, 0.05, 0.46, 0.1 + i * 0.22, 1.12 - i * 0.12)),
      strut(WETWOOD, 0.04, [-0.78, 0.95, 0.6], [-0.78, 1.7, 0.6]),
      strut(WETWOOD, 0.03, [-0.78, 1.7, 0.6], [-1.15, 1.72, 0.7]),
      ...[-1.4, -1.2, 1.35, 1.55].map((x, i) => strut(REED, 0.03, [x, -0.1, 0.4 - (i % 2) * 0.5], [x + 0.06, 1.1 + (i % 3) * 0.25, 0.4 - (i % 2) * 0.5])),
      ...[-1.4, 1.35].map((x) => tube(WETWOOD, 0.06, 0.06, 0.26, x + 0.05, 1.05, 0.4, 6)),
      squash(ball(PAD, 0.42, -0.9, -0.05, 1.2, 0), 0.16),
      ...blossomParts(LILY, solid('#ffe07a'), 0.18, 6, -0.9, 0.08, 1.25),
    );
    still(root, box(glow('#ffe08a'), 0.24, 0.26, 0.02, -0.25, 1.24, 0.335), box(glow('#ffb85a'), 0.26, 0.5, 0.02, 0.24, 1.02, 0.335));
    const lamps = [light('#e8ff7a', 1, -1.15, 1.52, 0.7, 0.9), light('#ffd070', 1.6, 0, 1.25, 0.6, 0.45)];
    root.add(...lamps);
    return (time) => {
      lamps[0].position.x = -1.15 + Math.sin(time * 0.9) * 0.05;
      glimmer(lamps[0], 0.6, 1, beat(time, 2.7));
      glimmer(lamps[1], 0.3, 0.5, beat(time, 4.1));
    };
  });

/** O broască uriașă, pe frunza ei de nufăr: își umflă gușa și clipește. */
const giantFrog: Make = () =>
  piece((root) => {
    mosaic(root, 0, tube(PAD, 1.6, 1.5, 0.1, 0, -0.05, 0, 14), squash(hoop(PAD2, 1.58, 0.06, 0, 0.05, 0, 18), 1), ...blossomParts(LILY, solid('#ffe07a'), 0.32, 7, 1.35, 0.35, 0.7), strut(PAD2, 0.03, [1.35, 0, 0.6], [1.35, 0.32, 0.65]));
    const frog = new Group();
    frog.position.set(-0.15, 0.05, -0.05);
    frog.rotation.y = 0.15;
    root.add(frog);
    mosaic(frog, 0, squash(ball(FROG, 0.85, 0, 0.62, -0.15, 1), 0.82), squash(ball(FROG, 0.72, 0, 1.05, 0.2, 1), 0.72), ...[-1, 1].flatMap((side) => [ball(FROG, 0.24, side * 0.4, 1.5, 0.3, 1), squash(ball(FROG, 0.46, side * 0.78, 0.36, -0.15, 1), 0.8), strut(FROG, 0.13, [side * 0.42, 0.55, 0.45], [side * 0.55, 0.08, 0.72], 0.1), squash(ball(PAD2, 0.2, side * 0.58, 0.08, 0.82, 0), 0.4), squash(ball(PAD2, 0.24, side * 0.98, 0.08, 0.3, 0), 0.4)]), strut(solid('#3a7a2a'), 0.025, [-0.42, 0.98, 0.78], [0.42, 0.98, 0.78]));
    const eyes = [-0.4, 0.4].map((x) => mosaic(frog, 1.52, ball(solid('#fff6c8'), 0.17, x, 0, 0.42, 1), ball(solid('#20301a'), 0.09, x, 0, 0.55, 0)));
    const throat = mosaic(frog, 0.78, ball(BELLY, 0.42, 0, 0, 0, 1));
    throat.position.z = 0.55;
    return (time) => {
      const croak = Math.max(0, Math.sin(time * 1.1)) ** 2 * (time % 11.4 < 5.7 ? 1 : 0.25);
      throat.scale.setScalar(0.85 + croak * 0.55);
      frog.scale.y = 1 + croak * 0.03;
      const blink = time % 4.3 < 0.16 ? 0.12 : 1;
      for (const eye of eyes) eye.scale.y = blink;
    };
  });

/** Lampioane care urcă încet spre cer. */
const skyLanterns: Make = () =>
  piece((root) => {
    const paper = solid('#ffd98a', '#ffb040', 0.85);
    const paper2 = solid('#d8ff9a', '#a8e040', 0.75);
    const lanterns = Array.from({ length: 7 }, (_, i) => {
      const lantern = mosaic(root, 0, tube(i % 2 ? paper : paper2, 0.34, 0.24, 0.6, 0, -0.3, 0, 8), cone(i % 2 ? paper : paper2, 0.34, 0.16, 0, 0.3, 0, 8), hoop(WETWOOD, 0.24, 0.03, 0, -0.3, 0, 8));
      lantern.add(light(i % 2 ? '#ffc060' : '#c8ff70', 1.7, 0, -0.05, 0, 0.7));
      lantern.scale.setScalar(0.6 + ((i * 3) % 4) * 0.16);
      return { lantern, x: Math.sin(i * 2.4) * 2.8, z: Math.cos(i * 1.7), phase: i / 7 };
    });
    return (time) =>
      lanterns.forEach(({ lantern, x, z, phase }) => {
        const life = (time * 0.028 + phase) % 1;
        lantern.position.set(x + Math.sin(time * 0.4 + phase * 9) * 0.3, -2.2 + life * 5, z);
        lantern.rotation.z = Math.sin(time * 0.7 + phase * 7) * 0.12;
        lantern.visible = life > 0.02 && life < 0.98;
      });
  });

/** Libelule. */
const dragonflies: Make = () => {
  const m = solid('#ffffff');
  return flock({
    body: [ball(m, 0.13, 0.36, 0, 0, 0), bar(m, 0.12, 0.1, 0.3, 0.15, 0, 0, 6), bar(m, 0.07, 0.03, 0.95, -0.45, 0, 0, 5)],
    wings: [wing(solid('#e8fff4'), 0.85, 0.2, 0.05, 0.012, 0.18), wing(solid('#c8f4e8'), 0.75, 0.2, 0.2, 0.012, -0.02)],
    tints: ['#7affd0', '#c8ff6a', '#6ad0ff', '#ffd07a'],
    count: 8,
    spread: [7.5, 2.4, 2.6],
    flap: 5,
    lift: 0.35,
    size: [0.7, 1.1],
    drift: 0.8,
  });
};

/** Un bâtlan care trece peste mlaștină. */
const heron: Make = () => {
  const [a, b] = [solid('#c8e4e4'), solid('#4a7a8a')];
  return flock({
    body: [bar(a, 0.1, 0.18, 0.75, 0, 0, 0, 6), strut(a, 0.07, [0.35, 0.03, 0], [0.75, 0.25, 0], 0.05), ball(a, 0.1, 0.82, 0.3, 0, 0), strut(solid('#ffb84a'), 0.035, [0.88, 0.3, 0], [1.35, 0.26, 0], 0.005, 4), strut(b, 0.03, [0.78, 0.36, 0], [0.45, 0.44, 0], 0.005, 4), strut(b, 0.025, [-0.35, -0.03, 0.05], [-1.35, -0.06, 0.05]), strut(b, 0.025, [-0.35, -0.03, -0.05], [-1.35, -0.06, -0.05])],
    wings: [wing(a, 1.3, 0.6, 0.2, 0.03), wing(b, 1.55, 0.3, 0.4, 0.025, -0.18)],
    count: 2,
    spread: [1.7, 0.5, 1.3],
    flap: 0.55,
    lift: 0.5,
    size: [0.7, 1],
    vee: true,
  });
};

// ---------- 16 · Pollen Storm ----------

const HONEY = solid('#ffb81c', '#e08a00', 0.35);
const WAX = solid('#ffd76a');
const STRAW = solid('#e0a840');
const STRAW2 = solid('#b87c28');
const UMBER = solid('#6a3c14');
const SUNPETAL = solid('#ffd22e');
const STALK = solid('#7a9a3a');

/** Un stup de paie cât o casă, cu miere care picură și albine în jur. */
const strawHive: Make = () =>
  piece((root) => {
    const rows = [1.05, 1.18, 1.15, 1, 0.75, 0.42];
    mosaic(root, 0, box(UMBER, 2.5, 0.14, 1.9, 0, -0.08, 0), ...[-0.95, 0.95].flatMap((x) => [-0.6, 0.6].map((z) => box(UMBER, 0.2, 0.2, 0.2, x, -0.2, z))), ...rows.map((r, i) => hoop(i % 2 ? STRAW2 : STRAW, r - 0.18, 0.24, 0, 0.26 + i * 0.36, 0, 16)), ...rows.slice(0, 5).map((r, i) => tube(STRAW2, rows[i + 1] - 0.2, r - 0.2, 0.36, 0, 0.26 + i * 0.36, 0, 14)), ball(STRAW, 0.24, 0, 2.28, 0, 1), squash(turned(tube(UMBER, 0.3, 0.3, 0.1, 0, 0.42, 1.04, 12), Math.PI / 2, 0, 0), 1), ...[0.72, -0.5].map((x, i) => strut(HONEY, 0.11, [x, 1.15 - i * 0.2, 0.92], [x * 1.06, 0.45, 1.06], 0.15, 6)), tube(HONEY, 0.4, 0.44, 0.04, 0.78, 0.06, 1, 10));
    const bees = flock({
      body: beeBody(),
      wings: beeWings(),
      count: 7,
      spread: [3.2, 1.8, 2.4],
      flap: 7,
      lift: 0.7,
      size: [0.24, 0.34],
      drift: 0.5,
    });
    bees.root.position.set(0, 1.5, 0.5);
    root.add(bees.root);
    const drop = ball(HONEY, 0.09, 0.76, 0.5, 1.12, 1);
    root.add(drop);
    return (time) => {
      bees.animate?.(time);
      bees.root.rotation.y = -time * 0.35;
      const fall = (time * 0.45) % 1;
      drop.position.y = 0.5 - Math.max(0, fall - 0.4) * 0.75;
      drop.scale.setScalar(Math.min(fall * 3, 1));
    };
  });

const beeBody = (): Mesh[] => [bar(HONEY, 0.3, 0.32, 0.26, 0.32, 0, 0, 8), bar(UMBER, 0.33, 0.35, 0.18, 0.1, 0, 0, 8), bar(HONEY, 0.35, 0.32, 0.2, -0.09, 0, 0, 8), bar(UMBER, 0.32, 0.24, 0.18, -0.28, 0, 0, 8), bar(HONEY, 0.24, 0.04, 0.26, -0.5, 0, 0, 8), ball(UMBER, 0.25, 0.58, 0.02, 0, 1), ...[-0.1, 0.1].map((z) => strut(UMBER, 0.02, [0.68, 0.2, z], [0.88, 0.42, z * 1.8]))];
const beeWings = (): Mesh[] => [wing(solid('#fffbe8'), 0.75, 0.4, 0.2, 0.02, 0.1)];

/** Trei floarea-soarelui uriașe, care se leagănă în vânt. */
const giantSunflowers: Make = () =>
  piece((root) => {
    mosaic(root, 0, tube(STRAW2, 1.3, 1.5, 0.14, 0, -0.12, 0, 10), ball(STRAW, 0.24, 1.2, 0, 0.6, 0), ball(STRAW2, 0.18, -1.2, 0, 0.7, 0));
    const plants = [
      [-0.75, 0.1, 1.75, 0.62],
      [0.2, -0.3, 2.2, 0.74],
      [0.95, 0.25, 1.35, 0.52],
    ].map(([x, z, h, r]) => {
      const plant = new Group();
      plant.position.set(x, 0, z);
      root.add(plant);
      const head = blossomParts(SUNPETAL, UMBER, r, 14, 0, h, 0.14);
      mosaic(plant, 0, strut(STALK, 0.07, [0, -0.1, 0], [0, h, 0], 0.05), leaf(STALK, [0, h * 0.4, 0], [0.55, h * 0.55, 0.15], 0.28), leaf(STALK, [0, h * 0.55, 0], [-0.5, h * 0.7, 0.15], 0.26), ...head, turned(tube(UMBER, r * 0.42, r * 0.42, 0.1, 0, h - 0.05, 0.2, 12), Math.PI / 2, 0, 0));
      return plant;
    });
    return (time) => plants.forEach((plant, i) => plant.rotation.set(Math.sin(time * 1.1 + i) * 0.04, Math.sin(time * 0.3 + i) * 0.2, Math.sin(time * 1.5 + i * 1.3) * 0.08 - 0.05));
  });

/** Un vârtej de polen care se plimbă pe loc. */
const pollenTwister: Make = () =>
  piece((root) => {
    mosaic(root, 0, tube(STRAW, 0.8, 1.2, 0.16, 0, -0.12, 0, 10), ball(STRAW2, 0.2, 0.9, 0, 0.5, 0), ball(STRAW2, 0.16, -0.8, 0, 0.6, 0));
    const twist = puffs({
      count: 170,
      colors: ['#ffe88a', '#ffc83a', '#fff6c8', '#f0a42a'],
      size: 0.17,
      seconds: 3.2,
      opacity: 1,
      move: (at, life, a, b) => {
        const h = life * 3;
        const r = (0.1 + 0.11 * h * h) * (0.8 + b * 0.35);
        const angle = a * TAU + life * 15;
        at.set(Math.cos(angle) * r + Math.sin(h * 1.4) * 0.2, 0.05 + h, Math.sin(angle) * r);
      },
    });
    root.add(twist.points);
    return (time) => {
      twist.animate(time);
      twist.points.position.x = Math.sin(time * 0.5) * 0.3;
    };
  });

/** Un fagure care plutește, cu celule pline de miere. */
const floatingComb: Make = () =>
  piece((root) => {
    const cells: Mesh[] = [];
    const lights: Mesh[] = [];
    for (let q = -2; q <= 2; q++)
      for (let r = Math.max(-2, -q - 2); r <= Math.min(2, 2 - q); r++) {
        const [x, y] = [(q + r / 2) * 0.92, r * 0.8];
        cells.push(turned(ring(WAX, 0.46, 0.08, x, y, 0, 6), 0, 0, Math.PI / 6));
        if ((q * 3 + r * 5 + 20) % 3) lights.push(turned(tube(HONEY, 0.42, 0.42, 0.1, x, y - 0.05, 0, 6), Math.PI / 2, 0, 0));
      }
    mosaic(root, 0, ...cells, ...lights, strut(HONEY, 0.1, [0.9, -1.9, 0], [0.92, -2.6, 0], 0.03), strut(HONEY, 0.08, [-0.45, -1.95, 0], [-0.45, -2.35, 0], 0.03));
    const halo = light('#ffc040', 5, 0, 0, -0.4, 0.45);
    root.add(halo);
    return (time) => {
      root.rotation.z = Math.sin(time * 0.3) * 0.08;
      glimmer(halo, 0.3, 0.55, beat(time, 4));
    };
  });

/** Un roi de albine. */
const beeSwarm: Make = () => flock({ body: beeBody(), wings: beeWings(), count: 12, spread: [8, 2.8, 3], flap: 7, lift: 0.7, size: [0.55, 0.95], drift: 0.7 });

// ---------- 17 · Butterfly Vale ----------

const SILK = solid('#d8fff4', '#8fe8dc', 0.25);
const ROSE = solid('#ff7fbf');
const BLUSH = solid('#ffc2e0');
const TURQUOISE = solid('#3fc8bc');
const VIOLET = solid('#a88aff');
const STEMGREEN = solid('#3a9a7a');
const INK = solid('#3a2a4a');

/** O pereche de aripi de fluture (una; cealaltă e la fel). */
const butterflyWings = (a: MeshLambertMaterial, b: MeshLambertMaterial): Mesh[] => [lobe(a, 1.25, 0.85, -0.55, 0.025, 0.08), lobe(b, 0.95, 0.7, 0.55, 0.03, -0.12), lobe(solid('#ffffff'), 0.95, 0.34, -0.42, 0.045, 0.07), lobe(solid('#ffffff'), 0.65, 0.28, 0.38, 0.05, -0.12)];
const butterflyBody = (): Mesh[] => [bar(INK, 0.05, 0.08, 0.8, 0, 0, 0, 6), ball(INK, 0.1, 0.44, 0.02, 0, 0), ...[-0.06, 0.06].map((z) => strut(INK, 0.015, [0.48, 0.06, z], [0.78, 0.26, z * 3.4]))];

/** Un cocon uriaș pe o creangă; înăuntru, ceva se mișcă și luminează. */
const giantCocoon: Make = () =>
  piece((root) => {
    mosaic(root, 0, strut(STEMGREEN, 0.18, [-1.25, -0.1, -0.1], [-1.05, 1.9, -0.1], 0.13), strut(STEMGREEN, 0.13, [-1.05, 1.85, -0.1], [-0.2, 2.65, 0], 0.09), strut(STEMGREEN, 0.09, [-0.2, 2.65, 0], [0.85, 2.55, 0], 0.03), leaf(STEMGREEN, [-1.1, 1.2, 0], [-1.75, 1.6, 0.3], 0.4), leaf(TURQUOISE, [-0.6, 2.35, 0], [-1, 2.95, 0.1], 0.36), leaf(TURQUOISE, [0.7, 2.55, 0], [1.4, 2.35, 0.2], 0.4), ...blossomParts(ROSE, solid('#ffe07a'), 0.42, 6, -1.35, 0.3, 0.55), ...blossomParts(BLUSH, solid('#ffe07a'), 0.34, 6, 1.15, 0.25, 0.4), ...blossomParts(VIOLET, solid('#ffe07a'), 0.3, 6, 0.75, 0.15, 0.9));
    const cocoon = new Group();
    cocoon.position.set(0.05, 2.6, 0);
    root.add(cocoon);
    mosaic(cocoon, 0, strut(SILK, 0.05, [0, 0, 0], [0, -0.35, 0], 0.12), ...[0.3, 0.44, 0.5, 0.46, 0.34, 0.18].map((r, i) => squash(hoop(i % 2 ? SILK : BLUSH, r * 0.72, r * 0.44, 0, -0.5 - i * 0.25, 0, 12), 1)));
    const halo = light('#ff9ad8', 2.8, 0, -1.1, 0.3, 0.4);
    cocoon.add(halo);
    return (time) => {
      const stir = Math.sin(time * 0.6) > 0.5 ? Math.sin(time * 9) * 0.05 : 0;
      cocoon.rotation.z = Math.sin(time * 0.9) * 0.05 + stir;
      glimmer(halo, 0.25, 0.75, beat(time, 2.8));
    };
  });

/** O floare cât o casă, cu un fluture care își odihnește aripile pe ea. */
const flowerRest: Make = () =>
  piece((root) => {
    mosaic(root, 0, strut(STEMGREEN, 0.16, [0, -0.1, 0], [0, 1.05, 0], 0.12), leaf(STEMGREEN, [0, 0.1, 0], [1.4, 0.5, 0.3], 0.6), leaf(STEMGREEN, [0, 0.1, 0], [-1.35, 0.6, 0.35], 0.6), ...around(9, 1.3).map(({ x, z }, i) => leaf(i % 2 ? ROSE : BLUSH, [x * 0.15, 1.05, z * 0.15], [x, 1.42, z], 0.72, 0.05)), squash(ball(solid('#ffe07a'), 0.42, 0, 1.18, 0, 1), 0.5), ...blossomParts(VIOLET, solid('#ffe07a'), 0.34, 6, 1.45, 0.3, 0.9), strut(STEMGREEN, 0.03, [1.45, -0.1, 0.85], [1.45, 0.3, 0.87]));
    const guest = flock({ body: butterflyBody(), wings: butterflyWings(TURQUOISE, VIOLET), count: 1, spread: [0, 0, 0], flap: 0.3, lift: 0.6, size: [1, 1], drift: 0 });
    guest.root.position.set(0, 1.62, 0.05);
    guest.root.rotation.set(0.55, 0.5, 0.1);
    root.add(guest.root);
    const pollen = puffs({ count: 14, colors: ['#fff0a8', '#ffd0ea'], size: 0.12, seconds: 4, opacity: 1, light: true, move: (at, life, a, b) => at.set((a - 0.5) * 1.6, 1.3 + life * 1.3, (b - 0.5) * 1.6) });
    root.add(pollen.points);
    return (time) => {
      // Aripile stau mai mult ridicate, ca la un fluture care se odihnește.
      guest.animate?.(time);
      pollen.animate(time);
    };
  });

/** Un fluture uriaș, mai mult lumină decât trup. */
const spiritButterfly: Make = () =>
  piece((root) => {
    // Văzut de sus: aripile sunt deschise spre privitor, cu capul în sus și într-o parte.
    const spirit = flock({ body: butterflyBody(), wings: butterflyWings(ROSE, TURQUOISE), count: 1, spread: [0, 0, 0], flap: 0.28, lift: 0.7, size: [1.6, 1.6], drift: 0.2 });
    spirit.root.rotation.x = 1.25;
    const tilt = new Group();
    tilt.rotation.z = 1.1;
    tilt.add(spirit.root);
    root.add(tilt, light('#ff9ad8', 5, 0, 0, -0.5, 0.4));
    const dust = puffs({ count: 24, colors: ['#ffc2e8', '#a8fff0', '#ffffff'], size: 0.13, seconds: 5, opacity: 1, light: true, move: (at, life, a, b) => at.set((a - 0.5) * 3.6, 0.4 - life * 2.6, (b - 0.5) * 1.5) });
    root.add(dust.points);
    return (time) => {
      spirit.animate?.(time);
      dust.animate(time);
    };
  });

/** Un nor de fluturi. */
const butterflies: Make = () =>
  flock({ body: butterflyBody(), wings: butterflyWings(solid('#ffffff'), solid('#e8e0f0')), tints: ['#ff8fc8', '#7ff0e0', '#c0a0ff', '#ffd06a', '#8fd0ff'], count: 14, spread: [9, 3.2, 3], flap: 1.3, lift: 0.95, size: [0.5, 0.95], drift: 0.9 });

// ---------- 18 · The Great Tree ----------

const BARK = solid('#8a5c34');
const BARK2 = solid('#6a4426');
const SAP = solid('#ffc22e', '#ff9a1c', 0.5);
const CROWN = solid('#7ab83e');
const CROWN2 = solid('#b4dc5a');
const DOORWOOD = solid('#4a2e1a');

/** O rădăcină a Copacului-lume, ieșită din sol ca o poartă, cu sevă care picură. */
const rootGate: Make = () =>
  piece((root) => {
    const spots = [
      [-1.5, -0.2, 0.1],
      [-1.2, 1, 0],
      [-0.45, 1.95, -0.05],
      [0.45, 2, 0],
      [1.15, 1.15, 0.1],
      [1.5, -0.2, 0.2],
    ] as const;
    mosaic(
      root,
      0,
      ...spots.slice(1).map((to, i) => strut(i % 2 ? BARK2 : BARK, 0.36 - Math.abs(i - 2) * 0.02, spots[i], to, 0.34 - Math.abs(i - 1.5) * 0.02, 7)),
      ...spots.slice(1, 5).map(([x, y, z], i) => ball(i % 2 ? BARK : BARK2, 0.35, x, y, z, 0)),
      strut(BARK2, 0.14, [-1.2, 0.8, 0.1], [-0.55, -0.1, 0.6], 0.06),
      strut(BARK, 0.13, [1.2, 1, 0.1], [1.75, 1.75, 0.1], 0.04),
      ...[[-0.5, 2.3, 0], [0.5, 2.38, 0.05], [1.75, 1.8, 0.1], [-1.25, 1.35, 0]].flatMap(([x, y, z], i) => [ball(i % 2 ? CROWN : CROWN2, 0.3, x, y, z, 0), ball(i % 2 ? CROWN2 : CROWN, 0.2, x + 0.26, y - 0.08, z + 0.1, 0)]),
      strut(SAP, 0.07, [0.15, 1.72, 0.22], [0.15, 1.3, 0.24], 0.03),
      tube(SAP, 0.4, 0.46, 0.06, 0.15, -0.06, 0.25, 10),
    );
    const drop = ball(SAP, 0.09, 0.15, 1.3, 0.24, 1);
    const lamps = [light('#ffd060', 0.9, -0.7, 1.35, 0.3, 0.9), light('#ffd060', 0.8, 0.85, 1.2, 0.35, 0.9), light('#ffb82e', 1.5, 0.15, 0.1, 0.3, 0.5)];
    mosaic(root, 0, strut(BARK2, 0.012, [-0.7, 1.75, 0.2], [-0.7, 1.42, 0.3]), strut(BARK2, 0.012, [0.85, 1.55, 0.2], [0.85, 1.28, 0.35]));
    root.add(drop, ...lamps);
    return (time) => {
      const fall = (time * 0.4) % 1;
      drop.position.y = 1.28 - Math.max(0, fall - 0.45) ** 2 * 4.2;
      drop.scale.setScalar(Math.min(fall * 2.6, 1));
      lamps.forEach((lamp, i) => glimmer(lamp, i === 2 ? 0.3 : 0.6, i === 2 ? 0.6 : 1, beat(time, 2.6 + i * 0.7)));
    };
  });

/** Un sat într-un ciot: uși, ferestre, scări și felinare. */
const stumpVillage: Make = () =>
  piece((root) => {
    mosaic(
      root,
      0,
      tube(BARK, 0.92, 1.15, 1.5, 0, -0.1, 0, 11),
      tube(solid('#d8b070'), 0.86, 0.86, 0.05, 0, 1.38, 0, 11),
      hoop(BARK2, 0.5, 0.03, 0, 1.44, 0, 14),
      ...around(5, 1.15, 0.5).map(({ x, z }, i) => strut(i % 2 ? BARK : BARK2, 0.26, [x * 0.85, 0.35, z * 0.85], [x * 1.4, -0.15, z * 1.4], 0.1)),
      box(DOORWOOD, 0.4, 0.62, 0.1, 0.1, -0.06, 1.08),
      box(CROWN2, 0.62, 0.08, 0.34, 0.1, 0.58, 1.12),
      ...[0, 1, 2, 3, 4].map((i) => {
        const angle = 0.9 + i * 0.3;
        return turned(box(solid('#d8b070'), 0.34, 0.06, 0.24, Math.sin(angle) * 1.12, 0.12 + i * 0.26, Math.cos(angle) * 1.12), 0, angle, 0);
      }),
      strut(BARK2, 0.12, [-0.3, 1.38, -0.1], [-0.4, 2.1, -0.1], 0.08),
      ball(CROWN, 0.5, -0.42, 2.35, -0.1, 0),
      ball(CROWN2, 0.34, -0.05, 2.15, 0.1, 0),
      ball(CROWN, 0.3, -0.8, 2.1, 0.05, 0),
      box(solid('#c08a4a'), 0.42, 0.36, 0.36, 0.4, 1.4, 0.1),
      cone(solid('#e0762e'), 0.38, 0.34, 0.4, 1.76, 0.1, 4),
      ...toadstool(solid('#ff9a4a'), 1.45, -0.1, 0.6, 0.42),
    );
    const window = glow('#ffe08a');
    still(root, turned(tube(window, 0.13, 0.13, 0.04, -0.42, 0.72, 0.94, 8), Math.PI / 2, 0, 0.4), turned(tube(window, 0.11, 0.11, 0.04, 0.55, 0.95, 0.82, 8), Math.PI / 2, 0, -0.5), box(window, 0.12, 0.14, 0.02, 0.4, 1.52, 0.285));
    const lamps = [light('#ffd060', 1.7, 0, 0.75, 1.1, 0.45), light('#ffd060', 0.7, 0.42, 0.62, 1.2, 0.9)];
    root.add(...lamps);
    return (time) => lamps.forEach((lamp, i) => glimmer(lamp, 0.35 + i * 0.3, 0.55 + i * 0.4, beat(time, 3 + i)));
  });

/** Semințe cu puf, ca niște parașute, care coboară din coroană. */
const seedParachutes: Make = () =>
  piece((root) => {
    const seeds = Array.from({ length: 6 }, (_, i) => {
      const seed = mosaic(root, 0, gem(SAP, 0.13, 0.42, 0, -0.5, 0), strut(solid('#fff8dc'), 0.018, [0, -0.1, 0], [0, 0.75, 0]), ...around(8, 0.55).map(({ x, z }) => strut(solid('#fff8dc'), 0.014, [0, 0.72, 0], [x, 1.12, z])), ...around(8, 0.55).map(({ x, z }) => ball(solid('#fffdf0', '#fff0b0', 0.4), 0.08, x, 1.14, z, 0)));
      seed.scale.setScalar(0.65 + ((i * 3) % 4) * 0.18);
      return { seed, x: Math.sin(i * 2.6) * 2.9, z: Math.cos(i * 1.9), phase: i / 6 };
    });
    return (time) =>
      seeds.forEach(({ seed, x, z, phase }) => {
        const life = (time * 0.03 + phase) % 1;
        seed.position.set(x + Math.sin(time * 0.5 + phase * 9) * 0.6, 2.6 - life * 5.2, z);
        seed.rotation.set(0, time * 0.4, Math.sin(time * 0.8 + phase * 7) * 0.22);
        seed.visible = life > 0.02 && life < 0.98;
      });
  });

/** O frunză cât o navă, cu un echipaj de licurici și o pânză din petală. */
const leafShip: Make = () =>
  piece((root) => {
    mosaic(root, 0, leaf(CROWN, [-1.9, 0.1, 0], [1.9, 0.25, 0], 1.3, 0.12), strut(CROWN2, 0.05, [-1.8, 0.16, 0], [1.8, 0.33, 0]), strut(CROWN2, 0.045, [1.8, 0.25, 0], [2.35, 0.75, 0], 0.02), strut(BARK2, 0.05, [0.1, 0.2, 0], [0.15, 1.9, 0]), petal(solid('#ff9ac0'), [0.35, 0.45, 0], [0.12, 1.85, 0], 1.05), petal(solid('#ffd0e0'), [-0.25, 0.5, 0], [0.1, 1.6, 0], 0.7), ball(SAP, 0.12, 2.38, 0.78, 0, 0));
    root.add(trail(5, 0.9, '#d8ff7a', -1.6, 0.1), light('#ffd060', 1, 2.38, 0.78, 0, 0.9), light('#ffe08a', 1.4, -0.8, 0.5, 0.2, 0.6));
    // Înclinată spre privitor, ca să se vadă frunza, nu doar muchia ei.
    return (time) => root.rotation.set(0.55 + Math.sin(time * 0.6) * 0.1, 0, Math.sin(time * 0.8) * 0.07);
  });

/** Păsări aurii, în V. */
const goldenBirds: Make = () => {
  const [a, b] = [solid('#ffd86a'), solid('#fff4c8')];
  return flock({
    body: [bar(a, 0.05, 0.16, 0.55, 0.12, 0, 0, 6), bar(a, 0.16, 0.05, 0.4, -0.35, 0, 0, 6), petal(b, [-0.4, 0, 0], [-1, 0.03, 0], 0.34)],
    wings: [wing(b, 0.95, 0.4, 0.3, 0.025), wing(a, 1.1, 0.2, 0.5, 0.02, -0.12)],
    count: 9,
    spread: [0.95, 0.7, 0.85],
    flap: 0.95,
    lift: 0.6,
    size: [0.6, 1],
    vee: true,
  });
};

// ---------- fundalurile ----------

export const SEASON_THREE: readonly SceneryLook[] = [
  // 12 · Jungle Moon: templul din junglă, cascada, insule plutitoare, papagali, o reptilă zburătoare.
  {
    land: [jungleTemple, waterfall],
    hang: [
      { make: floatingJungle, at: [-0.5, 0.64], size: 4, yaw: 0.4, bob: 0.06 },
      { make: floatingJungle, at: [0, 0.76], turn: 85, size: 9, yaw: -0.3, bob: 0.06 },
      { make: floatingJungle, at: [0, 0.76], turn: 230, size: 9, yaw: 0.3, bob: 0.06 },
    ],
    pass: [
      { make: parrots, y: [0.56, 0.76], size: 3.6, seconds: 23, every: 34, delay: 3 },
      { make: pterosaur, y: [0.9, 0.72], size: 5.5, seconds: 25, every: 47, delay: 24, back: true },
    ],
    air: { shape: 'leaf', colors: ['#7cc24a', '#a8d86a', '#3f9a3c', '#ffe07a'], count: 50, size: 0.1, wind: [0.45, -0.3, 0.2], sway: 0.6, opacity: 1 },
  },
  // 13 · Coral Deep: corabia scufundată, scoica, algele, meduze, balene, bancuri de pești, bule.
  {
    land: [sunkenGalleon, giantClam, kelpGrove],
    hang: [
      { make: jellyfish('#ff9ac8', '#ff6ab0'), at: [-0.48, 0.78], size: 4.6 },
      { make: jellyfish('#8ff0ff', '#3fc8ff'), at: [0, 0.76], turn: 70, size: 8 },
      { make: jellyfish('#d0a8ff', '#a070ff'), at: [0, 0.8], turn: 150, size: 8 },
      { make: jellyfish('#ffb8a0', '#ff7a5a'), at: [0, 0.76], turn: 265, size: 8 },
    ],
    pass: [
      { make: whale, y: [0.6, 0.78], size: 6.5, seconds: 32, every: 45, delay: 3 },
      { make: fishSchool, y: [0.82, 0.66], size: 4, seconds: 22, every: 41, delay: 22, back: true },
    ],
    air: { shape: 'dot', colors: ['#ffffff', '#c8f8ff', '#a0e8ff'], count: 100, size: 0.07, wind: [0.06, 0.55, 0.04], sway: 0.35, opacity: 0.55 },
  },
  // 14 · Mushroom Hollow: casa-ciupercă, hora ciupercilor, insule cu ciuperci, baloane.
  {
    land: [mushroomHouse, fairyRing],
    hang: [
      { make: sporeIsle, at: [-0.5, 0.66], size: 4, bob: 0.06 },
      { make: sporeIsle, at: [0, 0.76], turn: 80, size: 8.5, bob: 0.06 },
      { make: sporeIsle, at: [0, 0.76], turn: 230, size: 8.5, bob: 0.06 },
    ],
    pass: [
      { make: mushroomBalloons, y: [0.6, 0.78], size: 4.6, seconds: 32, every: 43, delay: 3 },
      { make: shootingStar('#8ff0e0'), y: [0.98, 0.64], size: 2, far: 260, seconds: 2.8, every: 13, delay: 8, span: 46, back: true },
    ],
    air: { shape: 'dot', colors: ['#ffd08a', '#ffb060', '#8ff0e0'], count: 120, size: 0.05, wind: [0.12, 0.16, 0.06], sway: 0.5, opacity: 0.95, light: true, blink: 6 },
  },
  // 15 · Firefly Marsh: coliba pe piloni, broasca, lampioane, libelule, bâtlani, licurici.
  {
    land: [stiltHut, giantFrog],
    hang: [
      { make: skyLanterns, at: [-0.44, 0.76], size: 5 },
      { make: skyLanterns, at: [0, 0.76], turn: 80, size: 8 },
      { make: skyLanterns, at: [0, 0.76], turn: 160, size: 8 },
      { make: skyLanterns, at: [0, 0.76], turn: 265, size: 8 },
    ],
    pass: [
      { make: heron, y: [0.58, 0.78], size: 5, seconds: 27, every: 39, delay: 3 },
      { make: dragonflies, y: [0.72, 0.6], size: 3.6, seconds: 21, every: 37, delay: 21, back: true },
    ],
    air: { shape: 'dot', colors: ['#e8ff6a', '#c8f84a', '#fff8a0'], count: 90, size: 0.075, wind: [0.05, 0.04, 0.03], sway: 1.1, opacity: 1, light: true, blink: 3.4 },
  },
  // 16 · Pollen Storm: stupul, floarea-soarelui, vârtejul de polen, faguri, roiuri.
  {
    land: [strawHive, giantSunflowers, pollenTwister],
    hang: [
      { make: floatingComb, at: [-0.5, 0.74], size: 3.6, yaw: 0.35, bob: 0.08 },
      { make: floatingComb, at: [0, 0.78], turn: 85, size: 7.5, yaw: -0.35, bob: 0.08 },
      { make: floatingComb, at: [0, 0.78], turn: 235, size: 7.5, yaw: 0.35, bob: 0.08 },
    ],
    pass: [
      { make: beeSwarm, y: [0.58, 0.76], size: 4, seconds: 22, every: 32, delay: 3 },
      { make: beeSwarm, y: [0.88, 0.7], size: 3, seconds: 20, every: 45, delay: 24, back: true },
    ],
    air: { shape: 'dot', colors: ['#ffe88a', '#fff8d0', '#ffcf4a'], count: 190, size: 0.055, wind: [1.5, 0.08, 0.6], sway: 0.5, opacity: 0.85 },
  },
  // 17 · Butterfly Vale: coconul, floarea cu fluture, fluturi de lumină, petale.
  {
    land: [giantCocoon, flowerRest],
    hang: [
      { make: spiritButterfly, at: [-0.5, 0.78], size: 3.4 },
      { make: spiritButterfly, at: [0, 0.78], turn: 80, size: 7 },
      { make: spiritButterfly, at: [0, 0.78], turn: 235, size: 7 },
    ],
    pass: [
      { make: butterflies, y: [0.56, 0.78], size: 3.8, seconds: 26, every: 36, delay: 3 },
      { make: shootingStar('#ffc2e8'), y: [0.98, 0.64], size: 2, far: 260, seconds: 2.8, every: 14, delay: 9, span: 46, back: true },
    ],
    air: { shape: 'leaf', colors: ['#ffb0d8', '#ffe0f0', '#d0b0ff', '#b8fff0'], count: 64, size: 0.085, wind: [0.3, -0.28, 0.14], sway: 0.7, opacity: 1, light: true },
  },
  // 18 · The Great Tree: poarta de rădăcini, satul din ciot, semințe cu puf, corăbii-frunză, păsări aurii.
  {
    land: [rootGate, stumpVillage],
    hang: [
      { make: seedParachutes, at: [-0.48, 0.74], size: 4.4 },
      { make: seedParachutes, at: [0, 0.78], turn: 75, size: 7.5 },
      { make: seedParachutes, at: [0, 0.78], turn: 155, size: 7.5 },
      { make: seedParachutes, at: [0, 0.78], turn: 260, size: 7.5 },
    ],
    pass: [
      { make: leafShip, y: [0.6, 0.76], size: 4.6, seconds: 29, every: 41, delay: 3 },
      { make: goldenBirds, y: [0.86, 0.66], size: 3.6, seconds: 23, every: 43, delay: 23, back: true },
    ],
    air: { shape: 'leaf', colors: ['#ffd24a', '#b4dc5a', '#7ab83e', '#ffb0cc'], count: 60, size: 0.1, wind: [0.35, -0.32, 0.15], sway: 0.8, opacity: 1 },
  },
];
