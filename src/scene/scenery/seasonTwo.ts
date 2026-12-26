// Fundalurile sezonului 2: ce se întâmplă la orizont, pe cer și în aer în sectoarele 6–11. În stânga planetei mari stă
// Genesis Engine, deci acolo nu plutește nimic mare.
import { Group, type Material, type Mesh, type MeshLambertMaterial } from 'three';
import { around, aura, ball, box, cone, gem, glass, glow, hoop, mosaic, moving, petal, ring, solid, squash, still, strut, tube, turned } from '../parts';
import { bar, beat, chain, flock, glimmer, glowing, light, piece, puffs, ray, sheets, trail, waves, wing, type Make, type SceneryLook } from './kit';
import { galleon, shipParts, shootingStar } from './seasonOne';

/** O stea cu cinci colțuri, dolofană, cu fața spre +Z. */
export const starParts = (m: Material, r: number, x = 0, y = 0, z = 0): Mesh[] => [
  squash(ball(m, r * 0.55, x, y, z, 1), 1),
  ...Array.from({ length: 5 }, (_, i) => {
    const angle = (i / 5) * Math.PI * 2;
    return turned(cone(m, r * 0.34, r * 0.75, x + Math.sin(angle) * r * 0.62, y + Math.cos(angle) * r * 0.62 - r * 0.375, z, 5), 0, 0, -angle);
  }),
];

/** O semilună (sau o cocă de barcă): un arc gros la mijloc și subțire la capete, cu deschiderea în sus. */
const crescentParts = (m: Material, r: number, thick: number, open = 0.75): Mesh[] => {
  const steps = 10;
  const at = (i: number) => {
    const angle = -Math.PI / 2 + ((i / steps) * 2 - 1) * (Math.PI - open);
    return [Math.cos(angle) * r, Math.sin(angle) * r, 0] as const;
  };
  const width = (i: number) => Math.max(thick * Math.sin((i / steps) * Math.PI), 0.02);
  return Array.from({ length: steps }, (_, i) => strut(m, width(i), at(i), at(i + 1), width(i + 1), 7));
};

/** Un norișor din bile lipite. */
const cloudParts = (m: Material, x: number, y: number, z: number, size: number): Mesh[] =>
  [
    [0, 0, 0, 0.5],
    [0.45, -0.08, 0.05, 0.36],
    [-0.45, -0.06, 0, 0.38],
    [0.15, 0.16, 0.15, 0.36],
    [-0.2, 0.12, -0.15, 0.34],
  ].map(([dx, dy, dz, r]) => ball(m, r * size, x + dx * size, y + dy * size, z + dz * size, 1));

// ---------- 6 · Star Nursery ----------

const PINK = solid('#ffa8c8');
const SKY = solid('#9fd0ff');
const MINT = solid('#b4ecd8');
const CREAM = solid('#fff3de');
const PEACH = solid('#ffcda2');
const LILAC = solid('#cbb2f8');
const SUNNY = solid('#ffdf7e', '#ffc040', 0.25);
const WHITE = solid('#fffafc');
const COCOA = solid('#6d5570');

/** Un turn de cuburi de jucărie și o piramidă de inele, cu o steluță care sare deasupra. */
const toyBlocks: Make = () =>
  piece((root) => {
    const cube = (m: MeshLambertMaterial, x: number, y: number, z: number, turn: number, size = 0.72) => turned(box(m, size, size, size, x, y, z), 0, turn, 0);
    mosaic(
      root,
      0,
      cube(PINK, -0.85, -0.1, 0.1, 0.2),
      cube(SKY, -0.02, -0.1, -0.1, -0.15),
      cube(MINT, -0.5, 0.62, 0, 0.4),
      cube(CREAM, -0.35, 1.34, 0.02, 0.05, 0.6),
      box(CREAM, 0.44, 0.44, 0.02, -0.92, 0.04, 0.47),
      box(PEACH, 0.44, 0.44, 0.02, -0.04, 0.04, 0.28),
      tube(CREAM, 0.05, 0.08, 1.25, 1.05, -0.1, 0.35, 8),
      ...[PEACH, PINK, LILAC, SKY, MINT].map((m, i) => hoop(m, 0.44 - i * 0.07, 0.12, 1.05, 0.02 + i * 0.21, 0.35, 16)),
      ball(SUNNY, 0.13, 1.05, 1.18, 0.35, 1),
      ball(PINK, 0.3, 0.35, 0.18, 1.05, 1),
      squash(hoop(WHITE, 0.3, 0.03, 0.35, 0.18, 1.05, 16), 1),
    );
    const star = moving(root, 2.25, ...starParts(SUNNY, 0.42));
    star.position.x = -0.35;
    moving(star, 0, ball(COCOA, 0.035, -0.09, 0.04, 0.22), ball(COCOA, 0.035, 0.09, 0.04, 0.22));
    const halo = light('#ffe08a', 1.8, -0.35, 2.3, 0, 0.5);
    root.add(halo);
    return (time) => {
      const hop = Math.abs(Math.sin(time * 2.1));
      star.position.y = 2.3 + hop * 0.4;
      star.scale.set(1.08 - hop * 0.08, 0.9 + hop * 0.12, 1);
      star.rotation.z = Math.sin(time * 1.05) * 0.18;
      halo.position.y = star.position.y;
    };
  });

/** Leagănul-lună: o steluță doarme în el. */
const moonCradle: Make = () =>
  piece((root) => {
    mosaic(root, 0, ...cloudParts(WHITE, -0.9, 0.12, 0.2, 0.8), ...cloudParts(PINK, 0.95, 0.08, -0.1, 0.75), ...cloudParts(SKY, 0.1, 0, 0.7, 0.55));
    const moon = new Group();
    moon.position.y = 1.5;
    root.add(moon);
    mosaic(moon, 0, ...crescentParts(SUNNY, 1, 0.36));
    const star = moving(moon, -0.28, ...starParts(CREAM, 0.42));
    star.rotation.z = 0.5;
    const blanket = mosaic(moon, -0.55, squash(ball(LILAC, 0.42, 0, 0, 0.08, 1), 0.6));
    const halo = light('#ffe7a0', 3.6, 0, 1.4, -0.2, 0.4);
    root.add(halo);
    const dreams = puffs({ count: 7, colors: ['#ffffff', '#ffd6e8', '#cfe6ff'], size: 0.2, seconds: 5, opacity: 0.85, move: (at, life, a) => at.set(0.35 + life * 0.7 + Math.sin(life * 9 + a * 6) * 0.12, 1.6 + life * 1.5, 0.2) });
    root.add(dreams.points);
    return (time) => {
      moon.rotation.z = Math.sin(time * 0.8) * 0.2;
      blanket.scale.setScalar(1 + 0.04 * Math.sin(time * 1.6));
      dreams.animate(time);
    };
  });

