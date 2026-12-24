// Fabricile sectorului 9, Prism Heaven: sticlă și porțelan alb, cu toate culorile. Fiecare duce mai departe lumina
// despicată de fabrica dinainte (poveștile sunt în config.ts). Piesele colorate se lipesc cu `mosaic`, ca o clădire
// cu șase culori să se deseneze la fel de repede ca una cu două.
import { CylinderGeometry, Group, LatheGeometry, Mesh, MeshLambertMaterial, Vector2 } from 'three';
import { around, ball, box, cone, gem, glass, glow, hoop, horizon, mosaic, moving, part, ring, solid, still, strut, tube, turned, type Builder } from '../parts';

const WHITE = solid('#ffffff');
const PEARL = solid('#e6ecfb');
const SLATE = solid('#7582b6');
/** Roșu, portocaliu, galben, verde, albastru, violet. */
const COLORS = ['#ff5c6c', '#ff9f47', '#ffdf52', '#63e084', '#45b2ff', '#a274ff'].map((css) => solid(css));
const hue = (i: number) => COLORS[((i % COLORS.length) + COLORS.length) % COLORS.length];

/** Moara de culori: șase palete colorate și grămăjoarele de praf pe care le macină. */
const colorMill: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  mosaic(
    g,
    0,
    tube(SLATE, 0.6, 0.66, 0.09, 0, 0, 0, 12),
    tube(WHITE, 0.17, 0.27, 0.62, 0, 0.09, -0.1, 10),
    cone(PEARL, 0.21, 0.2, 0, 0.71, -0.1, 10),
    turned(tube(SLATE, 0.045, 0.045, 0.2, 0, 0.6, 0.06, 8), Math.PI / 2),
    ...COLORS.map((m, i) => {
      const angle = ((i - 2.5) / 6) * Math.PI * 1.15;
      return cone(m, 0.13, 0.16, Math.sin(angle) * 0.46, 0.08, Math.cos(angle) * 0.46 - 0.02, 8);
    }),
  );
  still(g, box(lamp, 0.1, 0.16, 0.03, 0, 0.12, 0.15));
  const sails = mosaic(
    g,
    0.7,
    ball(WHITE, 0.07, 0, 0, 0.02),
    ...COLORS.map((m, i) => {
      const angle = (i / 6) * Math.PI * 2;
      const sail = turned(box(m, 0.15, 0.32, 0.025, 0, 0.09), 0, 0.35);
      sail.updateMatrix();
      sail.geometry.applyMatrix4(sail.matrix).rotateZ(angle);
      return part(sail.geometry, m);
    }),
  );
  sails.position.z = 0.17;
  return {
    detail: g,
    height: 1.14,
    animate: (t) => {
      sails.rotation.z = -t * 1.3;
      lamp.color.set(light).multiplyScalar(0.8 + 0.2 * Math.sin(t * 3));
    },
  };
};

/** Presa de curcubeu: doi cilindri albi din care iese o panglică în șase culori. */
const rainbowPress: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  // Panglica: un arc de șase benzi, de la cilindri până în coșul din față.
  const steps = 7;
  const path = (p: number): [number, number] => [0.52 + 0.24 * Math.sin(p * Math.PI) - 0.42 * p, -0.1 + 0.62 * p];
  mosaic(
    g,
    0,
    box(SLATE, 1.24, 0.1, 1.16),
    ...[-0.5, 0.5].flatMap((x) => [box(PEARL, 0.12, 0.86, 0.36, x, 0.1, -0.24), box(SLATE, 0.16, 0.07, 0.4, x, 0.96, -0.24)]),
    box(WHITE, 0.88, 0.14, 0.2, 0, 0.1, 0.44),
    ...COLORS.flatMap((m, i) =>
      Array.from({ length: steps }, (_, k) => {
        const [[y0, z0], [y1, z1]] = [path(k / steps), path((k + 1) / steps)];
        const x = -0.33 + i * 0.132;
        const piece = box(m, 0.132, Math.hypot(y1 - y0, z1 - z0) + 0.02, 0.03, 0, 0);
        piece.position.set(x, (y0 + y1) / 2, (z0 + z1) / 2);
        piece.rotation.x = Math.atan2(z1 - z0, y1 - y0);
        return piece;
      }),
    ),
  );
  const rollers = [0.4, 0.68].map((y) => {
    const roller = moving(g, y, turned(tube(WHITE, 0.13, 0.13, 0.86, 0, -0.43, 0, 12), 0, 0, Math.PI / 2), ...around(4, 0.13).map(({ x, z }) => box(lamp, 0.8, 0.02, 0.02, 0, x - 0.01, z)));
    roller.position.z = -0.24;
    return roller;
  });
  return {
    detail: g,
    height: 1.06,
    animate: (t) => {
      rollers[0].rotation.x = -t * 1.5;
      rollers[1].rotation.x = t * 1.5;
    },
  };
};

