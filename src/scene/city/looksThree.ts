// Orașele sezonului 3: case crescute, nu construite. Căsuțe în copaci, scoici, ciuperci, pagode pe piloni, faguri,
// coconi și ghinde.
import { ball, box, cone, dome, hoop, leaf, petal, solid, squash, strut, tube, turned } from '../parts';
import type { Block, CityLook } from './block';

/** O coroană de frunze: câteva bile lipite. */
const crown = (b: Block, colors: readonly string[], r: number, y: number, x = 0, z = 0) => {
  b.add(squash(ball(solid(colors[0]), r, x, y, z), 0.72));
  for (let i = 0; i < 4; i++) {
    const turn = i * 1.57 + 0.5;
    b.add(squash(ball(solid(colors[(i + 1) % colors.length]), r * 0.62, x + Math.sin(turn) * r * 0.72, y - r * 0.18 + (i % 2) * r * 0.3, z + Math.cos(turn) * r * 0.72, 0), 0.8));
  }
};

/** O ciupercă: piciorul, pălăria și buricul aprins de sub ea. */
const mushroom = (b: Block, cap: string, stem: string, r: number, h: number, x = 0, z = 0, windows = true) => {
  if (windows) b.drum(stem, r * 0.42, r * 0.6, h, x, 0, z, { cols: 5, rows: Math.max(1, Math.round(h / 0.24)), fill: 0.5 }, 10);
  else b.tube(stem, r * 0.42, r * 0.6, h, x, 0, z, 10);
  b.halo(r * 0.62, 0.02, x, h + 0.005, z);
  b.add(squash(dome(solid(cap), r, x, h, z), 0.72));
  for (let i = 0; i < 5; i++) {
    const turn = i * 1.257 + r * 9;
    b.ball('#fff1d2', r * 0.12, x + Math.sin(turn) * r * 0.66, h + r * 0.5, z + Math.cos(turn) * r * 0.66);
  }
};

const LEAVES = ['#3f8f3c', '#5cb24a', '#2f7434'];

// ---------- 12 · Canopy: căsuțe în copaci, liane și un templu verde ----------

const canopy: CityLook = {
  walls: ['#a8703c', '#8a5a30', '#c08a4e'],
  roofs: ['#4f9a3c', '#7cbf4a', '#d8b05a'],
  trim: '#4a6a34',
  lights: ['#ffd27a', '#fff0a8', '#9cffb0'],
  glow: '#9cf08a',
  small: (b) => {
    const h = b.between(0.1, 0.2);
    for (const [x, z] of [[-0.11, -0.09], [0.11, -0.09], [-0.11, 0.09], [0.11, 0.09]]) b.tube('#6a4526', 0.014, 0.016, h, x, 0, z, 5);
    b.tower(b.wall(), 0.32, 0.2, 0.26, 0, h, 0, { rows: 1, cols: 2 });
    b.add(turned(cone(solid(b.roof()), 0.28, 0.24, 0, h + 0.19, 0, 7), 0, b.rand(), 0));
  },
  mid: (b) => {
    // Casa lungă a satului, cu acoperiș de frunze.
    b.box('#6a4526', 0.8, 0.09, 0.56);
    b.tower('#a8703c', 0.68, 0.28, 0.4, 0, 0.09, 0, { rows: 1, cols: 5 });
    for (let i = 0; i < 6; i++)
      for (const side of [-1, 1]) b.add(leaf(solid(LEAVES[i % 3]), [-0.4 + i * 0.16, 0.74, 0], [-0.4 + i * 0.16, 0.3, side * 0.36], 0.24, 0.02));
    b.box('#c08a4e', 0.94, 0.045, 0.045, 0, 0.72);
    b.pane(0.13, 0.2, 0, 0.09, 0.205);
    b.lamp(0.035, 0.42, 0.34, 0.28);
    b.lamp(0.035, -0.42, 0.34, 0.28);
  },
  tall: (b) => {
    const h = b.between(1.35, 1.6);
    b.tube('#7a5230', 0.12, 0.19, h, 0, 0, 0, 8);
    for (const turn of [0.3, 2.4, 4.4]) b.add(strut(solid('#7a5230'), 0.06, [Math.sin(turn) * 0.1, 0.2, Math.cos(turn) * 0.1], [Math.sin(turn) * 0.32, 0, Math.cos(turn) * 0.32], 0.03));
    // Două căsuțe pe trunchi, una peste alta.
    for (const [y, turn] of [[0.5, 0.5], [0.98, -0.6]]) {
      b.tube('#6a4526', 0.3, 0.27, 0.04, 0, y, 0, 10);
      b.at(Math.sin(turn) * 0.13, y + 0.04, Math.cos(turn) * 0.13, turn, 1, () => {
        b.tower(b.wall(), 0.24, 0.18, 0.18, 0, 0, 0, { rows: 1, cols: 2, lit: 1 });
        b.add(cone(solid(b.roof()), 0.2, 0.16, 0, 0.18, 0, 6));
      });
    }
    crown(b, LEAVES, 0.4, h + 0.12);
    b.lamp(0.035, 0.26, h - 0.12, 0.16);
    b.lamp(0.035, -0.24, h - 0.06, 0.2);
  },
  landmark: (b) => {
    // Templul: trepte de piatră cu mușchi, scara luminată și capul de jaguar din vârf.
    const steps = [
      [1.2, 0.3],
      [0.96, 0.3],
      [0.74, 0.28],
      [0.54, 0.26],
    ];
    let y = 0;
    steps.forEach(([w, h], i) => {
      b.tower(i % 2 ? '#8a9a6a' : '#76865a', w, h, w * 0.86, 0, y, -0.04, { rows: 1, cols: 7 - i, lit: 0.6, fill: 0.4 });
      b.box('#4f9a3c', w + 0.04, 0.035, w * 0.86 + 0.04, 0, y + h, -0.04);
      y += h + 0.035;
    });
    b.add(turned(box(solid('#a8b088'), 0.22, 1.42, 0.09, 0, -0.71 + 0.58, 0.4), -0.34, 0, 0));
    for (let i = 0; i < 7; i++) for (const x of [-0.13, 0.13]) b.lamp(0.022, x, 0.12 + i * 0.17, 0.6 - i * 0.06);
    b.tower('#8a9a6a', 0.4, 0.34, 0.34, 0, y, -0.04, { rows: 1, cols: 1, lit: 0 });
    b.pane(0.2, 0.24, 0, y, 0.13, 0, '#9cffb0');
    b.box('#d8b05a', 0.5, 0.07, 0.44, 0, y + 0.34, -0.04);
    for (const x of [-0.17, 0.17]) b.cone('#d8b05a', 0.07, 0.2, x, y + 0.41, -0.04, 4);
    for (const [x, z, h] of [[-0.62, 0.36, 0.5], [0.64, 0.3, 0.42]]) crown(b, LEAVES, 0.2, h, x, z);
    return { lights: [ball(solid('#7dffb0'), 0.12, 0, 0, 0)], at: [0, y + 0.62, -0.04], animate: (part, time) => (part.scale.setScalar(1 + 0.16 * Math.sin(time * 1.8)), (part.position.y = y + 0.64 + 0.03 * Math.sin(time * 1.1))) };
  },
};