/** Trei oi-nor care sar peste stele, ca în numărătoarea de culcare. */
const cloudSheep: Make = () =>
  piece((root) => {
    const herd = [0, 1, 2].map((i) => {
      const sheep = mosaic(root, 0, ...cloudParts([WHITE, PINK, SKY][i], 0, 0, 0, 1.15), ball(COCOA, 0.24, 0.72, 0.12, 0, 1), ball(COCOA, 0.09, 0.7, 0.24, 0.2, 0), ball(COCOA, 0.09, 0.7, 0.24, -0.2, 0), ...[-0.3, 0.3].flatMap((x) => [-0.18, 0.18].map((z) => strut(COCOA, 0.055, [x, -0.3, z], [x * 1.15, -0.72, z]))), ball(CREAM, 0.05, 0.9, 0.18, 0.12, 0), ball(CREAM, 0.05, 0.9, 0.18, -0.12, 0));
      sheep.position.x = 2.2 - i * 2.2;
      sheep.scale.setScalar(1 - i * 0.14);
      return sheep;
    });
    const dust = puffs({ count: 24, colors: ['#ffe9a8', '#ffd0e4', '#cfe8ff'], size: 0.22, seconds: 2.4, opacity: 0.9, light: true, move: (at, life, a, b) => at.set(2.6 - Math.floor(a * 3) * 2.2 - life * 1.6, -0.6 - life * 0.7 + (b - 0.5) * 0.5, 0) });
    root.add(dust.points);
    return (time) => {
      herd.forEach((sheep, i) => {
        const t = time * 1.5 - i * 0.6;
        const hop = Math.abs(Math.sin(t));
        sheep.position.y = hop * 0.9;
        sheep.rotation.z = Math.cos(t) * Math.sign(Math.sin(t)) * 0.28;
      });
      dust.animate(time);
    };
  });

/** Caruselul de deasupra pătuțului: stele, o lună și o planetă care se învârt pe sfori. */
const cribMobile: Make = () =>
  piece((root) => {
    const carousel = new Group();
    root.add(carousel);
    const toys = around(4, 1.35);
    mosaic(
      carousel,
      0,
      hoop(CREAM, 1.35, 0.07, 0, 1.2, 0, 20),
      strut(CREAM, 0.05, [-1.35, 1.2, 0], [1.35, 1.2, 0]),
      strut(CREAM, 0.05, [0, 1.2, -1.35], [0, 1.2, 1.35]),
      ball(PINK, 0.2, 0, 1.3, 0, 1),
      ...toys.map(({ x, z }, i) => strut(WHITE, 0.016, [x, 1.2, z], [x, 0.2 - (i % 2) * 0.45, z])),
      ...toys.flatMap(({ x, z }, i) => {
        const y = 0 - (i % 2) * 0.45;
        if (i % 2 === 0) return starParts(i ? SKY : SUNNY, 0.42, x, y, z);
        return i === 1 ? [ball(LILAC, 0.34, x, y, z, 1), squash(hoop(CREAM, 0.52, 0.05, x, y, z, 16), 1)] : [ball(MINT, 0.32, x, y, z, 1)];
      }),
    );
    return (time) => {
      carousel.rotation.y = time * 0.35;
      root.rotation.z = Math.sin(time * 0.6) * 0.05;
    };
  });

// ---------- 7 · Time Ruins ----------

const SAND = solid('#d8b478');
const SAND2 = solid('#b08a50');
const STONE = solid('#f0dcae');
const BRONZE = solid('#a8702c');
const TEAL = solid('#2ab8a8', '#17a596', 0.45);

/** Un ceas uriaș, îngropat pe jumătate, cu limbile încă în mișcare. */
const buriedClock: Make = () =>
  piece((root) => {
    const face = new Group();
    face.position.set(-0.1, 0.75, 0);
    face.rotation.set(-0.22, 0.12, 0.16);
    root.add(face);
    mosaic(
      face,
      0,
      turned(tube(STONE, 1.3, 1.36, 0.22, 0, -0.11, 0, 24), Math.PI / 2, 0, 0),
      ring(BRONZE, 1.34, 0.11, 0, 0, 0.1, 26),
      ring(SAND2, 0.86, 0.02, 0, 0, 0.12, 24),
      ...around(12, 1.1).map(({ angle, x, z }, i) => turned(box(i % 3 ? BRONZE : TEAL, i % 3 ? 0.06 : 0.1, i % 3 ? 0.16 : 0.26, 0.05, x, z - (i % 3 ? 0.08 : 0.13), 0.13), 0, 0, -angle)),
    );
    const hour = moving(face, 0, strut(BRONZE, 0.07, [0, -0.15, 0.19], [0, 0.62, 0.19], 0.02, 4));
    const minute = moving(face, 0, strut(TEAL, 0.05, [0, -0.2, 0.24], [0, 1, 0.24], 0.015, 4), ball(BRONZE, 0.11, 0, 0, 0.22, 1));
    const gear = mosaic(root, 0.32, ring(BRONZE, 0.42, 0.09, 0, 0, 0, 14), ...around(8, 0.54).map(({ angle, x, z }) => turned(box(BRONZE, 0.13, 0.16, 0.14, x, z - 0.08), 0, 0, -angle)), strut(BRONZE, 0.04, [-0.42, 0, 0], [0.42, 0, 0]), strut(BRONZE, 0.04, [0, -0.42, 0], [0, 0.42, 0]));
    gear.position.set(1.4, 0.32, 0.45);
    gear.rotation.y = -0.3;
    mosaic(root, 0, cone(SAND, 1.25, 0.5, -0.4, -0.12, 0.75, 9), cone(SAND, 0.9, 0.4, 0.95, -0.12, 0.6, 8), cone(SAND2, 1, 0.45, 0.2, -0.12, -0.7, 8), turned(box(STONE, 0.4, 0.3, 0.3, -1.4, -0.05, 0.7), 0.2, 0.4, 0.3));
    const heart = light('#5ff0dc', 1, 0, 0, 0.35, 0.5);
    face.add(heart);
    return (time) => {
      minute.rotation.z = -time * 0.5;
      hour.rotation.z = 2.2 - time * 0.5 / 12;
      gear.rotation.z = time * 0.3;
      glimmer(heart, 0.2, 0.7, beat(time, 2));
    };
  });