/** Rafinăria de baloane: un balon de sticlă din care ies bule, câte una de fiecare culoare. */
const bubbleRefinery: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  mosaic(
    g,
    0,
    tube(SLATE, 0.54, 0.6, 0.1, 0, 0, 0, 12),
    tube(WHITE, 0.34, 0.42, 0.12, 0, 0.1, 0, 12),
    hoop(PEARL, 0.17, 0.03, 0, 0.9, 0, 14),
    ...[0, 1, 2].flatMap((i) => {
      const { x, z } = around(3, 0.46, 0.5)[i];
      return [tube(WHITE, 0.09, 0.11, 0.26, x, 0.1, z, 8), tube(hue(i * 2), 0.092, 0.092, 0.09, x, 0.18, z, 8), strut(PEARL, 0.022, [x, 0.36, z], [x * 0.5, 0.46, z * 0.5])];
    }),
  );
  still(g, ball(lamp, 0.13, 0, 0.44, 0), hoop(lamp, 0.35, 0.016, 0, 0.23));
  still(g, ball(glass('#dcecff', 0.32), 0.3, 0, 0.5, 0, 2), tube(glass('#f2f8ff', 0.4), 0.15, 0.13, 0.2, 0, 0.72, 0, 12));
  const bubbles = COLORS.map((m) => {
    const bubble = new Mesh(ball(m, 0.1, 0, 0, 0, 1).geometry, new MeshLambertMaterial({ color: m.color, emissive: m.color, emissiveIntensity: 0.35, transparent: true, opacity: 0.62, depthWrite: false }));
    g.add(bubble);
    return bubble;
  });
  return {
    detail: g,
    height: 1.42,
    animate: (t) => {
      bubbles.forEach((bubble, i) => {
        const p = (t * 0.2 + i / 6) % 1;
        const angle = i * 1.05 + p * 2;
        bubble.position.set(Math.sin(angle) * 0.42 * p, 0.62 + p * 0.78, Math.cos(angle) * 0.42 * p);
        bubble.scale.setScalar(0.35 + 0.75 * Math.sin(Math.min(p * 1.15, 1) * Math.PI));
      });
    },
  };
};

/** Reactorul-caleidoscop: un tub cu șase fețe, în care cioburile fac mereu alt desen. */
const kaleidoscopeReactor: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.76;
  const barrel = turned(part(new CylinderGeometry(0.46, 0.38, 0.72, 6, 1, true), WHITE, 0, Y, -0.04), Math.PI / 2, Math.PI / 6);
  mosaic(
    g,
    0,
    box(SLATE, 1.1, 0.1, 0.9),
    ...[-0.34, 0.34].flatMap((x) => [strut(PEARL, 0.055, [x, 0.1, 0.16], [x * 0.7, Y - 0.26, 0.12]), strut(PEARL, 0.055, [x, 0.1, -0.24], [x * 0.7, Y - 0.24, -0.2])]),
    barrel,
    turned(part(new CylinderGeometry(0.4, 0.4, 0.03, 6), SLATE, 0, Y, 0.2), Math.PI / 2, Math.PI / 6),
    turned(ring(PEARL, 0.45, 0.045, 0, Y, 0.33, 6), 0, 0, Math.PI / 6),
    ...COLORS.map((m, i) => {
      const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
      return ball(m, 0.06, Math.cos(angle) * 0.46, Y + Math.sin(angle) * 0.46, 0.34, 0);
    }),
  );
  const flower = (from: number, r: number, size: number, turn: number) =>
    mosaic(
      g,
      Y,
      ...COLORS.map((_, i) => {
        const angle = (i / 6) * Math.PI * 2;
        const shard = gem(hue(i + turn), size, size * 3.1, 0, from);
        shard.updateMatrix();
        shard.geometry.applyMatrix4(shard.matrix).scale(1, 1, 0.35).rotateZ(angle);
        return part(shard.geometry, hue(i + turn), 0, 0, r);
      }),
    );
  const outer = flower(0.1, 0.25, 0.085, 0);
  const inner = flower(0.01, 0.29, 0.06, 3);
  const eye = moving(g, Y, ball(lamp, 0.075, 0, 0, 0.31));
  return {
    detail: g,
    height: 1.3,
    animate: (t) => {
      const fold = 0.9 + 0.1 * Math.sin(t * 1.4);
      outer.rotation.z = t * 0.5;
      inner.rotation.z = -t * 0.8;
      outer.scale.set(fold, fold, 1);
      inner.scale.set(2 - fold, 2 - fold, 1);
      eye.scale.set(1 + 0.2 * Math.sin(t * 3), 1 + 0.2 * Math.sin(t * 3), 1);
    },
  };
};