// ---------- 13 · Pearlhaven: scoici, corali și un palat de sidef ----------

/** O spirală de melc: bile tot mai mici, urcând. */
const spiral = (b: Block, color: string, other: string, r: number, h: number, x = 0, z = 0) => {
  for (let i = 0; i < 6; i++) {
    const t = i / 6;
    b.add(squash(ball(solid(i % 2 ? other : color), r * (1 - t * 0.82), x, h * t + r * 0.45, z), 0.62));
  }
  b.add(cone(solid(color), r * 0.2, h * 0.32, x, h + r * 0.2, z, 6));
};

const pearl: CityLook = {
  walls: ['#ffd9c8', '#fff1e6', '#f7c8d8', '#cfeef2'],
  roofs: ['#ff8a7a', '#ff6a5e', '#5fc8d8', '#c88aff'],
  trim: '#d8b890',
  lights: ['#fff0b8', '#8ff4ff', '#ffc8e0'],
  glow: '#8ff0ff',
  small: (b) => {
    if (b.rand() > 0.5) {
      const r = b.between(0.15, 0.19);
      spiral(b, b.wall(), b.roof(), r, r * 1.7);
      b.pane(0.09, 0.12, 0, 0.02, r * 1.0);
    } else {
      // O căsuță de nisip cu o scoică pe acoperiș.
      b.drum('#f0d8ae', 0.14, 0.17, 0.24, 0, 0, 0, { rows: 1, cols: 5 }, 10);
      const shell = squash(dome(solid(b.roof()), 0.19, 0, 0.24, 0), 0.7);
      b.add(shell);
      b.ball('#ffffff', 0.04, 0, 0.4, 0.02);
    }
  },
  mid: (b) => {
    // O scoică deschisă, cu perla aprinsă înăuntru.
    b.drum('#fff1e6', 0.36, 0.3, 0.22, 0, 0, 0, { rows: 1, cols: 9, lit: 1, fill: 0.5 }, 14);
    b.add(squash(dome(solid('#f7c8d8'), 0.42, 0, 0.22, 0), 0.2));
    b.shine(ball(solid('#fff6dc'), 0.16, 0, 0.42, 0.02));
    for (let i = 0; i < 7; i++) {
      const a = -1.05 + i * 0.35;
      b.add(petal(solid(i % 2 ? '#ff8a7a' : '#ffb0a0'), [0, 0.24, -0.2], [Math.sin(a) * 0.52, 0.28 + Math.cos(a) * 0.56, -0.3], 0.24, 0.035));
    }
  },
  tall: (b) => {
    // Un turn de coral, cu brațe și bule aprinse la capete.
    const color = b.pick(['#ff6a5e', '#5f9cf0', '#ff9a7a', '#c88aff']);
    const h = b.between(1.45, 1.75);
    b.drum(color, 0.12, 0.22, h, 0, 0, 0, { cols: 4, fill: 0.42 }, 9);
    b.lamp(0.09, 0, h + 0.05, 0, '#fff0b8');
    for (let i = 0; i < 6; i++) {
      const turn = i * 2.1 + 0.4;
      const y = 0.4 + i * 0.19;
      const reach = 0.36 - i * 0.02;
      const tip = [Math.sin(turn) * reach, y + 0.3, Math.cos(turn) * reach] as const;
      b.add(strut(solid(color), 0.06, [0, y, 0], tip, 0.04));
      b.lamp(0.052, tip[0], tip[1] + 0.03, tip[2]);
    }
  },
  landmark: (b) => {
    b.drum('#fff1e6', 0.54, 0.6, 0.34, 0, 0, 0, { rows: 1, cols: 13, lit: 1, fill: 0.55 }, 18);
    b.add(squash(dome(solid('#cfeef2'), 0.56, 0, 0.34, 0), 0.3));
    // Evantaiul de sidef din spate.
    for (let i = 0; i < 11; i++) {
      const a = -1.3 + i * 0.26;
      b.add(petal(solid(['#ffb0c8', '#fff1e6', '#ffd0b8'][i % 3]), [0, 0.3, -0.2], [Math.sin(a) * 1.05, 0.42 + Math.cos(a) * 1.5, -0.34], 0.34, 0.05));
      b.lamp(0.035, Math.sin(a) * 1.0, 0.42 + Math.cos(a) * 1.42, -0.26, '#fff0b8');
    }
    for (const x of [-0.42, 0.42]) at(b, x, 0.12, () => spiral(b, '#ffd9c8', '#ff8a7a', 0.17, 0.85));
    b.drum('#ffd9c8', 0.17, 0.24, 0.5, 0, 0.44, 0, { rows: 2, cols: 6 }, 12);
    b.hoop('#d8b05a', 0.2, 0.03, 0, 0.95, 0, 14);
    b.pane(0.2, 0.26, 0, 0, 0.6, 0, '#8ff4ff');
    return { lights: [ball(solid('#fffaf0'), 0.2, 0, 0, 0, 2)], at: [0, 1.2, 0], animate: (part, time) => (part.position.y = 1.2 + 0.05 * Math.sin(time * 1.2)) };
  },
};
/** Aceeași clădire, în alt loc al parcelei. */
function at(b: Block, x: number, z: number, build: () => void) {
  b.at(x, 0, z, 0, 1, build);
}