/** O clepsidră cât o casă: nisipul curge, apoi se întoarce la început. */
const hourglass: Make = () =>
  piece((root) => {
    mosaic(root, 0, tube(BRONZE, 0.95, 1.1, 0.2, 0, -0.1, 0, 10), tube(STONE, 0.85, 0.85, 0.1, 0, 0.1, 0, 10), tube(STONE, 0.85, 0.85, 0.1, 0, 2.35, 0, 10), tube(BRONZE, 1.02, 0.9, 0.18, 0, 2.45, 0, 10), ...around(4, 0.78, Math.PI / 4).flatMap(({ x, z }) => [tube(BRONZE, 0.07, 0.07, 2.2, x, 0.18, z, 6), ball(TEAL, 0.11, x, 1.28, z, 0)]));
    const crystal = glass('#bff4ea', 0.24);
    still(root, tube(crystal, 0.07, 0.62, 1.05, 0, 0.22, 0, 12), tube(crystal, 0.62, 0.07, 1.05, 0, 1.28, 0, 12));
    const grain = glow('#ffce6a');
    const top = tube(grain, 0.46, 0.05, 0.75, 0, 0, 0, 12);
    const bottom = cone(grain, 0.55, 0.62, 0, 0, 0, 12);
    const thread = tube(grain, 0.022, 0.022, 1, 0, 0.25, 0, 5);
    root.add(top, bottom, thread);
    const halo = light('#ffd98a', 1.6, 0, 0.6, 0.5, 0.35);
    root.add(halo);
    return (time) => {
      const run = (time % 24) / 24;
      const left = Math.max(1 - run, 0.02) ** 0.5;
      const fallen = Math.max(run, 0.02) ** 0.5;
      top.scale.setScalar(left);
      top.position.y = 1.3 + 0.375 * left;
      bottom.scale.setScalar(fallen);
      bottom.position.y = 0.24 + 0.31 * fallen;
      thread.visible = run < 0.97;
    };
  });

/** Insule de ruine care plutesc: coloane, un arc și pietre desprinse. */
const floatingRuins: Make = () =>
  piece((root) => {
    const isle = mosaic(
      root,
      0,
      cone(SAND2, 1.7, -1.7, 0, 0, 0, 9),
      tube(SAND, 1.72, 1.66, 0.22, 0, 0, 0, 9),
      box(STONE, 2.1, 0.14, 1.3, 0, 0.2, 0),
      ...[-0.8, -0.27].map((x) => tube(STONE, 0.13, 0.16, 1.3, x, 0.34, 0.3, 8)),
      box(SAND, 0.9, 0.2, 0.36, -0.54, 1.62, 0.3),
      tube(STONE, 0.13, 0.16, 0.7, 0.35, 0.34, 0.3, 8),
      tube(STONE, 0.13, 0.16, 0.95, 0.85, 0.34, 0.3, 8),
      turned(tube(STONE, 0.13, 0.13, 0.5, 0.55, 0.3, 0.75, 8), 0, 0.5, Math.PI / 2),
      box(TEAL, 0.24, 0.5, 0.24, 0.1, 0.34, -0.25),
    );
    const bits = mosaic(root, 0, ...around(5, 2.3, 0.4).map(({ x, z }, i) => turned(box(i % 2 ? STONE : SAND, 0.3, 0.22, 0.26, x, (i % 3) * 0.5 - 0.3, z), i, i * 2, i)));
    return (time) => {
      isle.position.y = Math.sin(time * 0.4) * 0.12;
      bits.rotation.y = time * 0.08;
    };
  });

/** Barca soarelui, cu discul ei aprins. */
const sunBoat: Make = () =>
  piece((root) => {
    const boat = new Group();
    root.add(boat);
    mosaic(boat, 0, ...crescentParts(SAND2, 2, 0.34, 1.75), box(STONE, 1.5, 0.08, 0.6, 0, -1.62, 0), ...[-0.55, 0.55].map((x) => tube(BRONZE, 0.05, 0.05, 0.9, x, -1.55, 0, 6)), box(TEAL, 1.5, 0.1, 0.7, 0, -0.66, 0), ...[-0.9, -0.3, 0.3, 0.9].map((x) => strut(BRONZE, 0.035, [x, -1.6, 0.35], [x - 0.5, -2.4, 0.8])));
    still(boat, turned(tube(glow('#ffd27a'), 0.55, 0.55, 0.08, 0, 0, 0, 20), Math.PI / 2, 0, 0));
    const sun = light('#ffc860', 4, 0, 0.05, 0.1, 0.7);
    boat.add(sun, trail(6, 0.9, '#ffcf7a', -0.6, -1.5));
    return (time) => {
      boat.rotation.z = Math.sin(time * 0.7) * 0.06;
      glimmer(sun, 0.5, 0.8, beat(time, 3));
    };
  });

// ---------- 8 · Song Halls ----------

const LACQUER = solid('#2c3aa8');
const LACQUER2 = solid('#1c2570');
const SILVER = solid('#dfe5fb');
const SILVER2 = solid('#a9b6ee');
const HORNGOLD = solid('#e2b45c');

/** O orgă uriașă: tuburile se aprind pe rând, ca și cum ar cânta. */
const grandOrgan: Make = () =>
  piece((root) => {
    const heights = [1, 1.35, 1.75, 2.2, 1.75, 1.35, 1];
    mosaic(
      root,
      0,
      box(LACQUER2, 2.7, 0.55, 0.95, 0, -0.1, 0),
      box(LACQUER, 2.9, 0.12, 1.05, 0, 0.45, 0),
      box(LACQUER, 1.1, 0.4, 0.5, 0, -0.1, 0.8),
      box(SILVER, 0.95, 0.06, 0.3, 0, 0.3, 0.86),
      ...heights.flatMap((h, i) => {
        const x = (i - 3) * 0.38;
        return [tube(SILVER, 0.15, 0.15, h, x, 0.72, 0, 10), tube(SILVER2, 0.15, 0.05, 0.2, x, 0.55, 0, 10), box(LACQUER2, 0.16, 0.09, 0.05, x, 0.95, 0.14), hoop(HORNGOLD, 0.16, 0.03, x, 0.7 + h, 0, 10)];
      }),
      strut(HORNGOLD, 0.05, [-1.4, 0.55, 0.2], [-1.4, 1.5, 0.2]),
      strut(HORNGOLD, 0.05, [1.4, 0.55, 0.2], [1.4, 1.5, 0.2]),
    );
    const lights = heights.map((h, i) => {
      const lamp = light(['#7f9aff', '#6fd0ff', '#a98aff'][i % 3], 0.9, (i - 3) * 0.38, 0.8 + h, 0, 0);
      root.add(lamp);
      return lamp;
    });
    const song = waves(root, { count: 3, radius: 1.9, color: '#8fa4ff', seconds: 4.5, thick: 0.014, opacity: 0.5 });
    song.holder.position.set(0, 2.2, -0.2);
    return (time) => {
      lights.forEach((lamp, i) => glimmer(lamp, 0.05, 1, Math.max(0, Math.sin(time * 1.7 + ((i * 3) % 7) * 0.9)) ** 3));
      song.animate(time);
    };
  });

