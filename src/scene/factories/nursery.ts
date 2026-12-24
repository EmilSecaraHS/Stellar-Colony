// Fabricile sectorului 6, Star Nursery: jucării și nori în culori pastel, printre care cresc stelele mici.
// Fiecare o îngrijește mai departe pe cea lăsată de fabrica dinainte (poveștile sunt în config.ts).
import { ConeGeometry, Group } from 'three';
import { around, ball, box, dome, gem, glass, glow, hoop, horizon, mosaic, moving, part, ring, solid, still, strut, tube, turned, type Builder } from '../parts';

const PINK = solid('#f7a3c2');
const MINT = solid('#9fe2cd');
const SKY = solid('#a3d2f8');
const CREAM = solid('#fff1dc');
const LILAC = solid('#c6b0f2');
const PEACH = solid('#ffc79f');
const PLUM = solid('#6d5590');
const CLOUD = solid('#ffffff', '#ffd6ea', 0.25);

/** Un norișor: bila mare și două mai mici, de o parte și de alta. */
const puff = (x: number, y: number, z: number, r: number, m = CLOUD) => [ball(m, r, x, y, z), ball(m, r * 0.72, x + r * 0.85, y - r * 0.18, z + r * 0.1), ball(m, r * 0.66, x - r * 0.85, y - r * 0.2, z)];

/** Leagănul de praf: se leagănă încet, cu o stea agățată deasupra. */
const dustCradle: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, tube(PLUM, 0.5, 0.56, 0.1, 0, 0, 0, 10), hoop(PINK, 0.5, 0.03, 0, 0.1), strut(CREAM, 0.03, [0, 0.08, -0.44], [0, 1.02, -0.36]), strut(CREAM, 0.026, [0, 1.02, -0.36], [0, 1.08, 0]));
  const cradle = moving(
    g,
    0.62,
    ...[-0.2, 0.2].map((z) => turned(ring(CREAM, 0.44, 0.032, 0, 0, z, 14, Math.PI), 0, 0, Math.PI)),
    tube(SKY, 0.38, 0.27, 0.26, 0, -0.28, 0, 10),
    hoop(CREAM, 0.38, 0.028, 0, -0.02),
    ...puff(0.1, -0.02, 0.1, 0.13),
    ...puff(-0.16, -0.02, -0.08, 0.12, PINK),
    ball(lamp, 0.15, 0, 0.05, 0),
  );
  const star = moving(g, 0.9, gem(lamp, 0.075, 0.2, 0, -0.1), strut(CREAM, 0.008, [0, 0.08, 0], [0, 0.18, 0]));
  return {
    detail: g,
    height: 1.08,
    animate: (t) => {
      cradle.rotation.z = 0.2 * Math.sin(t * 1.6);
      star.rotation.y = t * 1.2;
    },
  };
};

/** Putineiul de nebuloasă: mașina de vată de zahăr, cu norul care crește pe băț. */
const nebulaChurn: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    tube(PLUM, 0.48, 0.54, 0.1, 0, 0, 0, 12),
    tube(PINK, 0.42, 0.42, 0.3, 0, 0.1, 0, 12),
    ...around(6, 0.42).map(({ angle, x, z }) => turned(box(CREAM, 0.1, 0.3, 0.02, x, 0.1, z), 0, angle)),
    tube(MINT, 0.54, 0.44, 0.13, 0, 0.4, 0, 16),
    hoop(CREAM, 0.54, 0.026, 0, 0.53),
    hoop(lamp, 0.36, 0.018, 0, 0.53),
  );
  const swirl = moving(g, 0.56, tube(CREAM, 0.022, 0.022, 0.36), ...puff(0, 0.3, 0, 0.21, PINK), ...puff(0.02, 0.46, 0.02, 0.15), ball(LILAC, 0.13, -0.05, 0.36, 0.15), ball(CLOUD, 0.12, 0.08, 0.34, -0.15));
  const threads = moving(g, 0.52, ...around(3, 0.36).map(({ x, z }) => ball(lamp, 0.045, x, 0.03, z, 0)));
  return {
    detail: g,
    height: 1.16,
    animate: (t) => {
      swirl.rotation.y = t * 1.8;
      const grow = 0.86 + 0.14 * Math.sin(t * 0.9);
      swirl.scale.set(grow, 0.92 + 0.08 * Math.sin(t * 0.9), grow);
      threads.rotation.y = -t * 3.2;
    },
  };
};