// ---------- 14 · Capshire: un sat de ciuperci ----------

const capshire: CityLook = {
  walls: ['#fff1d2', '#f0d8ae', '#ffe6c0'],
  roofs: ['#d9552b', '#ff8a3c', '#b8402c', '#e8a03c', '#8a5ac0'],
  trim: '#6a4a34',
  lights: ['#ffd27a', '#ffb85a', '#9cf4e0'],
  glow: '#ffb46a',
  small: (b) => mushroom(b, b.roof(), b.wall(), b.between(0.17, 0.22), b.between(0.18, 0.28)),
  mid: (b) => {
    // Hanul: un buștean cu ferestre, cu ciuperci pe acoperiș.
    b.add(turned(tube(solid('#8a5a38'), 0.24, 0.26, 0.76, 0, -0.17, 0, 10), 0, 0, Math.PI / 2));
    b.shine(turned(tube(solid('#ffd27a'), 0.16, 0.16, 0.02, 0.385, 0.2, 0, 10), 0, 0, Math.PI / 2));
    for (const x of [-0.24, 0, 0.24]) b.pane(0.12, 0.13, x, 0.14, 0.255);
    for (const [x, r, h] of [[-0.2, 0.17, 0.18], [0.1, 0.13, 0.26], [0.26, 0.1, 0.12]]) b.at(x, 0.42, 0, 0, 1, () => mushroom(b, b.roof(), '#fff1d2', r, h, 0, 0, false));
  },
  tall: (b) => {
    const h = b.between(1.25, 1.5);
    mushroom(b, b.pick(['#d9552b', '#8a5ac0', '#e8a03c']), '#fff1d2', 0.42, h);
    // Pălării mai mici, crescute pe picior.
    for (const [y, turn, r] of [[0.45, 0.8, 0.17], [0.8, -1, 0.15], [0.62, 3, 0.14]]) {
      b.add(squash(dome(solid(b.roof()), r, Math.sin(turn) * 0.24, y, Math.cos(turn) * 0.24), 0.6));
      b.halo(r * 0.6, 0.014, Math.sin(turn) * 0.24, y, Math.cos(turn) * 0.24);
    }
  },
  landmark: (b) => {
    // Ciuperca bătrână: trei pălării una peste alta, uși la rădăcină și un felinar care se leagănă.
    b.drum('#f0d8ae', 0.3, 0.46, 1.0, 0, 0, 0, { rows: 4, cols: 8, fill: 0.48 }, 12);
    b.halo(0.52, 0.035, 0, 1.0);
    b.add(squash(dome(solid('#c8482a'), 0.86, 0, 1.0, 0), 0.55));
    b.drum('#fff1d2', 0.2, 0.26, 0.36, 0, 1.42, 0, { rows: 1, cols: 7, lit: 1 }, 12);
    b.halo(0.3, 0.025, 0, 1.78);
    b.add(squash(dome(solid('#ff8a3c'), 0.52, 0, 1.78, 0), 0.6));
    b.tube('#fff1d2', 0.1, 0.13, 0.2, 0, 2.06, 0, 10);
    b.add(squash(dome(solid('#e8a03c'), 0.27, 0, 2.25, 0), 0.75));
    for (let i = 0; i < 9; i++) {
      const turn = i * 0.698;
      b.add(squash(ball(solid('#fff1d2'), 0.085, Math.sin(turn) * 0.66, 1.29, Math.cos(turn) * 0.66), 0.6));
    }
    b.pane(0.2, 0.3, 0, 0, 0.45, 0, '#ffb85a');
    return { lights: [ball(solid('#9cf4e0'), 0.08, 0, -0.32, 0)], body: [tube(solid('#6a4a34'), 0.01, 0.01, 0.26, 0, -0.26, 0, 4)], at: [0.62, 1.04, 0.42], animate: (part, time) => ((part.rotation.z = 0.3 * Math.sin(time * 1.3)), (part.rotation.x = 0.16 * Math.sin(time * 1.7))) };
  },
};