/** Un gramofon cu pâlnia cât un turn, din care ies unde de sunet. */
const gramophone: Make = () =>
  piece((root) => {
    mosaic(root, 0, box(LACQUER, 1.5, 0.6, 1.3, -0.2, -0.1, 0), box(HORNGOLD, 1.6, 0.08, 1.4, -0.2, 0.48, 0), strut(HORNGOLD, 0.06, [-0.75, 0.55, -0.3], [-0.75, 1.15, -0.3]), strut(HORNGOLD, 0.07, [-0.75, 1.15, -0.3], [-0.2, 1.35, -0.1], 0.12), strut(SILVER2, 0.03, [-0.7, 0.9, -0.25], [-0.15, 0.66, 0.2]));
    const record = mosaic(root, 0.58, tube(LACQUER2, 0.52, 0.52, 0.05, 0, 0, 0, 20), tube(HORNGOLD, 0.16, 0.16, 0.06, 0, 0, 0, 12), box(SILVER, 0.3, 0.02, 0.04, 0.3, 0.05, 0));
    record.position.set(-0.15, 0.58, 0.1);
    const horn = new Group();
    horn.position.set(-0.2, 1.35, -0.1);
    horn.rotation.set(-0.35, 0.35, 0);
    root.add(horn);
    // Pâlnia: trei trunchiuri de con, tot mai largi, cu gura spre +Z.
    mosaic(horn, 0, ...[
      [0.12, 0.2, 0.5, 0.2],
      [0.2, 0.42, 0.45, 0.65],
      [0.42, 0.85, 0.32, 1.03],
    ].map(([from, to, long, z]) => turned(tube(HORNGOLD, to, from, long, 0, -long / 2, z, 14), Math.PI / 2, 0, 0)), ring(SILVER, 0.86, 0.05, 0, 0, 1.19, 18), turned(tube(LACQUER2, 0.82, 0.82, 0.05, 0, -0.025, 1.21, 14), Math.PI / 2, 0, 0));
    const song = waves(horn, { count: 3, radius: 1.35, color: '#8fc0ff', seconds: 2.4, thick: 0.022, opacity: 0.7, from: 0.45 });
    song.holder.position.z = 1.3;
    return (time) => {
      record.rotation.y = -time * 1.4;
      horn.scale.setScalar(1 + 0.025 * Math.sin(time * 5.2));
      song.animate(time);
    };
  });

/** Un șir de coloane de lumină care urcă și coboară, ca pe un egalizator. */
const equalizer: Make = () =>
  piece((root) => {
    mosaic(root, 0, box(LACQUER2, 3.1, 0.3, 0.8, 0, -0.12, 0), box(HORNGOLD, 3.2, 0.05, 0.86, 0, 0.17, 0));
    const bars = Array.from({ length: 8 }, (_, i) => {
      const column = box(glow(['#6f8cff', '#6fc8ff', '#a98aff', '#ff9adf'][i % 4], 0.85), 0.26, 1, 0.26);
      column.position.set((i - 3.5) * 0.37, 0.2, 0);
      root.add(column);
      return column;
    });
    return (time) =>
      bars.forEach((column, i) => {
        const tall = 0.3 + 1.9 * Math.abs(Math.sin(time * (1.1 + (i % 3) * 0.35) + i * 1.3) * Math.cos(time * 0.6 + i));
        column.scale.y = tall;
        column.position.y = 0.2 + tall / 2;
      });
  });

/** Un șir de note muzicale. */
const flyingNotes: Make = () => {
  const m = WHITE;
  return flock({
    body: [turned(squash(ball(m, 0.3, 0, 0, 0, 1), 0.75), 0, 0, 0.3), strut(m, 0.055, [0.24, 0.05, 0], [0.24, 1.25, 0]), petal(m, [0.24, 1.25, 0], [0.62, 0.72, 0], 0.22, 0.05)],
    tints: ['#9fb4ff', '#8fe0ff', '#c8a8ff', '#ffb0e4', '#ffffff'],
    count: 9,
    spread: [9, 2.6, 2],
    flap: 0,
    lift: 0,
    size: [0.6, 1.05],
    drift: 0.55,
  });
};

/** O stea care cântă: unde de sunet pornesc din ea. */
const singingStar =
  (color: string, wave: string): Make =>
  () =>
    piece((root) => {
      still(root, ball(glow('#ffffff'), 0.34, 0, 0, 0, 1));
      root.add(light(color, 3.2, 0, 0, 0, 0.9));
      const song = waves(root, { count: 4, radius: 3.4, color: wave, seconds: 7, thick: 0.012, opacity: 0.65 });
      return song.animate;
    });

// ---------- 9 · Prism Heaven ----------

const RAINBOW = ['#ff5f6d', '#ffa24d', '#ffe15a', '#6fe08a', '#4fd8e0', '#5a8cff', '#b07bff'];
const CHINA = solid('#ffffff');
const CHINA2 = solid('#dbe6ff');