/** Culegătorul de rouă: trei flori-pâlnie, din care picură lumina într-un bol. */
const dewCollector: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const flowers = [
    { x: -0.3, z: 0.02, y: 0.82, m: PINK },
    { x: 0.3, z: -0.06, y: 0.98, m: LILAC },
    { x: 0.02, z: -0.32, y: 1.14, m: PEACH },
  ];
  still(
    g,
    tube(PLUM, 0.5, 0.56, 0.1, 0, 0, 0, 10),
    tube(CREAM, 0.3, 0.18, 0.2, 0, 0.1, 0.1, 12),
    tube(lamp, 0.26, 0.26, 0.02, 0, 0.28, 0.1, 12),
    ...flowers.flatMap(({ x, z, y, m }) => [
      strut(MINT, 0.035, [x * 1.3, 0.08, z * 1.2], [x, y - 0.12, z], 0.028),
      tube(m, 0.24, 0.05, 0.2, x, y - 0.12, z, 8),
      hoop(CREAM, 0.235, 0.02, x, y + 0.08, z, 8),
      ball(lamp, 0.06, x, y + 0.04, z, 0),
      turned(box(MINT, 0.16, 0.02, 0.07, x * 1.3, y * 0.42, z + 0.04), 0, x * 2, 0.5),
    ]),
  );
  const drops = flowers.map(({ x, z }) => moving(g, 0.6, gem(lamp, 0.04, 0.12, x * 0.72, -0.06, z * 0.7 + 0.03)));
  return {
    detail: g,
    height: 1.24,
    animate: (t) => {
      drops.forEach((drop, i) => {
        const p = (t * 0.6 + i / 3) % 1;
        drop.position.y = flowers[i].y - 0.2 - p * p * (flowers[i].y - 0.52);
        drop.scale.setScalar(Math.min(p * 6, 1));
      });
    },
  };
};

/** Incubatorul de scântei: trei ouă calde sub un clopot de sticlă; din când în când, unul tresare. */
const sparkIncubator: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    tube(PLUM, 0.54, 0.6, 0.1, 0, 0, 0, 12),
    tube(SKY, 0.5, 0.5, 0.16, 0, 0.1, 0, 12),
    hoop(CREAM, 0.5, 0.03, 0, 0.27),
    ...around(8, 0.5).map(({ x, z }) => ball(lamp, 0.03, x, 0.18, z, 0)),
    ...around(9, 0.28).map(({ angle, x, z }, i) => turned(box(i % 2 ? PEACH : CREAM, 0.24, 0.05, 0.06, x, 0.27, z), 0, angle, i % 2 ? 0.2 : -0.2)),
    ball(CREAM, 0.055, 0, 0.83, 0, 0),
  );
  const spots = [
    { x: -0.17, z: 0.08, m: PINK },
    { x: 0.17, z: 0.06, m: MINT },
    { x: 0, z: -0.16, m: LILAC },
  ];
  const eggs = spots.map(({ x, z, m }) => {
    const egg = moving(g, 0.29, tube(lamp, 0.127, 0.127, 0.03, 0, 0.12, 0, 10), dome(m, 0.13, 0, 0.14), ball(m, 0.128, 0, 0.11));
    egg.position.set(x, 0.29, z);
    egg.scale.y = 1.2;
    return egg;
  });
  still(g, dome(glass('#e4f4ff', 0.3), 0.5, 0, 0.28));
  return {
    detail: g,
    height: 0.9,
    animate: (t) => {
      eggs.forEach((egg, i) => {
        const wake = Math.max(0, Math.sin(t * 0.9 + i * 2.1)) ** 6;
        egg.rotation.z = 0.28 * wake * Math.sin(t * 18);
      });
      lamp.color.set(light).multiplyScalar(0.85 + 0.15 * Math.sin(t * 2.4));
    },
  };
};

