// Orașele sezonului 2: jucării, ceasuri de piatră, orgi, prisme, temple albe și citadele mov.
import { ball, box, cone, dome, gem, ring, solid, squash, strut, tube, turned } from '../parts';
import type { Block, CityLook } from './block';

/** Câteva coloane pe un cerc sau pe un rând. */
const columns = (b: Block, color: string, spots: readonly (readonly [number, number])[], h: number, r: number, y = 0) => {
  for (const [x, z] of spots) {
    b.tube(color, r * 0.85, r, h, x, y, z, 8);
    b.box(color, r * 3, r * 0.9, r * 3, x, y + h, z);
  }
};

// ---------- 6 · Lullaby: case din cuburi și acoperișuri ca înghețata ----------

const lullaby: CityLook = {
  walls: ['#ffd3e2', '#c9ecff', '#fff0c4', '#cdf3e0', '#e3d2ff'],
  roofs: ['#ff9ec4', '#8fc8ff', '#ffb98a', '#8fe0c0', '#b99cff'],
  trim: '#e9c6de',
  lights: ['#fff3b0', '#ffe08a', '#ffffff'],
  glow: '#ffb4dc',
  small: (b) => {
    b.tower(b.wall(), 0.3, 0.26, 0.28, 0, 0, 0, { rows: 1, cols: 2, fill: 0.6 });
    const roof = b.roof();
    b.dome(roof, 0.2, 0, 0.26);
    b.ball(b.roof(), 0.055, 0, 0.48);
  },
  mid: (b) => {
    // Trei cuburi de jucărie, puse unul peste altul.
    b.tower(b.wall(), 0.4, 0.38, 0.4, -0.2, 0, 0, { rows: 1, cols: 1, lit: 1, fill: 0.55 });
    b.tower(b.wall(), 0.38, 0.36, 0.38, 0.22, 0, 0.02, { rows: 1, cols: 1, lit: 1, fill: 0.55 });
    b.at(0, 0.38, 0, 0.35, 1, () => b.tower(b.wall(), 0.36, 0.34, 0.36, 0, 0, 0, { rows: 1, cols: 1, lit: 1, fill: 0.55 }));
    b.add(squash(ball(solid(b.roof()), 0.2, 0, 0.76, 0), 0.7));
    b.lamp(0.045, 0, 0.94);
  },
  tall: (b) => {
    const wall = b.wall();
    const h = b.between(1.05, 1.3);
    b.drum(wall, 0.2, 0.25, h, 0, 0, 0, { cols: 5, fill: 0.55 }, 14);
    for (let i = 0; i < 3; i++) b.hoop(b.roof(), 0.235 - i * 0.012, 0.03, 0, 0.18 + i * h * 0.36, 0, 14);
    // Cornetul: trei bile de înghețată.
    b.ball('#ffd3e2', 0.27, 0, h + 0.1);
    b.ball('#c9ecff', 0.2, 0, h + 0.38);
    b.ball('#fff0c4', 0.13, 0, h + 0.6);
    b.lamp(0.05, 0, h + 0.77, 0, '#ff9ec4');
  },
  landmark: (b) => {
    // Caruselul: podeaua, stâlpul, acoperișul în dungi și căluții.
    b.tube('#ffb4d2', 0.62, 0.66, 0.14, 0, 0, 0, 18);
    b.halo(0.64, 0.02, 0, 0.14);
    b.tube('#fff0c4', 0.1, 0.12, 1.1, 0, 0.14, 0, 10);
    b.add(cone(solid('#ff9ec4'), 0.72, 0.5, 0, 1.2, 0, 12));
    b.add(cone(solid('#ffffff'), 0.5, 0.42, 0, 1.38, 0, 12));
    b.add(cone(solid('#8fc8ff'), 0.28, 0.34, 0, 1.6, 0, 12));
    for (let i = 0; i < 12; i++) b.lamp(0.032, Math.sin((i / 12) * Math.PI * 2) * 0.7, 1.19, Math.cos((i / 12) * Math.PI * 2) * 0.7);
    b.shine(gem(solid('#fff3b0'), 0.12, 0.4, 0, 1.94, 0));
    const horses = Array.from({ length: 6 }, (_, i) => {
      const turn = (i / 6) * Math.PI * 2;
      const [x, z] = [Math.sin(turn) * 0.45, Math.cos(turn) * 0.45];
      const color = lullaby.roofs[i % 5];
      const y = 0.3 + (i % 2) * 0.12;
      return [
        tube(solid('#fff0c4'), 0.012, 0.012, 1.0, x, 0.02, z, 5),
        squash(ball(solid(color), 0.1, x, y, z), 0.75),
        ball(solid(color), 0.055, x + Math.cos(turn) * 0.11, y + 0.1, z - Math.sin(turn) * 0.11),
      ];
    }).flat();
    return { body: horses, at: [0, 0.16, 0], animate: (part, time) => (part.rotation.y = time * 0.7) };
  },
};