/** O prismă uriașă: lumina albă intră pe o parte și iese curcubeu pe cealaltă. */
const greatPrism: Make = () =>
  piece((root) => {
    mosaic(root, 0, tube(CHINA2, 0.95, 1.15, 0.25, 0, -0.12, 0, 8), tube(CHINA, 0.75, 0.85, 0.14, 0, 0.13, 0, 8), ...around(5, 1.4, 0.3).map(({ x, z }, i) => tube(solid(RAINBOW[i]), 0.12, 0.16, 0.5 + (i % 3) * 0.15, x, -0.1, z, 3)));
    const prism = new Group();
    prism.position.y = 1.4;
    root.add(prism);
    // Triunghiul stă cu fața spre privitor.
    const triangle = turned(tube(glass('#eaf6ff', 0.42), 1.05, 1.05, 0.7, 0, -0.35, 0, 3), Math.PI / 2, 0, 0);
    prism.add(triangle);
    const corner = [0, 1, 2].map((i) => {
      const angle = (i / 3) * Math.PI * 2;
      return [Math.sin(angle) * 1.05, -Math.cos(angle) * 1.05] as const;
    });
    still(prism, ...corner.flatMap(([x, y], i) => {
      const [nx, ny] = corner[(i + 1) % 3];
      return [-0.35, 0.35].map((z) => strut(glow('#ffffff', 0.9), 0.022, [x, y, z], [nx, ny, z]));
    }));
    const beam = ray(2.2, 0.16, 0.12, '#ffffff', 0.9);
    beam.rotation.z = Math.PI - 0.35;
    beam.position.set(-0.28, 0.05, 0);
    prism.add(beam);
    const fan = sheets(
      ...RAINBOW.map((color, i) => {
        const one = ray(2.7, 0.07, 0.34, color, 0.85);
        one.rotation.z = 0.3 - i * 0.115;
        return one;
      }),
    );
    fan.position.set(0.25, 0.02, 0);
    prism.add(fan);
    const spark = light('#ffffff', 1.3, 0, 0, 0.2, 0.6);
    prism.add(spark);
    return (time) => {
      prism.position.y = 1.4 + Math.sin(time * 0.8) * 0.06;
      fan.scale.set(1 + 0.05 * Math.sin(time * 1.6), 1 + 0.12 * Math.sin(time * 1.1), 1);
      glimmer(spark, 0.35, 0.8, beat(time, 2.6));
    };
  });

/** Un pod-curcubeu, cu nori la capete. */
const rainbowBridge: Make = () =>
  piece((root) => {
    root.add(glowing(0.95, ...RAINBOW.map((color, i) => ring(solid(color), 1.55 - i * 0.105, 0.055, 0, 0.1, 0, 26, Math.PI))));
    mosaic(root, 0, ...cloudParts(CHINA, -1.25, 0.15, 0.1, 0.8), ...cloudParts(CHINA, 1.25, 0.15, 0.1, 0.8), ...cloudParts(CHINA2, -1.1, 0, 0.6, 0.45), ...cloudParts(CHINA2, 1.05, 0, 0.6, 0.45));
    const runner = light('#ffffff', 0.8, 0, 0, 0.15, 0.9);
    root.add(runner);
    return (time) => {
      // O scânteie trece podul, dintr-un nor în celălalt.
      const angle = Math.PI * (1 - ((time * 0.22) % 1));
      runner.position.set(Math.cos(angle) * 1.6, 0.15 + Math.sin(angle) * 1.6, 0.15);
    };
  });

/** Un curcubeu cât cerul. */
const skyRainbow: Make = () =>
  piece((root) => {
    const bow = glowing(0.3, ...RAINBOW.map((color, i) => ring(solid(color), 4 - i * 0.15, 0.085, 0, 0, 0, 48, Math.PI)));
    root.add(bow);
    return (time) => glimmer(bow, 0.2, 0.38, beat(time, 9));
  });

/** Păsări de hârtie, fiecare de altă culoare. */
const paperCranes: Make = () => {
  const m = CHINA;
  return flock({
    body: [gem(m, 0.22, 0.4, 0, -0.2, 0), strut(m, 0.09, [0.12, 0, 0], [0.62, 0.42, 0], 0.03, 4), strut(m, 0.05, [0.62, 0.42, 0], [0.85, 0.3, 0], 0.005, 4), strut(m, 0.1, [-0.12, 0, 0], [-0.75, 0.38, 0], 0.01, 4)],
    wings: [wing(m, 1.05, 0.55, 0.15, 0.02)],
    tints: ['#ff9aa8', '#ffd08a', '#fff09a', '#a8f0b8', '#9ae4ff', '#c4b0ff', '#ffb8e4'],
    count: 7,
    spread: [1.15, 0.7, 1.05],
    flap: 0.7,
    lift: 0.55,
    size: [0.75, 1.1],
    vee: true,
  });
};

/** O stea căzătoare cu coada în toate culorile. */
const prismStar: Make = () =>
  piece((root) => {
    root.add(sheets(...[0, 2, 3, 5, 6].map((c, i) => trail(8 - Math.abs(i - 2), 0.42, RAINBOW[c], -0.05, (2 - i) * 0.17, 0))));
    root.add(light('#ffffff', 1.8, 0, 0, 0, 1));
    still(root, ball(glow('#ffffff'), 0.16));
  });

// ---------- 10 · The First Light ----------

const MARBLE = solid('#fffaf0');
const MARBLE2 = solid('#e8dab8');
const HOLY = solid('#ffc94a', '#ffb030', 0.25);

/** Templul luminii: din mijlocul lui urcă o coloană de lumină. */
const lightTemple: Make = () =>
  piece((root) => {
    mosaic(
      root,
      0,
      box(MARBLE2, 2.9, 0.18, 2, 0, -0.1, 0),
      box(MARBLE, 2.6, 0.16, 1.7, 0, 0.08, 0),
      ...[-1.1, -0.55, 0.55, 1.1].flatMap((x) => [tube(MARBLE, 0.11, 0.14, 1.15, x, 0.24, 0.65, 8), tube(MARBLE, 0.11, 0.14, 1.15, x, 0.24, -0.65, 8), box(HOLY, 0.32, 0.08, 0.32, x, 1.36, 0.65), box(HOLY, 0.32, 0.08, 0.32, x, 1.36, -0.65)]),
      ...[-0.82, 0.82].map((x) => box(MARBLE, 0.95, 0.2, 1.7, x, 1.44, 0)),
      ...[-0.82, 0.82].map((x) => turned(box(MARBLE2, 1.05, 0.1, 1.76, x, 1.72, 0), 0, 0, x > 0 ? -0.24 : 0.24)),
      tube(HOLY, 0.36, 0.5, 0.36, 0, 0.24, 0, 10),
    );
    still(root, tube(aura('#fff0c0', 0.5), 0.2, 0.3, 3.4, 0, 0.6, 0, 12), tube(aura('#ffd070', 0.24), 0.42, 0.5, 3.2, 0, 0.6, 0, 12));
    const flame = light('#fff0c0', 1.7, 0, 0.85, 0.1, 0.9);
    root.add(flame);
    const motes = puffs({ count: 18, colors: ['#fff6d8', '#ffd98a'], size: 0.12, seconds: 4, opacity: 1, light: true, move: (at, life, a, b) => at.set(Math.cos(a * 6.3 + life * 5) * 0.35, 0.7 + life * 3 * (0.6 + b * 0.4), Math.sin(a * 6.3 + life * 5) * 0.35) });
    root.add(motes.points);
    return (time) => {
      glimmer(flame, 0.6, 1, beat(time, 2.2));
      motes.animate(time);
    };
  });