/** Farul de spectru: un turn alb cu brâie colorate; lumina din vârf iese în șase raze. */
const spectrumLighthouse: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const width = (y: number) => 0.34 - 0.13 * y;
  mosaic(
    g,
    0,
    tube(SLATE, 0.56, 0.62, 0.1, 0, 0, 0, 12),
    ...[0, 1, 2, 3, 4, 5].flatMap((i) => {
      const y = 0.1 + i * 0.2;
      return [tube(WHITE, width(y + 0.12), width(y), 0.13, 0, y, 0, 12), tube(hue(i), width(y + 0.2) + 0.012, width(y + 0.13) + 0.012, 0.07, 0, y + 0.13, 0, 12)];
    }),
    tube(PEARL, 0.27, 0.2, 0.06, 0, 1.3, 0, 12),
    hoop(SLATE, 0.26, 0.014, 0, 1.42, 0, 14),
    ...around(6, 0.26).map(({ x, z }) => tube(SLATE, 0.01, 0.01, 0.08, x, 1.35, z, 4)),
    cone(PEARL, 0.2, 0.2, 0, 1.62, 0, 10),
    ball(WHITE, 0.035, 0, 1.84, 0, 0),
  );
  still(g, ball(lamp, 0.1, 0, 1.49, 0), box(lamp, 0.09, 0.14, 0.03, 0, 0.14, 0.33), tube(glass('#f2f8ff', 0.35), 0.15, 0.15, 0.26, 0, 1.36, 0, 10));
  const rays = COLORS.map((m, i) => {
    const angle = (i / 6) * Math.PI * 2;
    return strut(glow(`#${m.color.getHexString()}`, 0.55), 0.03, [Math.sin(angle) * 0.13, 0, Math.cos(angle) * 0.13], [Math.sin(angle) * 0.7, 0, Math.cos(angle) * 0.7], 0.1, 5);
  });
  const beams = moving(g, 1.49, ...rays);
  return {
    detail: g,
    height: 1.86,
    animate: (t) => {
      beams.rotation.y = t * 0.8;
      lamp.color.set(light).multiplyScalar(0.9 + 0.2 * Math.sin(t * 4));
    },
  };
};

/** Cubul cromatic: un cub cu fețe colorate, ale cărui etaje se răsucesc pe rând. */
const chromaCube: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const S = 0.215;
  mosaic(g, 0, tube(SLATE, 0.54, 0.6, 0.1, 0, 0, 0, 4), tube(WHITE, 0.32, 0.42, 0.14, 0, 0.1, 0, 4), ...around(4, 0.5, Math.PI / 4).map(({ x, z }, i) => gem(hue(i + 1), 0.06, 0.2, x, 0.08, z)));
  still(g, hoop(lamp, 0.3, 0.02, 0, 0.27, 0, 4), tube(lamp, 0.04, 0.1, 0.12, 0, 0.24, 0, 6));
  const cube = new Group();
  cube.position.y = 0.88;
  g.add(cube);
  const layers = [-1, 0, 1].map((row) =>
    mosaic(
      cube,
      row * S,
      box(WHITE, S * 2.96, S * 0.96, S * 2.96, 0, -S * 0.48),
      ...[0, 1, 2, 3].flatMap((side) =>
        [-1, 0, 1].map((column) => {
          const sticker = box(hue(side * 2 + column * (row + 2) + row + 6), S * 0.8, S * 0.8, 0.02, column * S, -S * 0.4, S * 1.49);
          sticker.updateMatrix();
          return part(sticker.geometry.applyMatrix4(sticker.matrix).rotateY((side * Math.PI) / 2), sticker.material as MeshLambertMaterial);
        }),
      ),
      ...(row === 1 ? [-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => box(hue(a * 2 + b + 6), S * 0.8, 0.02, S * 0.8, a * S, S * 0.48, b * S))) : []),
    ),
  );
  return {
    detail: g,
    height: 1.4,
    animate: (t) => {
      cube.position.y = 0.88 + 0.03 * Math.sin(t * 1.4);
      cube.rotation.y = 0.5 + t * 0.15;
      // Câte un sfert de tură, pe rând: etajul de sus, cel din mijloc, cel de jos.
      layers.forEach((layer, i) => {
        const p = (t / 4.5 + i / 3) % 1;
        const turn = Math.min(p * 4, 1);
        layer.rotation.y = (Math.PI / 2) * turn * turn * (3 - 2 * turn);
      });
    },
  };
};