// ---------- 7 · Evertime: piatră aurie, arcade și un ceas uriaș ----------

const evertime: CityLook = {
  walls: ['#d9b87c', '#c7a064', '#ecd3a0', '#b98e54'],
  roofs: ['#2fa89c', '#8f6a3a', '#217f78'],
  trim: '#9a7644',
  lights: ['#ffdf9a', '#ffc46a', '#7ff2e0'],
  glow: '#7fe8d8',
  small: (b) => {
    const h = b.between(0.22, 0.34);
    b.tower(b.wall(), 0.34, h, 0.3, 0, 0, 0, { rows: 1, cols: 2 });
    b.box(b.look.trim, 0.38, 0.035, 0.34, 0, h);
    if (b.rand() > 0.5) b.dome(b.roof(), 0.12, 0, h + 0.03);
    else b.tower(b.wall(), 0.18, 0.15, 0.18, 0.06, h + 0.03, -0.03, { rows: 1, cols: 1 });
  },
  mid: (b) => {
    // Un templu cu portic.
    b.box('#c7a064', 0.86, 0.08, 0.62);
    b.box('#d9b87c', 0.56, 0.42, 0.34, 0, 0.08, -0.08);
    columns(b, '#ecd3a0', [-0.32, -0.11, 0.11, 0.32].map((x) => [x, 0.2] as const), 0.36, 0.045, 0.08);
    b.box('#c7a064', 0.82, 0.08, 0.56, 0, 0.5);
    b.add(squash(turned(tube(solid('#ecd3a0'), 0.24, 0.24, 0.54, 0, 0.3, 0, 3), Math.PI / 2, 0, 0), 1));
    b.pane(0.16, 0.28, 0, 0.08, 0.095);
    b.pane(0.09, 0.2, -0.2, 0.12, 0.095);
    b.pane(0.09, 0.2, 0.2, 0.12, 0.095);
  },
  tall: (b) => {
    const h = b.between(1.55, 1.85);
    b.box('#b98e54', 0.5, 0.16, 0.5);
    b.add(turned(tube(solid(b.wall()), 0.15, 0.27, h, 0, 0.16 - 0, 0, 4), 0, Math.PI / 4, 0));
    b.add(turned(cone(solid('#ffd27a'), 0.155, 0.24, 0, h + 0.16, 0, 4), 0, Math.PI / 4, 0));
    // Semnele săpate în piatră, aprinse.
    for (let i = 0; i < 6; i++) b.pane(b.between(0.05, 0.12), 0.07, b.between(-0.03, 0.03), 0.34 + i * 0.2, 0.188 - i * 0.0165 * (1.7 / h), 0, i % 2 ? '#7ff2e0' : '#ffdf9a');
  },
  landmark: (b) => {
    b.box('#b98e54', 1.1, 0.16, 0.8);
    b.tower('#d9b87c', 0.78, 0.55, 0.5, 0, 0.16, 0, { rows: 1, cols: 5, lit: 1 });
    b.box('#9a7644', 0.86, 0.07, 0.58, 0, 0.71);
    for (const x of [-0.46, 0.46]) b.add(turned(cone(solid('#ecd3a0'), 0.1, 1.5, x, 0.16, 0.1, 4), 0, Math.PI / 4, 0));
    // Cadranul, cu rama lui de aur și orele.
    b.add(turned(tube(solid('#8f6a3a'), 0.62, 0.62, 0.16, 0, 1.42, 0, 24), Math.PI / 2, 0, 0));
    b.add(ring(solid('#ffd27a'), 0.62, 0.055, 0, 1.5, 0.08, 26));
    b.shine(turned(tube(solid('#fff2cc'), 0.53, 0.53, 0.02, 0, 1.49, 0.095, 24), Math.PI / 2, 0, 0));
    for (let i = 0; i < 12; i++) {
      const turn = (i / 12) * Math.PI * 2;
      b.box('#7a5426', 0.05, i % 3 ? 0.05 : 0.1, 0.02, Math.sin(turn) * 0.44, 1.5 + Math.cos(turn) * 0.44 - (i % 3 ? 0.025 : 0.05), 0.12);
    }
    b.pane(0.2, 0.32, 0, 0.16, 0.25, 0, '#7ff2e0');
    return { body: [box(solid('#4b2f14'), 0.045, 0.42, 0.02, 0, -0.04, 0), ball(solid('#2fa89c'), 0.05, 0, 0, 0)], at: [0, 1.5, 0.14], animate: (part, time) => (part.rotation.z = -time * 0.5) };
  },
};