/** Un clopot de aur sub o arcadă; la fiecare bătaie pornește o undă de lumină. */
const goldenBell: Make = () =>
  piece((root) => {
    mosaic(root, 0, ...[-1.05, 1.05].flatMap((x) => [box(MARBLE2, 0.6, 0.24, 0.6, x, -0.1, 0), tube(MARBLE, 0.17, 0.22, 1.35, x, 0.14, 0, 8)]), ring(MARBLE, 1.05, 0.17, 0, 1.45, 0, 14, Math.PI), ball(HOLY, 0.2, 0, 2.68, 0, 1), ...[-1, 1].flatMap((side) => [petal(MARBLE, [side * 0.12, 2.68, 0], [side * 1.05, 3, 0], 0.3), petal(MARBLE, [side * 0.12, 2.62, 0], [side * 0.85, 2.72, 0], 0.22)]));
    const bell = mosaic(root, 2.25, tube(HOLY, 0.16, 0.36, 0.35, 0, -0.55, 0, 12), tube(HOLY, 0.36, 0.46, 0.35, 0, -0.9, 0, 12), hoop(HOLY, 0.48, 0.07, 0, -0.92, 0, 14), ball(solid('#c08a24'), 0.12, 0, -1.02, 0, 1), strut(HOLY, 0.04, [0, 0.1, 0], [0, -0.25, 0]));
    const ringing = waves(root, { count: 2, radius: 2, color: '#ffe08a', seconds: 3.2, thick: 0.014, opacity: 0.75 });
    ringing.holder.position.set(0, 1.45, 0.1);
    return (time) => {
      bell.rotation.z = Math.sin((time * Math.PI * 2) / 3.2) * 0.38;
      ringing.animate(time);
    };
  });

/** Scara de marmură care urcă spre o poartă de lumină. */
const skyStairs: Make = () =>
  piece((root) => {
    const steps = Array.from({ length: 8 }, (_, i) => {
      const step = mosaic(root, 0, box(MARBLE, 0.95 - i * 0.03, 0.13, 0.75, 0, 0, 0), box(HOLY, 0.97 - i * 0.03, 0.04, 0.77, 0, -0.04, 0));
      step.position.set(-2.2 + i * 0.5, -1.5 + i * 0.33, 0);
      return step;
    });
    mosaic(root, 1, ...[-0.45, 0.45].map((x) => tube(MARBLE, 0.1, 0.12, 1.2, 2.2 + x, 0, 0, 8)), ring(HOLY, 0.45, 0.09, 2.2, 1.2, 0, 12, Math.PI), box(MARBLE, 1.4, 0.16, 0.8, 2.2, -0.16, 0));
    still(root, box(aura('#fff4cc', 0.7), 0.78, 1.25, 0.03, 2.2, 1, 0));
    const halo = light('#ffe7a8', 3.4, 2.2, 1.8, 0.1, 0.7);
    root.add(halo);
    return (time) => {
      steps.forEach((step, i) => (step.position.y = -1.5 + i * 0.33 + Math.sin(time * 0.9 - i * 0.6) * 0.06));
      glimmer(halo, 0.45, 0.8, beat(time, 4));
    };
  });

/** Un soare de raze care se rotește încet. */
const sunburst: Make = () =>
  piece((root) => {
    const fan = [0, 1].map((k) => {
      const rays = sheets(
        ...Array.from({ length: 9 }, (_, i) => {
          const one = ray(4 + ((i * 5) % 3) * 0.7, 0.05, 0.9, '#ffd98a', 0.13);
          one.rotation.z = (i / 9) * Math.PI * 2 + k * 0.35;
          return one;
        }),
      );
      root.add(rays);
      return rays;
    });
    return (time) => {
      fan[0].rotation.z = time * 0.03;
      fan[1].rotation.z = -time * 0.022;
    };
  });

/** Porumbei albi. */
const doves: Make = () => {
  const m = MARBLE;
  return flock({
    body: [bar(m, 0.04, 0.16, 0.6, 0.15, 0, 0, 6), bar(m, 0.16, 0.05, 0.4, -0.35, 0, 0, 6), ball(m, 0.12, 0.45, 0.07, 0, 0), cone(HOLY, 0.03, 0.1, 0.58, 0.02, 0, 4), petal(m, [-0.4, 0, 0], [-0.85, 0.02, 0], 0.4)],
    wings: [wing(m, 0.95, 0.42, 0.25, 0.025)],
    count: 9,
    spread: [0.95, 0.8, 0.85],
    flap: 1.1,
    lift: 0.7,
    size: [0.6, 0.95],
    vee: true,
  });
};

/** O corabie cu aripi de înger. */
const wingedShip: Make = () => {
  const [a, b] = [MARBLE, HOLY];
  const ship = flock({
    body: [...shipParts.galleonParts('#fff6e4', '#ffc94a', '#fff0c4')],
    wings: [wing(a, 1.7, 0.7, 0.55, 0.03, -0.1), wing(a, 2.1, 0.36, 0.95, 0.025, -0.35), wing(b, 1.2, 0.2, 0.3, 0.02, 0.15)],
    count: 1,
    spread: [0, 0, 0],
    flap: 0.4,
    lift: 0.4,
    size: [1, 1],
    drift: 0.1,
  });
  ship.root.add(trail(5, 0.8, '#ffe6a0', -0.9), light('#fff0c0', 3, 0, 0.4, -0.2, 0.4));
  return ship;
};

// ---------- 11 · Violet Abyss ----------

const PLUM = solid('#4a2a78');
const PLUM2 = solid('#2c164e');
const AMETHYST = solid('#a45cf4', '#7a28e0', 0.45);
const PEARL = solid('#ecd4ff');
const MAGENTA = solid('#ff6ad8', '#e030b8', 0.35);