// ---------- 15 · Lanternford: pagode pe piloni, cu felinare ----------

/** Un acoperiș de pagodă, cu colțurile ridicate și felinare la ele. */
const pagodaRoof = (b: Block, color: string, w: number, y: number, h: number) => {
  b.add(turned(tube(solid(color), w * 0.3, w * 0.78, h, 0, y, 0, 4), 0, Math.PI / 4, 0));
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    b.add(strut(solid(color), 0.02, [x * w * 0.48, y + 0.03, z * w * 0.48], [x * w * 0.64, y + 0.1, z * w * 0.64], 0.008, 4));
    b.lamp(0.026, x * w * 0.6, y - 0.01, z * w * 0.6);
  }
};

const lantern: CityLook = {
  walls: ['#8a6a44', '#a88450', '#6a5238'],
  roofs: ['#2f7a62', '#1f5a5e', '#3f9a72'],
  trim: '#2a4a44',
  lights: ['#ffcf6a', '#ffb04a', '#d8ff7a'],
  glow: '#d8ff8a',
  small: (b) => {
    for (const [x, z] of [[-0.12, -0.1], [0.12, -0.1], [-0.12, 0.1], [0.12, 0.1]]) b.tube('#4a3826', 0.014, 0.016, 0.14, x, 0, z, 5);
    b.box('#4a3826', 0.38, 0.03, 0.34, 0, 0.13);
    b.tower(b.wall(), 0.28, 0.18, 0.24, 0, 0.16, 0, { rows: 1, cols: 2, lit: 1 });
    b.add(turned(tube(solid(b.roof()), 0.07, 0.3, 0.16, 0, 0.34, 0, 4), 0, Math.PI / 4, 0));
    b.lamp(0.03, 0.2, 0.26, 0.17);
  },
  mid: (b) => {
    for (const x of [-0.3, 0, 0.3]) for (const z of [-0.18, 0.18]) b.tube('#4a3826', 0.018, 0.02, 0.14, x, 0, z, 5);
    b.box('#4a3826', 0.86, 0.04, 0.58, 0, 0.13);
    b.tower('#a88450', 0.64, 0.24, 0.36, 0, 0.17, 0, { rows: 1, cols: 6, lit: 1, fill: 0.66 });
    b.add(turned(squash(tube(solid('#2f7a62'), 0.34, 0.34, 0.92, 0, -0.04, 0, 3), 1), 0, 0, Math.PI / 2));
    // Un șir de felinare pe streașină.
    for (let i = 0; i < 6; i++) b.lamp(0.034, -0.35 + i * 0.14, 0.38 - Math.sin((i / 5) * Math.PI) * 0.05, 0.31);
  },
  tall: (b) => {
    const floors = 4;
    let y = 0;
    b.box('#4a3826', 0.56, 0.08, 0.56);
    y += 0.08;
    for (let i = 0; i < floors; i++) {
      const w = 0.38 - i * 0.055;
      b.tower(i % 2 ? '#8a6a44' : '#a88450', w, 0.24, w, 0, y, 0, { rows: 1, cols: 3, lit: 1, fill: 0.6 });
      pagodaRoof(b, b.look.roofs[i % 3], w + 0.13, y + 0.24, 0.12);
      y += 0.36;
    }
    b.tube('#ffcf6a', 0.008, 0.024, 0.34, 0, y, 0, 6);
    b.lamp(0.035, 0, y + 0.34, 0, '#d8ff7a');
  },
  landmark: (b) => {
    // Lampionul uriaș, atârnat într-o poartă, și sute de felinare pe sfori.
    for (const x of [-0.62, 0.62]) {
      b.tube('#a83a2c', 0.07, 0.09, 1.95, x, 0, 0, 8);
      b.box('#2a4a44', 0.26, 0.12, 0.26, x, 0);
    }
    b.box('#a83a2c', 1.56, 0.1, 0.13, 0, 1.55);
    b.box('#2f7a62', 1.86, 0.09, 0.2, 0, 1.95);
    for (const side of [-1, 1]) b.add(strut(solid('#2f7a62'), 0.06, [side * 0.9, 2.0, 0], [side * 1.1, 2.14, 0], 0.02, 4));
    b.box('#4a3826', 1.5, 0.06, 0.8);
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 9; i++) {
        const t = i / 8;
        b.lamp(0.03, -0.6 + t * 1.2, 1.5 - k * 0.02 - Math.sin(t * Math.PI) * (0.22 + k * 0.16), 0.12 + k * 0.13);
      }
    const ribs = [0.12, 0.24, 0.31, 0.33, 0.31, 0.24, 0.12];
    return {
      lights: ribs.slice(0, -1).map((r, i) => tube(solid(i % 2 ? '#ffb04a' : '#ffcf6a'), ribs[i + 1], r, 0.12, 0, -1.02 + i * 0.12, 0, 12)),
      body: [tube(solid('#a83a2c'), 0.14, 0.14, 0.05, 0, -0.3, 0, 10), tube(solid('#a83a2c'), 0.14, 0.14, 0.05, 0, -1.06, 0, 10), tube(solid('#4a3826'), 0.012, 0.012, 0.3, 0, -0.28, 0, 4)],
      at: [0, 1.55, 0],
      animate: (part, time) => ((part.rotation.z = 0.07 * Math.sin(time * 1.1)), (part.rotation.y = 0.3 * Math.sin(time * 0.5))),
    };
  },
};