// ---------- 8 · Chorus: turnuri din țevi de orgă și o operă ca niște pânze ----------

const chorus: CityLook = {
  walls: ['#7f8cf0', '#dfe4ff', '#5566d8', '#a9b4ff'],
  roofs: ['#ffd27a', '#f2a7d8', '#3a48b8'],
  trim: '#2f3a92',
  lights: ['#ffe9a8', '#bcd0ff', '#ffb8e4'],
  glow: '#9db0ff',
  small: (b) => {
    // O tobă, cu capacul ei.
    const r = b.between(0.16, 0.2);
    b.drum(b.wall(), r, r, 0.24, 0, 0, 0, { rows: 1, cols: 6, fill: 0.5 }, 12);
    b.hoop(b.roof(), r, 0.02, 0, 0.24, 0, 12);
    b.hoop(b.roof(), r, 0.02, 0, 0.02, 0, 12);
    b.dome('#dfe4ff', r * 0.95, 0, 0.24);
  },
  mid: (b) => {
    // Un pian cu coadă, cu clapele aprinse.
    b.tower('#2f3a92', 0.76, 0.3, 0.42, 0, 0, 0, { rows: 1, cols: 5 });
    b.box('#dfe4ff', 0.72, 0.05, 0.16, 0, 0.3, 0.16);
    for (let i = 0; i < 7; i++) b.strip(0.06, 0.03, 0.12, -0.3 + i * 0.1, 0.35, 0.17, i % 2 ? '#ffb8e4' : '#fff6d8');
    b.add(turned(box(solid('#5566d8'), 0.74, 0.04, 0.42, 0, 0.5, -0.12), -0.75, 0, 0));
    b.lamp(0.035, -0.28, 0.4, 0.02);
  },
  tall: (b) => {
    // Un mănunchi de țevi de orgă, fiecare cu gura ei luminată.
    const pipes = [
      [0, 0, 1.95],
      [-0.17, 0.05, 1.55],
      [0.17, 0.05, 1.7],
      [-0.09, 0.18, 1.1],
      [0.1, 0.18, 1.25],
      [-0.02, -0.17, 1.75],
    ];
    b.box('#2f3a92', 0.6, 0.18, 0.56);
    for (const [x, z, h] of pipes) {
      const tall = h * b.between(0.92, 1.05);
      b.tube(b.pick(['#dfe4ff', '#a9b4ff', '#7f8cf0']), 0.09, 0.09, tall, x, 0.1, z, 10);
      b.halo(0.088, 0.014, x, tall + 0.1, z);
      b.pane(0.07, 0.1, x, 0.32, z + 0.088);
    }
  },
  landmark: (b) => {
    b.box('#2f3a92', 1.2, 0.12, 0.9);
    b.tower('#5566d8', 0.96, 0.26, 0.62, 0, 0.12, 0, { rows: 1, cols: 9, lit: 1, fill: 0.7, color: '#ffe9a8' });
    // Pânzele: sferturi de sferă, una după alta, tot mai înalte.
    const shell = (size: number, x: number, z: number, lean: number) => {
      const sail = dome(solid('#eef1ff'), 0.5, x, 0.36, z);
      sail.scale.set(0.42 * size, 1.55 * size, 0.9 * size);
      sail.rotation.set(0, 0, lean);
      b.add(sail);
      b.shine(turned(squash(ring(solid('#ffe9a8'), 0.3 * size, 0.014, x + Math.sin(-lean) * 0.1 + 0.2 * size * Math.sign(-lean || 1), 0.4, z, 14, Math.PI), 1.7), 0, Math.PI / 2, 0));
    };
    shell(1.35, -0.06, 0, -0.18);
    shell(1.05, 0.26, 0.05, -0.36);
    shell(0.75, 0.48, 0.08, -0.52);
    shell(1.0, -0.36, 0.03, 0.34);
    // Cheia sol plutește deasupra.
    return {
      lights: [ring(solid('#ffd27a'), 0.13, 0.03, 0, 0, 0, 14), box(solid('#ffd27a'), 0.03, 0.62, 0.03, 0.02, -0.3, 0), ring(solid('#ffd27a'), 0.07, 0.025, 0.02, 0.28, 0, 12), ball(solid('#ffd27a'), 0.05, -0.04, -0.3, 0, 0)],
      at: [0, 2.1, 0],
      animate: (part, time) => ((part.rotation.y = Math.sin(time * 0.8) * 0.7), (part.position.y = 2.1 + 0.06 * Math.sin(time * 1.7))),
    };
  },
};