/** Soarele de diamant: un briliant mare, din care lumina iese în șase culori. */
const diamondSun: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.98;
  mosaic(g, 0, tube(SLATE, 0.54, 0.6, 0.1, 0, 0, 0, 12), tube(WHITE, 0.36, 0.46, 0.12, 0, 0.1, 0, 12), ...around(3, 0.2).map(({ x, z }) => strut(PEARL, 0.035, [x * 1.4, 0.2, z * 1.4], [x * 0.55, 0.58, z * 0.55], 0.02)));
  still(g, hoop(lamp, 0.37, 0.02, 0, 0.22, 0, 20));
  const brilliant = new LatheGeometry([new Vector2(0, -0.42), new Vector2(0.37, 0.06), new Vector2(0.34, 0.14), new Vector2(0.2, 0.26), new Vector2(0, 0.26)], 10);
  const stone = moving(g, Y, part(brilliant, solid('#eaf6ff', '#9fd8ff', 0.35)));
  const heart = moving(g, Y, ball(lamp, 0.07, 0, 0.3, 0, 0));
  const rays = COLORS.map((m, i) => {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    return strut(glow(`#${m.color.getHexString()}`), 0.034, [Math.cos(angle) * 0.44, Math.sin(angle) * 0.44, 0], [Math.cos(angle) * 0.62, Math.sin(angle) * 0.62, 0], 0.006, 4);
  });
  const corona = moving(g, Y, ...rays);
  corona.position.z = -0.06;
  return {
    detail: g,
    height: 1.62,
    animate: (t) => {
      stone.rotation.y = t * 0.6;
      stone.position.y = heart.position.y = corona.position.y = Y + 0.025 * Math.sin(t * 1.5);
      corona.rotation.z = t * 0.35;
      corona.scale.setScalar(0.94 + 0.06 * Math.sin(t * 2.6));
      heart.scale.setScalar(0.8 + 0.35 * Math.max(0, Math.sin(t * 2.2)));
    },
  };
};

/** Poarta curcubeului: șase arce colorate, cu câte un nor la fiecare capăt. */
const rainbowGate: Builder = (light) => {
  const g = new Group();
  const lamp = glow(light);
  const Y = 0.72;
  const cloud = (x: number) => [ball(WHITE, 0.2, x, 0.26, 0.04), ball(PEARL, 0.15, x + 0.12, 0.2, 0.16), ball(WHITE, 0.14, x - 0.12, 0.2, 0.14), ball(PEARL, 0.14, x, 0.2, -0.16)];
  mosaic(
    g,
    0,
    box(SLATE, 1.34, 0.1, 0.7),
    ...cloud(-0.52),
    ...cloud(0.52),
    ...COLORS.flatMap((m, i) => {
      const r = 0.68 - i * 0.05;
      return [ring(m, r, 0.028, 0, Y, 0, 26, Math.PI), ...[-r, r].map((x) => tube(m, 0.028, 0.028, Y - 0.1, x, 0.1, 0, 5))];
    }),
  );
  const sky = horizon(light, 0.385, Y);
  g.add(sky);
  still(g, ring(lamp, 0.395, 0.014, 0, Y, 0.02, 26));
  const sparks = [0, 1, 2].map(() => moving(g, Y, gem(lamp, 0.045, 0.15, 0, -0.07)));
  return {
    detail: g,
    height: 1.46,
    animate: (t) => {
      sky.rotation.z = -t * 1.2;
      sparks.forEach((spark, i) => {
        const p = (t * 0.25 + i / 3) % 1;
        const angle = Math.PI * (1 - p);
        spark.position.set(Math.cos(angle) * 0.56, Y + Math.sin(angle) * 0.56, 0.08);
        spark.rotation.y = t * 4;
        spark.scale.setScalar(0.5 + 0.7 * Math.sin(p * Math.PI));
      });
    },
  };
};

export const PRISM: readonly Builder[] = [colorMill, rainbowPress, bubbleRefinery, kaleidoscopeReactor, spectrumLighthouse, chromaCube, diamondSun, rainbowGate];