// ---------- 16 · Combton: stupi și faguri ----------

/** Un stup de paie: inele tot mai mici. */
const skep = (b: Block, r: number, h: number, colors: readonly [string, string]) => {
  const rings = 6;
  for (let i = 0; i < rings; i++) {
    const t = i / rings;
    const wide = r * Math.sqrt(1 - t * t * 0.92);
    b.add(tube(solid(colors[i % 2]), r * Math.sqrt(1 - ((i + 1) / rings) ** 2 * 0.92), wide, h / rings, 0, (h * i) / rings, 0, 12));
  }
};

const combton: CityLook = {
  walls: ['#ffc23a', '#f0a020', '#ffd86a', '#e8b04a'],
  roofs: ['#8a4e14', '#a8641c', '#5a3818'],
  trim: '#a8641c',
  lights: ['#fff0a0', '#ffe04a', '#ffffff'],
  glow: '#ffe07a',
  small: (b) => {
    const r = b.between(0.16, 0.2);
    skep(b, r, r * 1.8, ['#ffd86a', '#e8b04a']);
    b.pane(0.09, 0.11, 0, 0.02, r);
    b.pane(0.05, 0.05, 0.08, 0.17, r * 0.88, 0.4);
  },
  mid: (b) => {
    // Șapte celule de fagure, pline cu miere aprinsă.
    b.box('#a8641c', 0.8, 0.06, 0.46);
    const r = 0.17;
    for (const [x, y] of [[-0.3, 0.24], [0, 0.24], [0.3, 0.24], [-0.15, 0.5], [0.15, 0.5], [0, 0.76]]) {
      b.add(turned(tube(solid(b.pick(['#ffc23a', '#f0a020'])), r, r, 0.34, x, y - 0.17, 0, 6), Math.PI / 2, 0, 0));
      if (b.rand() > 0.15) b.shine(turned(tube(solid(b.pick(['#ffe04a', '#fff0a0'])), r * 0.74, r * 0.74, 0.02, x, y - 0.01, 0.17, 6), Math.PI / 2, 0, 0));
    }
  },
  tall: (b) => {
    // Un turn cu șase fețe, în dungi ca o albină.
    const h = b.between(1.4, 1.65);
    const bands = 7;
    for (let i = 0; i < bands; i++) {
      const color = i % 2 ? '#5a3818' : '#ffc23a';
      const r = 0.27 - i * 0.016;
      b.drum(color, r - 0.012, r, h / bands, 0, (h * i) / bands, 0, i % 2 ? { lit: 0 } : { rows: 1, cols: 6, lit: 0.85, fill: 0.5 }, 6);
    }
    b.add(cone(solid('#a8641c'), 0.24, 0.32, 0, h, 0, 6));
    for (const side of [-1, 1]) {
      b.add(strut(solid('#5a3818'), 0.012, [0, h + 0.24, 0], [side * 0.14, h + 0.5, 0.04], 0.008, 4));
      b.lamp(0.03, side * 0.14, h + 0.52, 0.04);
    }
  },
  landmark: (b) => {
    skep(b, 0.58, 1.5, ['#ffc23a', '#ffd86a']);
    for (const [r, h] of [[0.57, 0.26], [0.53, 0.62], [0.43, 1.0]])
      for (let i = 0; i < 9; i++) {
        const turn = (i / 9) * Math.PI * 2 + h;
        b.pane(0.1, 0.11, Math.sin(turn) * (r + 0.012), h, Math.cos(turn) * (r + 0.012), turn);
      }
    b.pane(0.26, 0.3, 0, 0, 0.59, 0, '#fff0a0');
    // Mierea curge pe stup.
    for (const [turn, from, to] of [[0.5, 1.1, 0.4], [-0.7, 1.2, 0.55], [2.2, 1.1, 0.35], [-2.3, 1.15, 0.6]]) b.shine(strut(solid('#ffb01c'), 0.05, [Math.sin(turn) * 0.4, from, Math.cos(turn) * 0.4], [Math.sin(turn) * 0.58, to, Math.cos(turn) * 0.58], 0.03, 5));
    // Coroana reginei.
    b.tube('#a8641c', 0.2, 0.24, 0.07, 0, 1.46, 0, 12);
    const spikes = Array.from({ length: 6 }, (_, i) => {
      const turn = (i / 6) * Math.PI * 2;
      return [cone(solid('#ffe04a'), 0.06, 0.26, Math.sin(turn) * 0.2, 0, Math.cos(turn) * 0.2, 4), ball(solid('#ff7a5a'), 0.03, Math.sin(turn) * 0.2, 0.28, Math.cos(turn) * 0.2, 0)];
    }).flat();
    return { lights: [hoop(solid('#ffe04a'), 0.2, 0.035, 0, 0, 0, 14), ...spikes], at: [0, 1.82, 0], animate: (part, time) => ((part.rotation.y = time * 0.7), (part.position.y = 1.82 + 0.05 * Math.sin(time * 1.4))) };
  },
};