// ---------- 9 · Spectrum: prisme și case de sticlă în toate culorile ----------

const HUES = ['#ff6f86', '#ffa86a', '#ffe486', '#86e69a', '#66ccff', '#a88aff'];

const spectrum: CityLook = {
  walls: ['#f1f5ff', '#dbe6ff', '#ffe9f6', '#e2fff4'],
  roofs: HUES,
  trim: '#a9b2dc',
  lights: [...HUES, '#ffffff'],
  glow: '#ffffff',
  small: (b) => {
    const hue = b.roof();
    b.tower(b.wall(), 0.28, 0.24, 0.28, 0, 0, 0, { rows: 1, cols: 2, color: hue, fill: 0.62 });
    b.add(turned(cone(solid(hue), 0.22, 0.2, 0, 0.24, 0, 4), 0, Math.PI / 4, 0));
  },
  mid: (b) => {
    // Galeria: o cutie de sticlă în dungi, cu o prismă culcată deasupra.
    b.box('#f1f5ff', 0.78, 0.06, 0.5);
    b.box('#dbe6ff', 0.7, 0.36, 0.4, 0, 0.06);
    HUES.forEach((hue, i) => {
      b.pane(0.085, 0.29, -0.275 + i * 0.11, 0.09, 0.2, 0, hue);
      b.pane(0.085, 0.29, 0.275 - i * 0.11, 0.09, -0.2, Math.PI, hue);
    });
    b.add(turned(tube(solid('#f1f5ff'), 0.2, 0.2, 0.74, 0, 0.15, 0, 3), 0, 0, Math.PI / 2));
    b.strip(0.7, 0.018, 0.018, 0, 0.71, 0, '#ffffff');
  },
  tall: (b) => {
    // Un turn-prismă: fiecare etaj e altă culoare.
    const h = b.between(1.6, 1.85);
    const first = Math.floor(b.rand() * 6);
    b.add(turned(tube(solid('#eaf0ff'), 0.2, 0.29, h, 0, 0, 0, 3), 0, Math.PI, 0));
    b.add(turned(cone(solid(HUES[first]), 0.2, 0.36, 0, h, 0, 3), 0, Math.PI, 0));
    for (let i = 0; i < 8; i++) {
      const y = 0.08 + (i / 8) * (h - 0.1);
      const r = (0.29 - (0.09 * y) / h) * 0.5;
      for (const turn of [0, 2.094, -2.094]) b.pane(r * 1.9, h / 13, Math.sin(turn) * r, y, Math.cos(turn) * r, turn, HUES[(first + i) % 6]);
    }
  },
  landmark: (b) => {
    // Curcubeul: șase arcuri aprinse, între două turnuri albe.
    for (const x of [-0.62, 0.62]) {
      b.tower('#f1f5ff', 0.34, 0.75, 0.4, x, 0, 0, { rows: 3, cols: 2 });
      b.box('#a9b2dc', 0.4, 0.05, 0.46, x, 0.75);
    }
    b.box('#dbe6ff', 0.92, 0.08, 0.5);
    HUES.forEach((hue, i) => b.shine(ring(solid(hue), 0.86 - i * 0.075, 0.036, 0, 0.8, 0, 26, Math.PI)));
    b.add(ring(solid('#ffffff'), 0.93, 0.04, 0, 0.8, 0, 26, Math.PI));
    return { lights: [gem(solid('#ffffff'), 0.15, 0.5, 0, -0.25, 0)], at: [0, 1.02, 0], animate: (part, time) => ((part.rotation.y = time * 0.9), (part.position.y = 1.02 + 0.05 * Math.sin(time * 1.5))) };
  },
};