/** O ruptură în sol din care ies tentacule. */
const riftTentacles: Make = () =>
  piece((root) => {
    mosaic(root, 0, ...around(9, 1.3).map(({ angle, x, z }, i) => strut(i % 2 ? PLUM : PLUM2, 0.34, [x, -0.15, z], [x * 1.12, 0.35 + ((i * 5) % 4) * 0.14, z * 1.12 + Math.sin(angle) * 0.04], 0.12, 5)), gem(AMETHYST, 0.14, 0.7, 1.5, -0.05, 0.5), gem(AMETHYST, 0.1, 0.5, -1.55, -0.05, 0.3));
    still(root, tube(glow('#b43cff'), 1.05, 1.05, 0.06, 0, -0.04, 0, 14), tube(glow('#ff9af0'), 0.55, 0.55, 0.07, 0, -0.03, 0, 12));
    const halo = light('#a030ff', 3.4, 0, 0.5, 0, 0.55);
    root.add(halo);
    const arms = around(3, 0.55, 0.5).map(({ angle, x, z }, k) => {
      const count = 6;
      const arm = chain(count, 0.42, (i) => tube(i % 2 ? AMETHYST : PLUM, 0.19 * (1 - (i + 1) / (count + 0.5)), 0.19 * (1 - i / (count + 0.5)), 0.44, 0, 0, 0, 7));
      arm.base.position.set(x, -0.05, z);
      arm.base.rotation.y = angle;
      arm.base.scale.setScalar(0.82 + (k % 2) * 0.24);
      root.add(arm.base);
      return arm;
    });
    return (time) => {
      arms.forEach((arm, k) => arm.bend((i) => (i === 0 ? [0.22, 0] : [Math.sin(time * 0.9 + k * 1.7 - i * 0.55) * 0.3 + 0.05, Math.cos(time * 0.7 + k * 2.3 - i * 0.5) * 0.22])));
      glimmer(halo, 0.35, 0.65, beat(time, 3.6));
    };
  });

/** Un monolit de ametist care plutește, cu cioburi pe orbită. */
const floatingMonolith: Make = () =>
  piece((root) => {
    mosaic(root, 0, ...around(6, 0.95).map(({ x, z }, i) => box(i % 2 ? PLUM : PLUM2, 0.36, 0.34 + (i % 3) * 0.16, 0.36, x, -0.12, z)), tube(PLUM2, 0.75, 0.9, 0.12, 0, -0.1, 0, 8), hoop(PEARL, 0.72, 0.035, 0, 0.05, 0, 18));
    still(root, tube(aura('#c060ff', 0.28), 0.32, 0.6, 1, 0, 0.05, 0, 12));
    const stone = moving(root, 1.75, gem(AMETHYST, 0.52, 1.9, 0, -0.95, 0), gem(MAGENTA, 0.2, 0.5, 0, -0.25, 0.36));
    const shards = mosaic(root, 1.7, ...around(6, 1.05).map(({ x, z }, i) => gem(i % 2 ? AMETHYST : PEARL, 0.11, 0.42, x, (i % 3) * 0.32 - 0.5, z)));
    const halo = light('#b450ff', 3, 0, 1.75, 0, 0.45);
    root.add(halo);
    return (time) => {
      stone.position.y = 1.75 + Math.sin(time * 0.8) * 0.1;
      stone.rotation.y = time * 0.3;
      shards.rotation.y = -time * 0.55;
      glimmer(halo, 0.3, 0.6, beat(time, 3));
    };
  });

/** Materia care cade în gaura neagră, în spirală. */
const matterSpiral: Make = () =>
  piece((root) => {
    const disk = new Group();
    disk.rotation.set(1.1, 0, 0.5);
    root.add(disk);
    const matter = puffs({
      count: 90,
      colors: ['#ff9af0', '#c050ff', '#fff0fc', '#7a38ff'],
      size: 0.09,
      seconds: 9,
      opacity: 1,
      light: true,
      move: (at, life, a, b) => {
        // Cu cât e mai aproape, cu atât se învârte mai repede.
        const r = 2.9 * (1 - life) ** 0.7 + 0.5;
        const angle = a * Math.PI * 2 + 7 / (r + 0.3);
        at.set(Math.cos(angle) * r, Math.sin(angle) * r, (b - 0.5) * 0.25 * r);
      },
    });
    disk.add(matter.points);
    return matter.animate;
  });

/** O lună spartă, cu miezul încă aprins. */
const shatteredMoon: Make = () =>
  piece((root) => {
    const chunks = around(7, 1).map(({ x, z }, i) => {
      const chunk = mosaic(root, 0, ball(i % 2 ? PLUM : solid('#7a54b4'), 0.5 + ((i * 3) % 4) * 0.1, 0, 0, 0, 0), gem(AMETHYST, 0.1, 0.5, 0.1, 0.2, 0.2));
      return { chunk, x: x * (0.8 + (i % 3) * 0.3), y: z * (0.8 + (i % 2) * 0.35), z: ((i * 5) % 3) * 0.4 - 0.4 };
    });
    still(root, ball(glow('#ff8ae8'), 0.4, 0, 0, 0, 1));
    const core = light('#e060ff', 3.6, 0, 0, 0.4, 0.7);
    root.add(core);
    return (time) => {
      const open = 1.05 + 0.12 * Math.sin(time * 0.4);
      chunks.forEach(({ chunk, x, y, z }, i) => {
        chunk.position.set(x * open, y * open, z);
        chunk.rotation.set(time * 0.05 * (i + 1), time * 0.04, i);
      });
      glimmer(core, 0.4, 0.8, beat(time, 4));
    };
  });

/** Corabia-fantomă: se vede prin ea. */
const ghostShip: Make = () =>
  piece((root) => {
    const veil = glass('#cfa0ff', 0.5);
    veil.emissive.set('#8a3cff');
    veil.emissiveIntensity = 0.6;
    const parts = shipParts.galleonParts('#ffffff', '#ffffff', '#ffffff');
    for (const mesh of parts) mesh.material = veil;
    still(root, ...parts);
    const lamps = [light('#ff9af0', 0.9, -0.95, 0.3, 0.3), light('#d0a0ff', 0.7, 1.9, 0.45, 0)];
    root.add(...lamps, trail(6, 1, '#9a50ff', -0.8, -0.05), light('#8a3cff', 3.4, 0, 0.5, -0.3, 0.35));
    return (time) => {
      root.rotation.z = Math.sin(time * 0.5) * 0.07;
      veil.opacity = 0.32 + 0.24 * beat(time, 5);
      lamps.forEach((lamp, i) => glimmer(lamp, 0.4, 1, beat(time, 2.4, i * 0.4)));
    };
  });

// ---------- fundalurile ----------