// ---------- 17 · Silkwing: coconi, petale și un pavilion cu aripi ----------

const SILK = ['#ff9ccc', '#7fe8dc', '#c79bff', '#ffd0a8', '#9cc8ff'];

/** O floare întoarsă: petale care fac acoperișul. */
const flowerRoof = (b: Block, color: string, r: number, y: number, drop: number) => {
  for (let i = 0; i < 6; i++) {
    const turn = (i / 6) * Math.PI * 2;
    b.add(leaf(solid(color), [0, y + drop, 0], [Math.sin(turn) * r, y, Math.cos(turn) * r], r * 0.95, 0.025));
  }
};

const silkwing: CityLook = {
  walls: ['#fff2f8', '#e8fffa', '#f4eaff'],
  roofs: SILK,
  trim: '#4fa89c',
  lights: ['#fff3b8', '#ffc2e4', '#b8fff2'],
  glow: '#ffb8e0',
  small: (b) => {
    b.drum(b.wall(), 0.15, 0.13, 0.22, 0, 0, 0, { rows: 1, cols: 5, fill: 0.5 }, 10);
    flowerRoof(b, b.roof(), 0.25, 0.2, 0.17);
    b.lamp(0.03, 0, 0.4);
  },
  mid: (b) => {
    // O lalea mare: petalele sunt pereții, iar lumina vine dinăuntru.
    const color = b.roof();
    b.tube('#4fa89c', 0.3, 0.36, 0.08, 0, 0, 0, 14);
    b.shine(ball(solid('#fff3b8'), 0.2, 0, 0.32, 0));
    for (let i = 0; i < 6; i++) {
      const turn = (i / 6) * Math.PI * 2;
      const [x, z] = [Math.sin(turn), Math.cos(turn)];
      const p = petal(solid(i % 2 ? color : '#fff2f8'), [0, 0, 0], [0, 0.72, 0], 0.32, 0.035);
      p.position.set(x * 0.27, 0.42, z * 0.27);
      p.rotation.set(0.12, turn, 0, 'YXZ');
      b.add(p);
    }
    for (const x of [-0.42, 0.42]) b.add(leaf(solid('#4fa89c'), [x * 0.6, 0.03, 0.1], [x * 1.2, 0.26, 0.2], 0.16));
  },
  tall: (b) => {
    // Un cocon atârnat de o ramură, plin de ferestre.
    const color = b.roof();
    const h = b.between(1.0, 1.2);
    b.add(strut(solid('#8a6a5c'), 0.055, [-0.26, 0, -0.08], [-0.2, h + 0.55, -0.06], 0.035));
    b.add(strut(solid('#8a6a5c'), 0.035, [-0.2, h + 0.52, -0.06], [0.12, h + 0.78, 0], 0.02));
    const shape = [0.1, 0.22, 0.27, 0.27, 0.22, 0.13, 0.05];
    for (let i = 0; i < shape.length - 1; i++) b.drum(i % 2 ? '#fff2f8' : color, shape[i + 1], shape[i], h / 6, 0.08, 0.3 + (h * i) / 6, 0, i > 0 && i < 5 ? { rows: 1, cols: 6, lit: 0.8 } : { lit: 0 }, 10);
    b.add(strut(solid('#fff2f8'), 0.014, [0.08, h + 0.28, 0], [0.1, h + 0.76, 0], 0.014, 4));
    b.add(leaf(solid('#4fa89c'), [0.1, h + 0.76, 0], [0.4, h + 0.9, 0.1], 0.2), leaf(solid('#4fa89c'), [-0.2, h + 0.5, 0], [-0.46, h + 0.66, 0.1], 0.18));
  },
  landmark: (b) => {
    b.tube('#e8fffa', 0.56, 0.62, 0.12, 0, 0, 0, 18);
    b.halo(0.6, 0.02, 0, 0.12);
    b.shine(tube(solid('#fff3b8'), 0.2, 0.2, 0.56, 0, 0.12, 0, 12));
    for (let i = 0; i < 8; i++) {
      const turn = (i / 8) * Math.PI * 2 + 0.39;
      b.tube('#fff2f8', 0.026, 0.032, 0.58, Math.sin(turn) * 0.42, 0.12, Math.cos(turn) * 0.42, 6);
    }
    b.tube('#c79bff', 0.48, 0.5, 0.07, 0, 0.7, 0, 16);
    flowerRoof(b, '#ff9ccc', 0.62, 0.76, 0.26);
    // Trupul fluturelui, pe acoperiș.
    b.add(squash(ball(solid('#5a4a8a'), 0.11, 0, 1.3, 0), 3.2));
    b.ball('#5a4a8a', 0.09, 0, 1.72, 0);
    for (const side of [-1, 1]) {
      b.add(strut(solid('#5a4a8a'), 0.01, [side * 0.03, 1.78, 0], [side * 0.16, 2.02, 0.04], 0.008, 4));
      b.lamp(0.026, side * 0.16, 2.04, 0.04);
    }
    const wings = [-1, 1].flatMap((side) => [
      petal(solid('#ff7fbf'), [side * 0.05, 1.42 - 1.3, 0], [side * 0.95, 2.2 - 1.3, 0], 0.62, 0.02),
      petal(solid('#7fe8dc'), [side * 0.05, 1.22 - 1.3, 0], [side * 0.72, 0.98 - 1.3, 0], 0.46, 0.02),
      petal(solid('#ffd6ee'), [side * 0.22, 1.56 - 1.3, 0.012], [side * 0.74, 2.0 - 1.3, 0.012], 0.3, 0.02),
      ball(solid('#fff3b8'), 0.05, side * 0.52, 1.02 - 1.3, 0.02, 0),
    ]);
    // Aripile se deschid și se strâng încet.
    return { lights: wings, at: [0, 1.3, 0], animate: (part, time) => (part as unknown as { scale: { x: number } }).scale.x = 0.82 + 0.18 * Math.sin(time * 1.1) };
  },
};