// ---------- 10 · Halo: marmură albă, cupole de aur și un templu al soarelui ----------

const halo: CityLook = {
  walls: ['#fffaf0', '#fbeed2', '#fff6e2'],
  roofs: ['#ffc94a', '#f0b030', '#ffdc7c'],
  trim: '#d8bf88',
  lights: ['#ffdf7a', '#fff0b8', '#ffc44a'],
  glow: '#fff0b0',
  small: (b) => {
    b.drum(b.wall(), 0.16, 0.17, 0.24, 0, 0, 0, { rows: 1, cols: 6, fill: 0.5 }, 12);
    b.dome(b.roof(), 0.18, 0, 0.24);
    b.gem('#ffdc7c', 0.02, 0.1, 0, 0.41);
  },
  mid: (b) => {
    // Un templu rotund: trepte, coloane pe cerc și o cupolă de aur.
    b.tube('#fbeed2', 0.4, 0.44, 0.07, 0, 0, 0, 16);
    b.shine(tube(solid('#ffe9a0'), 0.17, 0.17, 0.36, 0, 0.07, 0, 12));
    columns(b, '#fffaf0', Array.from({ length: 8 }, (_, i) => [Math.sin((i / 8) * Math.PI * 2 + 0.4) * 0.31, Math.cos((i / 8) * Math.PI * 2 + 0.4) * 0.31] as const), 0.36, 0.035, 0.07);
    b.tube('#fbeed2', 0.37, 0.37, 0.07, 0, 0.46, 0, 16);
    b.dome('#ffc94a', 0.33, 0, 0.53);
    b.gem('#ffdc7c', 0.03, 0.2, 0, 0.84);
  },
  tall: (b) => {
    const h = b.between(1.35, 1.6);
    b.box('#fbeed2', 0.42, 0.12, 0.42);
    b.drum('#fffaf0', 0.15, 0.19, h, 0, 0.12, 0, { cols: 4, fill: 0.4 }, 12);
    b.box('#ffc94a', 0.4, 0.07, 0.4, 0, h + 0.12);
    // Focul din vârf, într-un inel.
    b.shine(gem(solid('#ffe08a'), 0.09, 0.34, 0, h + 0.18, 0));
    b.halo(0.2, 0.018, 0, h + 0.42, 0, '#ffdf7a');
  },
  landmark: (b) => {
    for (let i = 0; i < 3; i++) b.box(i % 2 ? '#fbeed2' : '#fffaf0', 1.2 - i * 0.14, 0.08, 0.96 - i * 0.12, 0, i * 0.08);
    b.box('#fff6e2', 0.62, 0.62, 0.46, 0, 0.24, -0.08);
    b.pane(0.26, 0.46, 0, 0.24, 0.155, 0, '#ffe9a0');
    columns(b, '#fffaf0', [-0.38, -0.2, 0.2, 0.38].map((x) => [x, 0.25] as const), 0.6, 0.05, 0.24);
    b.box('#fbeed2', 0.94, 0.1, 0.74, 0, 0.9);
    b.add(turned(tube(solid('#ffc94a'), 0.3, 0.3, 0.72, 0, 0.72, 0, 3), Math.PI / 2, 0, 0));
    // Soarele, cu razele lui, se rotește deasupra templului.
    b.tube('#ffdc7c', 0.02, 0.03, 0.42, 0, 1.24, 0, 6);
    const rays = Array.from({ length: 12 }, (_, i) => {
      const turn = (i / 12) * Math.PI * 2;
      const far = i % 2 ? 0.58 : 0.72;
      return strut(solid(i % 2 ? '#ffc44a' : '#ffe08a'), 0.035, [Math.sin(turn) * 0.34, Math.cos(turn) * 0.34, 0], [Math.sin(turn) * far, Math.cos(turn) * far, 0], 0.006, 4);
    });
    return { lights: [ball(solid('#fff0b8'), 0.28, 0, 0, 0), ...rays], at: [0, 2.0, 0], animate: (part, time) => (part.rotation.z = time * 0.25) };
  },
};