/** Turnul cu cântece de leagăn: o cutie muzicală cu etaje, sub o semilună care se leagănă. */
const lullabyTower: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(
    g,
    tube(PLUM, 0.46, 0.52, 0.1, 0, 0, 0, 10),
    tube(PINK, 0.32, 0.4, 0.38, 0, 0.1, 0, 10),
    hoop(CREAM, 0.33, 0.03, 0, 0.48),
    tube(CREAM, 0.26, 0.3, 0.34, 0, 0.5, 0, 10),
    hoop(LILAC, 0.27, 0.028, 0, 0.84),
    tube(SKY, 0.2, 0.24, 0.28, 0, 0.86, 0, 10),
    hoop(CREAM, 0.21, 0.026, 0, 1.14),
    ...[0.3, 0.66, 1].flatMap((y, i) => around(5 - i, 0.39 - i * 0.085).map(({ angle, x, z }) => turned(box(lamp, 0.07, 0.12, 0.03, x * 0.94, y - 0.06, z * 0.94), 0, angle))),
    ...puff(0.36, 0.16, 0.3, 0.12),
    ...puff(-0.38, 0.15, 0.2, 0.11, PINK),
  );
  // Cheița cutiei muzicale.
  const key = moving(g, 0.32, turned(tube(CREAM, 0.022, 0.022, 0.16, 0, -0.08), 0, 0, Math.PI / 2), ring(CREAM, 0.055, 0.02, 0.1, 0.05, 0, 10), ring(CREAM, 0.055, 0.02, 0.1, -0.05, 0, 10));
  key.position.x = 0.48;
  const moon = moving(g, 1.44, turned(ring(lamp, 0.17, 0.055, 0, 0, 0, 16, Math.PI * 1.25), 0, 0, Math.PI * 0.62), gem(CREAM, 0.045, 0.12, 0.07, -0.05));
  const notes = [0, 1, 2].map(() => moving(g, 1.2, ball(lamp, 0.035, 0.3, 0, 0, 0), box(lamp, 0.014, 0.12, 0.014, 0.33, 0), box(lamp, 0.05, 0.022, 0.014, 0.35, 0.1)));
  return {
    detail: g,
    height: 1.72,
    animate: (t) => {
      key.rotation.x = t * 1.6;
      moon.rotation.z = 0.22 * Math.sin(t * 1.3);
      notes.forEach((note, i) => {
        const p = (t * 0.28 + i / 3) % 1;
        note.position.y = 0.95 + p * 0.55;
        note.rotation.y = i * 2.1 + p * 2.4;
        note.scale.setScalar(Math.sin(p * Math.PI));
      });
    },
  };
};

/** Caruselul de nori: cinci norișori urcă și coboară pe barele lor, sub un cort în dungi. */
const cloudCarousel: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  still(g, tube(PLUM, 0.62, 0.68, 0.1, 0, 0, 0, 14), tube(CREAM, 0.58, 0.58, 0.07, 0, 0.1, 0, 14), hoop(lamp, 0.58, 0.018, 0, 0.17), tube(PINK, 0.09, 0.11, 0.9, 0, 0.16, 0, 8));
  // Cortul: felii în patru culori, lipite într-o singură bucată.
  const colors = [PINK, CREAM, SKY, CREAM, MINT, CREAM, LILAC, CREAM, PEACH, CREAM];
  const tent = mosaic(
    g,
    1.06,
    ...colors.map((m, i) => part(new ConeGeometry(0.62, 0.32, 2, 1, false, (i / colors.length) * Math.PI * 2, (Math.PI * 2) / colors.length), m, 0, 0.18)),
    hoop(CREAM, 0.6, 0.032, 0, 0.02, 0, 20),
    ball(PINK, 0.06, 0, 0.37, 0, 0),
  );
  const riders = around(5, 0.42).map(({ x, z }, i) => {
    const rider = moving(tent, -0.5, ...puff(0, 0, 0, 0.1, i % 2 ? PINK : CLOUD), tube(CREAM, 0.012, 0.012, 0.24, 0, 0.04, 0, 5), ball(lamp, 0.035, 0, 0.1, 0.05, 0));
    rider.position.set(x, -0.5, z);
    return rider;
  });
  return {
    detail: g,
    height: 1.46,
    animate: (t) => {
      tent.rotation.y = t * 0.5;
      riders.forEach((rider, i) => (rider.position.y = -0.5 + 0.12 * Math.sin(t * 1.8 + i * 2.5)));
    },
  };
};