export const SEASON_TWO: readonly SceneryLook[] = [
  // 6 · Star Nursery: jucării uriașe, leagănul-lună, oi-nor, carusele.
  {
    land: [moonCradle, toyBlocks],
    hang: [
      { make: cribMobile, at: [0, 0.78], turn: 75, size: 11 },
      { make: cribMobile, at: [0, 0.8], turn: 215, size: 11 },
      { make: cribMobile, at: [0, 0.78], turn: 300, size: 10 },
    ],
    pass: [
      { make: cloudSheep, y: [0.56, 0.7], size: 4.2, seconds: 26, every: 37, delay: 3 },
      { make: shootingStar('#ffd0e4'), y: [0.98, 0.62], size: 2.2, far: 260, seconds: 2.8, every: 12, delay: 7, span: 46, back: true },
    ],
    air: { shape: 'dot', colors: ['#fff0c0', '#ffd0e8', '#cfe8ff', '#d0ffee'], count: 110, size: 0.055, wind: [0.1, -0.16, 0.06], sway: 0.45, opacity: 0.95, light: true, blink: 4 },
  },
  // 7 · Time Ruins: ceasul îngropat, clepsidra, insule de ruine, barca soarelui, nisip în vânt.
  {
    land: [buriedClock, hourglass],
    hang: [
      { make: floatingRuins, at: [-0.42, 0.8], size: 5, yaw: 0.4 },
      { make: floatingRuins, at: [0, 0.75], turn: 80, size: 9, yaw: -0.3 },
      { make: floatingRuins, at: [0, 0.75], turn: 220, size: 9, yaw: 0.5 },
    ],
    pass: [
      { make: sunBoat, y: [0.66, 0.8], size: 4, seconds: 30, every: 42, delay: 3 },
      { make: shootingStar('#ffe0a0'), y: [0.98, 0.62], size: 2, far: 260, seconds: 2.6, every: 14, delay: 9, span: 46 },
    ],
    air: { shape: 'dot', colors: ['#f4deae', '#d8b070', '#fff0cc'], count: 170, size: 0.04, wind: [1.7, 0.05, 0.7], sway: 0.25, opacity: 0.7 },
  },
  // 8 · Song Halls: orga, gramofonul, egalizatorul, stele care cântă, note în zbor.
  {
    land: [grandOrgan, gramophone, equalizer],
    hang: [
      { make: singingStar('#8fa4ff', '#7f98ff'), at: [-0.5, 0.86], size: 6 },
      { make: singingStar('#6fd0ff', '#6fc0ff'), at: [0, 0.78], turn: 85, size: 11 },
      { make: singingStar('#c0a0ff', '#a98aff'), at: [0, 0.78], turn: 225, size: 11 },
    ],
    pass: [
      { make: flyingNotes, y: [0.58, 0.82], size: 3.6, seconds: 25, every: 34, delay: 3 },
      { make: galleon('#3a4cc8', '#e2b45c', '#dfe5fb', '#8fa4ff'), y: [0.8, 0.66], size: 3.6, seconds: 29, every: 57, delay: 30, back: true },
    ],
    air: { shape: 'dot', colors: ['#a8b8ff', '#8fe0ff', '#e0d0ff'], count: 110, size: 0.05, wind: [0.08, 0.3, 0.04], sway: 0.6, opacity: 0.95, light: true, blink: 2.4 },
  },
  // 9 · Prism Heaven: prisma, podul-curcubeu, curcubeie pe cer, păsări de hârtie.
  {
    land: [greatPrism, rainbowBridge],
    hang: [
      { make: skyRainbow, at: [-0.1, 0.42], size: 26, far: 378 },
      { make: skyRainbow, at: [0, 0.4], turn: 95, size: 28, far: 378 },
      { make: skyRainbow, at: [0, 0.4], turn: 190, size: 30, far: 378 },
      { make: skyRainbow, at: [0, 0.4], turn: 280, size: 28, far: 378 },
    ],
    pass: [
      { make: paperCranes, y: [0.6, 0.84], size: 3.4, seconds: 25, every: 36, delay: 3 },
      { make: prismStar, y: [0.98, 0.64], size: 2.4, far: 260, seconds: 3, every: 12, delay: 7, span: 46, back: true },
    ],
    air: { shape: 'dot', colors: ['#ff9ab0', '#ffe08a', '#9af0b8', '#8fdcff', '#c8a8ff', '#ffffff'], count: 130, size: 0.05, wind: [0.08, 0.1, 0.05], sway: 0.5, opacity: 1, light: true, blink: 3 },
  },
  // 10 · The First Light: templul, clopotul, scara din cer, raze, porumbei, pene.
  {
    land: [lightTemple, goldenBell],
    hang: [
      { make: sunburst, at: [-0.12, 0.76], size: 34, far: 384 },
      { make: sunburst, at: [0.05, 0.82], turn: 180, size: 34, far: 384 },
      { make: skyStairs, at: [0, 0.7], turn: 80, size: 8, bob: 0.03 },
      { make: skyStairs, at: [0, 0.7], turn: 265, size: 8, bob: 0.03 },
    ],
    pass: [
      { make: doves, y: [0.58, 0.8], size: 3.4, seconds: 24, every: 35, delay: 3 },
      { make: wingedShip, y: [0.84, 0.7], size: 3.8, seconds: 30, every: 59, delay: 29, back: true },
    ],
    air: { shape: 'leaf', colors: ['#ffffff', '#fff4d8', '#ffe9b0'], count: 46, size: 0.12, wind: [0.2, -0.3, 0.1], sway: 0.7, opacity: 1, light: true },
  },
  // 11 · Violet Abyss: tentacule, monolitul, materia din gaura neagră, luna spartă, corabia-fantomă.
  {
    land: [riftTentacles, floatingMonolith],
    hang: [
      { make: matterSpiral, at: [-0.6, 0.74], size: 11, far: 352 },
      { make: shatteredMoon, at: [0, 0.76], turn: 85, size: 9 },
      { make: shatteredMoon, at: [0, 0.76], turn: 255, size: 9 },
    ],
    pass: [
      { make: ghostShip, y: [0.62, 0.8], size: 4.6, seconds: 29, every: 40, delay: 3 },
      { make: shootingStar('#ff9af0', 11), y: [0.98, 0.62], size: 2.2, far: 260, seconds: 2.7, every: 11, delay: 7, span: 46, back: true },
    ],
    air: { shape: 'dot', colors: ['#d8a0ff', '#ff9af0', '#a060ff'], count: 130, size: 0.05, wind: [-0.1, 0.35, 0.05], sway: 0.45, opacity: 0.95, light: true, blink: 5 },
  },
];