// ---------- 11 · Nocturne: turle mov, semilune și un cerc de eclipsă ----------

const nocturne: CityLook = {
  walls: ['#5a3a92', '#43286f', '#7450b0', '#38215f'],
  roofs: ['#2a1450', '#9a5cf0', '#c48aff'],
  trim: '#2c1850',
  lights: ['#ff9cf0', '#d8b0ff', '#8fe0ff'],
  glow: '#c48aff',
  small: (b) => {
    b.tower(b.wall(), 0.26, 0.3, 0.26, 0, 0, 0, { rows: 2, cols: 2 });
    b.add(turned(cone(solid(b.roof()), 0.23, 0.42, 0, 0.3, 0, 6), 0, 0, b.between(-0.06, 0.06)));
  },
  mid: (b) => {
    // Teatrul: o sală mare între două turnulețe, cu semiluna deasupra.
    b.tower('#43286f', 0.5, 0.46, 0.42, 0, 0, 0, { rows: 2, cols: 4 });
    for (const x of [-0.32, 0.32]) {
      b.drum('#5a3a92', 0.09, 0.1, 0.62, x, 0, 0.06, { cols: 4, rows: 3 }, 8);
      b.cone('#9a5cf0', 0.14, 0.36, x, 0.62, 0.06, 8);
    }
    b.dome('#2a1450', 0.25, 0, 0.46);
    b.shine(turned(ring(solid('#ffe0fb'), 0.12, 0.026, 0, 0.92, 0, 12, Math.PI * 1.25), 0, 0, 0.9));
    b.pane(0.14, 0.24, 0, 0, 0.21, 0, '#ff9cf0');
  },
  tall: (b) => {
    // Un corn răsucit: fiecare etaj e puțin întors față de cel de dedesubt.
    let y = 0;
    for (let i = 0; i < 6; i++) {
      const w = 0.42 - i * 0.052;
      const h = 0.3 - i * 0.012;
      b.at(Math.sin(i * 0.5) * 0.035, y, 0, i * 0.24, 1, () => b.tower(i % 2 ? '#7450b0' : '#5a3a92', w, h, w, 0, 0, 0, { rows: 1, cols: 3, fill: 0.5 }));
      y += h;
    }
    b.cone('#9a5cf0', 0.14, 0.52, 0.02, y, 0, 6);
    b.lamp(0.035, 0.02, y + 0.54, 0, '#ff9cf0');
  },
  landmark: (b) => {
    b.drum('#38215f', 0.42, 0.56, 0.5, 0, 0, 0, { rows: 2, cols: 10 }, 8);
    b.drum('#5a3a92', 0.24, 0.34, 0.7, 0, 0.5, 0, { rows: 3, cols: 7 }, 8);
    // Două coarne mari țin între ele discul negru.
    for (const side of [-1, 1]) {
      b.add(strut(solid('#43286f'), 0.11, [side * 0.4, 0.2, 0], [side * 0.68, 1.15, 0], 0.08, 6));
      b.add(strut(solid('#7450b0'), 0.08, [side * 0.68, 1.12, 0], [side * 0.56, 1.95, 0], 0.045, 6));
      b.add(strut(solid('#9a5cf0'), 0.045, [side * 0.56, 1.93, 0], [side * 0.26, 2.45, 0], 0.006, 6));
      b.lamp(0.04, side * 0.68, 1.15, 0.09, '#ff9cf0');
    }
    b.add(ball(solid('#12061f'), 0.3, 0, 1.72, 0, 2));
    return { lights: [ring(solid('#ffd6ff'), 0.36, 0.028, 0, 0, 0, 26), ring(solid('#c48aff'), 0.43, 0.012, 0, 0, 0, 26)], at: [0, 1.72, 0], animate: (part, time) => ((part.rotation.y = time * 0.5), (part.rotation.x = 0.3 * Math.sin(time * 0.6))) };
  },
};

export const LOOKS_TWO: readonly CityLook[] = [lullaby, evertime, chorus, spectrum, halo, nocturne];