/** Steaua nou-născută: durdulie, pe un nor, cu ochii ei; clipește și țopăie. */
const newbornStar: Builder = (light) => {
  const g = new Group();
  const body = solid('#ffe59a', '#ffc94a', 0.55);
  const ink = solid('#4a3560');
  still(g, tube(PLUM, 0.5, 0.56, 0.09, 0, 0, 0, 10), ...puff(0, 0.26, 0, 0.27), ...puff(0.22, 0.2, 0.22, 0.17), ...puff(-0.24, 0.2, 0.2, 0.16, PINK), ...puff(0, 0.2, -0.26, 0.2, SKY));
  const star = moving(
    g,
    0.92,
    ball(body, 0.27, 0, 0, 0, 1),
    ...Array.from({ length: 5 }, (_, i) => {
      const angle = Math.PI / 2 + (i / 5) * Math.PI * 2;
      return strut(body, 0.19, [Math.cos(angle) * 0.14, Math.sin(angle) * 0.14, 0], [Math.cos(angle) * 0.47, Math.sin(angle) * 0.47, 0], 0.045, 6);
    }),
    ball(PINK, 0.05, -0.17, -0.05, 0.215, 0),
    ball(PINK, 0.05, 0.17, -0.05, 0.215, 0),
    turned(ring(ink, 0.05, 0.014, 0, -0.04, 0.265, 8, Math.PI), 0.1, 0, Math.PI),
  );
  const eyes = moving(star, 0.05, ball(ink, 0.042, -0.1, 0, 0.245, 1), ball(ink, 0.042, 0.1, 0, 0.245, 1));
  const shine = glow(light, 0.3);
  const halo = moving(g, 0.92, ring(shine, 0.56, 0.02, 0, 0, -0.06, 30));
  return {
    detail: g,
    height: 1.5,
    animate: (t) => {
      const hop = Math.abs(Math.sin(t * 1.5));
      star.position.y = 0.88 + 0.08 * hop;
      star.scale.set(1 + 0.05 * (1 - hop), 0.95 + 0.05 * hop, 1);
      star.rotation.z = 0.1 * Math.sin(t * 1.5);
      eyes.scale.y = t % 3.4 < 0.14 ? 0.12 : 1;
      halo.position.y = star.position.y;
      halo.scale.setScalar(0.94 + 0.08 * Math.sin(t * 2));
      shine.opacity = 0.35 + 0.2 * Math.sin(t * 2);
    },
  };
};

/** Poarta din semilună: se trece prin inima unei luni mari, printre stele agățate. */
const moonlitGate: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.88;
  const moon = solid('#fff4d8', '#ffe2a8', 0.35);
  const arc = 16;
  still(
    g,
    tube(PLUM, 0.6, 0.66, 0.1, 0, 0, 0, 12),
    ...puff(-0.34, 0.2, 0.14, 0.19),
    ...puff(0.34, 0.2, 0.12, 0.18, PINK),
    ...puff(0, 0.18, 0.24, 0.15, SKY),
    // Semiluna: un arc tot mai subțire spre vârfuri.
    ...Array.from({ length: arc }, (_, i) => {
      const [a, b] = [i, i + 1].map((k) => Math.PI * 0.42 + (k / arc) * Math.PI * 1.66);
      const thick = (k: number) => 0.015 + 0.125 * Math.sin((k / arc) * Math.PI);
      return strut(moon, thick(i), [Math.cos(a) * 0.5, Y + Math.sin(a) * 0.5, 0], [Math.cos(b) * 0.5, Y + Math.sin(b) * 0.5, 0], thick(i + 1), 8);
    }),
  );
  const sky = horizon(light, 0.42, Y);
  g.add(sky);
  const stars = [
    { x: 0.44, y: 1.2, r: 0.075 },
    { x: 0.6, y: 0.94, r: 0.055 },
    { x: 0.32, y: 1.44, r: 0.05 },
  ].map(({ x, y, r }) => {
    const star = moving(g, y, gem(lamp, r, r * 2.8, 0, -r * 1.4), turned(gem(lamp, r * 0.8, r * 2.2, r * 1.1, 0), 0, 0, Math.PI / 2));
    star.position.x = x;
    return star;
  });
  return {
    detail: g,
    height: 1.52,
    animate: (t) => {
      sky.rotation.z = -t * 1.2;
      stars.forEach((star, i) => star.scale.setScalar(0.8 + 0.25 * Math.sin(t * 2.2 + i * 2)));
    },
  };
};

export const NURSERY: readonly Builder[] = [dustCradle, nebulaChurn, dewCollector, sparkIncubator, lullabyTower, cloudCarousel, newbornStar, moonlitGate];