// ---------- 18 · Rootholm: ghinde, buturugi și stejarul cu felinare ----------

const OAK = ['#6fae3e', '#8fc84a', '#b4dc5a', '#5a9434'];

const rootholm: CityLook = {
  walls: ['#c08a4e', '#d8a860', '#a8743c'],
  roofs: ['#6a4526', '#7a5230', '#6fae3e'],
  trim: '#6a7a3c',
  lights: ['#ffd86a', '#fff0a8', '#ffb84a'],
  glow: '#ffe08a',
  small: (b) => {
    // O ghindă cu ferestre și căciulă.
    const r = b.between(0.15, 0.19);
    b.drum(b.wall(), r, r * 0.62, r * 1.3, 0, 0, 0, { rows: 1, cols: 5, fill: 0.46 }, 12);
    b.add(squash(dome(solid('#6a4526'), r * 1.2, 0, r * 1.26, 0), 0.75));
    b.tube('#4a3018', 0.018, 0.024, 0.1, 0, r * 2.1, 0, 5);
  },
  mid: (b) => {
    // O buturugă: ușă, ferestre, inelele de pe tăietură și un muguraș deasupra.
    b.drum('#8a5c34', 0.34, 0.4, 0.44, 0, 0, 0, { rows: 2, cols: 9 }, 14);
    b.tube('#e8c890', 0.33, 0.33, 0.02, 0, 0.44, 0, 14);
    for (const r of [0.12, 0.22]) b.hoop('#a8743c', r, 0.012, 0, 0.465, 0, 14);
    for (const turn of [0.9, 2.6, 4.4, 5.6]) b.add(strut(solid('#8a5c34'), 0.08, [Math.sin(turn) * 0.3, 0.12, Math.cos(turn) * 0.3], [Math.sin(turn) * 0.54, 0, Math.cos(turn) * 0.54], 0.03));
    b.tube('#6fae3e', 0.02, 0.026, 0.26, 0.1, 0.45, 0, 5);
    b.add(leaf(solid('#8fc84a'), [0.1, 0.68, 0], [0.32, 0.8, 0.06], 0.14), leaf(solid('#6fae3e'), [0.1, 0.66, 0], [-0.1, 0.8, 0.04], 0.14));
    b.pane(0.15, 0.24, 0, 0, 0.395, 0, '#ffb84a');
  },
  tall: (b) => {
    const h = b.between(1.2, 1.45);
    b.drum('#a8743c', 0.17, 0.25, h, 0, 0, 0, { cols: 5, fill: 0.45 }, 10);
    for (const turn of [0.4, 2.3, 4.2]) b.add(strut(solid('#8a5c34'), 0.07, [Math.sin(turn) * 0.18, 0.18, Math.cos(turn) * 0.18], [Math.sin(turn) * 0.4, 0, Math.cos(turn) * 0.4], 0.03));
    // Balcoane din iască.
    for (const [y, turn] of [[0.5, 0.7], [0.85, -0.8]]) b.add(squash(dome(solid('#e8a860'), 0.16, Math.sin(turn) * 0.2, y, Math.cos(turn) * 0.2), 0.4));
    crown(b, OAK, 0.36, h + 0.16);
    for (let i = 0; i < 5; i++) b.lamp(0.032, Math.sin(i * 1.26) * 0.34, h - 0.06 + (i % 2) * 0.08, Math.cos(i * 1.26) * 0.34);
  },
  landmark: (b) => {
    b.drum('#8a5c34', 0.24, 0.4, 1.05, 0, 0, 0, { rows: 4, cols: 8, fill: 0.42 }, 12);
    for (let i = 0; i < 6; i++) {
      const turn = i * 1.047 + 0.5;
      b.add(strut(solid('#8a5c34'), 0.12, [Math.sin(turn) * 0.28, 0.24, Math.cos(turn) * 0.28], [Math.sin(turn) * 0.66, 0, Math.cos(turn) * 0.66], 0.04));
      b.add(strut(solid('#7a5230'), 0.09, [Math.sin(turn) * 0.1, 0.95, Math.cos(turn) * 0.1], [Math.sin(turn) * 0.6, 1.5, Math.cos(turn) * 0.6], 0.04));
      b.add(squash(ball(solid(OAK[i % 4]), 0.4, Math.sin(turn) * 0.56, 1.62 + (i % 2) * 0.12, Math.cos(turn) * 0.56), 0.72));
    }
    b.add(squash(ball(solid('#8fc84a'), 0.6, 0, 1.98, 0), 0.72));
    b.add(squash(ball(solid('#b4dc5a'), 0.34, 0.08, 2.32, 0.05), 0.75));
    b.pane(0.2, 0.32, 0, 0, 0.39, 0, '#ffb84a');
    // Felinarele se leagănă sub ramuri.
    const lamps = Array.from({ length: 14 }, (_, i) => {
      const turn = i * 0.449;
      const r = 0.5 + (i % 3) * 0.16;
      return ball(solid(i % 2 ? '#ffd86a' : '#ffb84a'), 0.055, Math.sin(turn) * r, -0.1 - (i % 4) * 0.1, Math.cos(turn) * r, 0);
    });
    return { lights: lamps, at: [0, 1.36, 0], animate: (part, time) => ((part.rotation.y = 0.12 * Math.sin(time * 0.7)), (part.position.y = 1.36 + 0.02 * Math.sin(time * 1.6))) };
  },
};

export const LOOKS_THREE: readonly CityLook[] = [canopy, pearl, capshire, lantern, combton, silkwing, rootholm];
