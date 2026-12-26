// Orașele sezonului 1: containere, iglu-uri, uzine, cristale de jar și palate de aur.
import { ball, cone, dome, gem, hoop, ring, solid, strut, tube, turned } from '../parts';
import type { Block, CityLook } from './block';

const door = (b: Block, w: number, h: number, z: number, x = 0, y = 0) => b.pane(w, h, x, y, z);

// ---------- 1 · Haven: case din containere, antene și un far ----------

const haven: CityLook = {
  walls: ['#7b86a8', '#a7664a', '#4f7f94', '#8d8597', '#b08a4e'],
  roofs: ['#4a5270', '#5d566c'],
  trim: '#4c4a60',
  lights: ['#ffd27a', '#ffe9b8', '#8fd0ff'],
  glow: '#6fa8ff',
  small: (b) => {
    b.tower(b.wall(), 0.36, 0.19, 0.24, 0, 0, 0, { rows: 1, cols: 2 });
    if (b.rand() > 0.4) b.at(0.03, 0.2, 0, b.between(-0.4, 0.4), 1, () => b.tower(b.wall(), 0.32, 0.18, 0.22, 0, 0, 0, { rows: 1, cols: 2 }));
    door(b, 0.08, 0.13, 0.12, 0.09);
  },
  mid: (b) => {
    b.tower(b.wall(), 0.72, 0.34, 0.46, 0, 0, 0, { rows: 2 });
    b.tower(b.wall(), 0.42, 0.24, 0.36, -0.13, 0.34, 0, { rows: 1 });
    // Sera de pe acoperiș.
    b.dome(b.roof(), 0.15, 0.22, 0.34, 0);
    b.halo(0.155, 0.012, 0.22, 0.35, 0, '#8fffc0');
    door(b, 0.14, 0.2, 0.23);
  },
  tall: (b) => {
    const color = b.wall();
    b.tower(color, 0.42, 1.0, 0.42);
    b.box(b.look.trim, 0.5, 0.06, 0.5, 0, 1.0);
    b.tower(b.wall(), 0.32, 0.55, 0.32, 0, 1.06);
    b.box(b.look.trim, 0.38, 0.05, 0.38, 0, 1.61);
    b.tube('#c9cfdb', 0.012, 0.02, 0.42, 0.06, 1.66, 0, 5);
    b.lamp(0.035, 0.06, 2.1, 0, '#ff6b6b');
    b.add(turned(dome(solid('#c9cfdb'), 0.1, -0.09, 1.72, 0.04), 0.9, 0.3, 0));
  },
  landmark: (b) => {
    b.drum('#8d96b0', 0.42, 0.52, 0.4, 0, 0, 0, { cols: 9 }, 12);
    b.drum('#e8ecf6', 0.2, 0.32, 1.35, 0, 0.4, 0, { cols: 5, rows: 5 }, 12);
    for (const y of [0.75, 1.2]) b.tube('#c8503c', 0.255 - (y - 0.75) * 0.09, 0.28 - (y - 0.75) * 0.09, 0.16, 0, y, 0, 12);
    b.tube('#4a5270', 0.3, 0.3, 0.05, 0, 1.75, 0, 12);
    b.shine(tube(solid('#fff3c4'), 0.15, 0.15, 0.24, 0, 1.8, 0, 10));
    b.cone('#c8503c', 0.26, 0.26, 0, 2.04, 0, 12);
    // Raza farului se rotește.
    const beam = (turn: number) => turned(tube(solid('#ffe7a0'), 0.09, 0.02, 0.8, 0, 0, 0, 6), 0, 0, turn);
    const [a, c] = [beam(-Math.PI / 2), beam(Math.PI / 2)];
    a.position.set(0.5, 0, 0);
    c.position.set(-0.5, 0, 0);
    return { lights: [a, c], at: [0, 1.92, 0], animate: (part, time) => (part.rotation.y = time * 0.9) };
  },
};

// ---------- 2 · Frosthold: iglu-uri, turle de gheață și o catedrală ----------

const frost: CityLook = {
  walls: ['#dff3fc', '#b9def0', '#c9e8f6', '#eefaff'],
  roofs: ['#7fb9d8', '#5f9cc4', '#a9d8ee'],
  trim: '#8fb8cc',
  lights: ['#ffcf86', '#ffe2ae', '#a8f4ff'],
  glow: '#8fe4ff',
  small: (b) => {
    const r = b.between(0.17, 0.22);
    b.dome(b.wall(), r);
    b.add(turned(tube(solid(b.wall()), 0.08, 0.08, 0.14, 0, -0.07, 0, 8), Math.PI / 2, 0, 0));
    b.pane(0.1, 0.11, 0, 0, r + 0.02);
    b.halo(r * 0.72, 0.01, 0, r * 0.7, 0);
  },
  mid: (b) => {
    b.tower(b.wall(), 0.62, 0.36, 0.44, 0, 0, 0, { rows: 1, cols: 4, fill: 0.6 });
    // Acoperiș abrupt, plin de zăpadă, și țurțuri.
    b.add(turned(tube(solid(b.roof()), 0.3, 0.3, 0.7, 0, -0.35, 0, 3), 0, 0, Math.PI / 2));
    b.at(0, 0.5, 0, 0, 1, () => b.add(turned(tube(solid('#ffffff'), 0.27, 0.27, 0.74, 0, -0.37, 0, 3), 0, 0, Math.PI / 2)));
    for (const x of [-0.24, -0.08, 0.1, 0.25]) b.add(turned(cone(solid('#c8f2ff'), 0.022, 0.13, x, 0.28, 0.25, 4), Math.PI, 0, 0));
    b.pane(0.13, 0.2, 0, 0, 0.225);
  },
  tall: (b) => {
    const h = b.between(1.0, 1.25);
    b.drum(b.wall(), 0.19, 0.27, h, 0, 0, 0, { cols: 6 }, 6);
    b.add(cone(solid(b.roof()), 0.25, 0.75, 0, h, 0, 6));
    for (let i = 0; i < 4; i++) {
      const turn = i * 1.57 + 0.4;
      b.add(turned(cone(solid(b.wall()), 0.08, b.between(0.4, 0.75), Math.sin(turn) * 0.27, 0.2, Math.cos(turn) * 0.27, 5), Math.cos(turn) * 0.22, 0, -Math.sin(turn) * 0.22));
    }
    b.lamp(0.04, 0, h + 0.78, 0, '#a8f4ff');
  },
  landmark: (b) => {
    // Corul de turle: cea din mijloc e cea mai înaltă, iar rozeta aprinsă stă deasupra porții.
    b.tower('#c9e8f6', 0.9, 0.7, 0.6, 0, 0, 0, { rows: 2, cols: 6 });
    b.add(cone(solid('#eefaff'), 0.3, 2.0, 0, 0.6, 0, 6));
    for (const [x, h] of [[-0.34, 1.35], [0.34, 1.35], [-0.52, 0.85], [0.52, 0.85]]) b.add(cone(solid(h > 1 ? '#a9d8ee' : '#dff3fc'), 0.17, h, x, 0.5, 0.05, 6));
    b.shine(ring(solid('#ffcf86'), 0.13, 0.03, 0, 0.62, 0.31, 12));
    b.shine(ball(solid('#ffe2ae'), 0.06, 0, 0.62, 0.31, 0));
    b.pane(0.24, 0.36, 0, 0, 0.3, 0, '#ffcf86');
    b.strip(0.03, 1.1, 0.03, 0, 1.05, 0.2, '#a8f4ff');
    return { lights: [gem(solid('#a8f4ff'), 0.11, 0.3, 0, -0.15, 0)], at: [0, 2.8, 0], animate: (part, time) => (part.rotation.y = time * 1.1) };
  },
};

// ---------- 3 · Rivet City: cărămidă, coșuri, macarale și un uriaș de fier ----------

const rivet: CityLook = {
  walls: ['#8a4a30', '#6f7480', '#a35c38', '#575c69'],
  roofs: ['#3a3c46', '#4b2f26'],
  trim: '#44464f',
  lights: ['#ffb35a', '#ffd08a', '#ff8a4a'],
  glow: '#ffa35a',
  small: (b) => {
    b.tower(b.wall(), 0.34, 0.26, 0.28, 0, 0, 0, { rows: 1, cols: 2 });
    // Acoperiș în dinți de fierăstrău, ca la uzine.
    for (const x of [-0.085, 0.085]) b.add(turned(tube(solid(b.roof()), 0.1, 0.1, 0.3, x, 0.15, 0, 3), Math.PI / 2, 0, 0));
    if (b.rand() > 0.5) b.tube('#575c69', 0.025, 0.03, 0.26, 0.12, 0.28, -0.08, 6);
  },
  mid: (b) => {
    b.tower(b.wall(), 0.7, 0.44, 0.46, 0, 0, 0, { rows: 2, cols: 5 });
    b.box(b.look.trim, 0.76, 0.05, 0.52, 0, 0.44);
    for (const x of [-0.22, 0.02]) {
      b.tube('#7a3f2a', 0.05, 0.075, 0.62, x, 0.49, -0.08, 8);
      b.halo(0.052, 0.012, x, 1.11, -0.08, '#ff8a4a');
    }
    // O roată dințată pe fațadă.
    b.add(ring(solid('#b1b7c3'), 0.12, 0.035, 0.24, 0.62, 0.1, 8));
    b.pane(0.2, 0.22, 0, 0, 0.23, 0, '#ff8a4a');
  },
  tall: (b) => {
    if (b.rand() > 0.5) {
      // Turnul de apă, pe picioare de oțel.
      for (const [x, z] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]) b.add(strut(solid('#575c69'), 0.022, [x * 1.3, 0, z * 1.3], [x, 1.05, z]));
      b.drum('#a35c38', 0.27, 0.27, 0.46, 0, 1.05, 0, { rows: 1, cols: 8, lit: 1, fill: 0.35 }, 12);
      b.cone('#3a3c46', 0.31, 0.24, 0, 1.51, 0, 12);
      b.lamp(0.035, 0, 1.78, 0, '#ff6b4a');
      b.tower('#575c69', 0.2, 0.5, 0.2, 0, 0, 0, { cols: 1 });
    } else {
      b.tower('#6f7480', 0.36, 1.35, 0.36, 0, 0, 0, { cols: 2 });
      // Brațul macaralei.
      b.box('#d8a13c', 0.09, 0.32, 0.09, 0, 1.35);
      b.box('#d8a13c', 0.95, 0.055, 0.07, 0.2, 1.62);
      b.add(strut(solid('#d8a13c'), 0.014, [0, 1.92, 0], [0.62, 1.66, 0]), strut(solid('#d8a13c'), 0.014, [0, 1.92, 0], [-0.24, 1.66, 0]));
      b.box('#d8a13c', 0.05, 0.3, 0.05, 0, 1.62);
      b.lamp(0.03, 0.66, 1.6, 0, '#ff6b4a');
    }
  },
  landmark: (b) => {
    const iron = '#7b808d';
    // Uriașul: tălpile, picioarele, trunchiul cu cuptorul în piept și capul cu ochii aprinși.
    for (const x of [-0.2, 0.2]) {
      b.box('#3a3c46', 0.28, 0.14, 0.4, x, 0, 0.04);
      b.tube(iron, 0.1, 0.12, 0.62, x, 0.14, 0, 8);
      b.ball('#a35c38', 0.12, x, 0.46, 0);
    }
    b.box('#575c69', 0.62, 0.18, 0.36, 0, 0.72);
    b.box(iron, 0.78, 0.62, 0.44, 0, 0.9);
    b.shine(tube(solid('#ff8a3c'), 0.15, 0.15, 0.03, 0, -0.015, 0, 12));
    b.pane(0.32, 0.26, 0, 1.08, 0.225, 0, '#ff8a3c');
    b.box('#3a3c46', 0.05, 0.3, 0.02, 0, 1.06, 0.235);
    b.box(iron, 0.4, 0.34, 0.36, 0, 1.6);
    b.box('#a35c38', 0.46, 0.07, 0.42, 0, 1.92);
    for (const x of [-0.1, 0.1]) b.pane(0.09, 0.08, x, 1.74, 0.182, 0, '#ffe08a');
    b.pane(0.2, 0.035, 0, 1.66, 0.182, 0, '#ff8a4a');
    // Brațul stâng stă pe lângă corp.
    b.ball('#a35c38', 0.15, -0.48, 1.42, 0);
    b.add(strut(solid(iron), 0.08, [-0.5, 1.4, 0], [-0.56, 0.86, 0.1]));
    b.ball('#3a3c46', 0.12, -0.57, 0.8, 0.12);
    b.ball('#a35c38', 0.15, 0.48, 1.42, 0);
    // Cel drept face cu mâna.
    return {
      body: [strut(solid(iron), 0.08, [0, 0, 0], [0.22, 0.62, 0]), ball(solid('#3a3c46'), 0.12, 0.24, 0.68, 0)],
      at: [0.5, 1.42, 0],
      animate: (part, time) => (part.rotation.z = -0.1 + 0.22 * Math.sin(time * 1.4)),
    };
  },
};

// ---------- 4 · Emberfall: turnuri ca niște cioburi negre, cu lavă în crăpături ----------

const ember: CityLook = {
  walls: ['#5a2532', '#3f1a26', '#742c38', '#4a1f30'],
  roofs: ['#c42a48', '#e8492e', '#8f1f3a'],
  trim: '#3a1822',
  lights: ['#ff7a3c', '#ffc46a', '#ff4a5c'],
  glow: '#ff6a5a',
  small: (b) => {
    b.tower(b.wall(), 0.28, 0.24, 0.28, 0, 0, 0, { rows: 1, cols: 2 });
    b.cone(b.roof(), 0.23, b.between(0.24, 0.36), 0, 0.24, 0, 4);
    b.lamp(0.025, 0.17, 0.06, 0.17);
  },
  mid: (b) => {
    // O sală de foc: opt laturi, coloane ascuțite și un vas aprins deasupra.
    b.drum(b.wall(), 0.3, 0.36, 0.42, 0, 0, 0, { rows: 1, cols: 8, lit: 1, fill: 0.5 }, 8);
    for (let i = 0; i < 6; i++) {
      const turn = (i / 6) * Math.PI * 2;
      b.gem(b.roof(), 0.06, 0.62, Math.sin(turn) * 0.38, 0, Math.cos(turn) * 0.38);
    }
    b.tube(b.look.trim, 0.24, 0.14, 0.12, 0, 0.42, 0, 8);
    b.shine(gem(solid('#ffb04a'), 0.13, 0.42, 0, 0.5, 0));
  },
  tall: (b) => {
    const h = b.between(1.7, 2.05);
    b.add(turned(gem(solid(b.wall()), 0.26, h, 0, -0.12, 0), 0, 0.4, 0.05));
    b.add(turned(gem(solid(b.wall()), 0.19, h * 0.72, 0.24, -0.1, 0.08), 0, 1, -0.16));
    b.add(turned(gem(solid(b.roof()), 0.15, h * 0.52, -0.22, -0.08, 0.1), 0, 0.2, 0.2));
    // Vine de lavă, din bază până sus.
    b.shine(strut(solid('#ff7a3c'), 0.022, [0.06, 0.05, 0.27], [-0.05, h * 0.42, 0.25], 0.012, 4), strut(solid('#ffc46a'), 0.014, [-0.05, h * 0.42, 0.25], [0.03, h * 0.72, 0.13], 0.006, 4));
    for (let i = 0; i < 5; i++) b.pane(0.05, 0.08, b.between(-0.1, 0.12), 0.25 + i * 0.2, 0.26 - Math.abs(i - 2) * 0.025);
  },
  landmark: (b) => {
    b.drum('#3f1a26', 0.44, 0.54, 0.3, 0, 0, 0, { rows: 1, cols: 10, lit: 1 }, 10);
    b.add(cone(solid('#5a2532'), 0.36, 0.7, 0, 0.3, 0, 6));
    // Pasărea Phoenix, cu aripile ridicate.
    b.gem('#e8492e', 0.16, 0.62, 0, 0.86, 0);
    b.ball('#ff8a3c', 0.1, 0, 1.52, 0.06);
    b.add(turned(cone(solid('#ffd27a'), 0.035, 0.13, 0, 1.45, 0.18, 4), Math.PI / 2, 0, 0));
    for (const side of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const color = ['#ffd27a', '#ff9a3c', '#ff6a3a', '#e8492e', '#c42a48'][i];
        b.shine(strut(solid(color), 0.05, [side * 0.1, 1.25 - i * 0.05, 0], [side * (0.42 + i * 0.1), 2.35 - i * 0.24, -0.08], 0.008, 4));
      }
    for (const x of [-0.12, 0, 0.12]) b.shine(strut(solid('#ff8a3c'), 0.035, [x * 0.5, 0.95, -0.06], [x * 2, 0.42, -0.42], 0.01, 4));
    b.shine(gem(solid('#ffe0a0'), 0.04, 0.2, 0, 1.58, 0.02));
    return { lights: [ball(solid('#ffd08a'), 0.09, 0, 0, 0, 0)], at: [0, 1.15, 0.17], animate: (part, time) => part.scale.setScalar(1 + 0.3 * Math.sin(time * 2.4)) };
  },
};

// ---------- 5 · Goldport: trepte de aur, cupole și un palat ----------

const gold: CityLook = {
  walls: ['#e8c06a', '#f2e2bd', '#c9953c', '#f7ecd2'],
  roofs: ['#3a3a86', '#4a4aa8', '#2c2c66'],
  trim: '#8a6a2c',
  lights: ['#fff0b0', '#ffd46a', '#8fb4ff'],
  glow: '#ffd46a',
  small: (b) => {
    b.tower(b.wall(), 0.32, 0.28, 0.28, 0, 0, 0, { rows: 1, cols: 2, fill: 0.6 });
    b.dome(b.roof(), 0.16, 0, 0.28);
    b.gem('#ffd46a', 0.025, 0.12, 0, 0.42);
  },
  mid: (b) => {
    // Banca: trepte, coloane și fronton.
    b.box('#f7ecd2', 0.84, 0.07, 0.6);
    b.tower(b.wall(), 0.66, 0.4, 0.4, 0, 0.07, -0.05, { rows: 1, cols: 4, lit: 1 });
    for (const x of [-0.3, -0.15, 0, 0.15, 0.3]) b.tube('#f7ecd2', 0.03, 0.035, 0.4, x, 0.07, 0.2, 8);
    b.box('#c9953c', 0.8, 0.07, 0.56, 0, 0.47);
    b.dome(b.roof(), 0.24, 0, 0.54);
    b.halo(0.245, 0.014, 0, 0.55);
    b.gem('#ffd46a', 0.03, 0.2, 0, 0.75);
  },
  tall: (b) => {
    // Un zgârie-nori în trepte, ca în anii '20.
    let y = 0;
    [0.5, 0.4, 0.3, 0.2].forEach((w, i) => {
      const h = [0.62, 0.52, 0.4, 0.26][i] * b.between(0.92, 1.08);
      b.tower(i % 2 ? '#f2e2bd' : '#e8c06a', w, h, w, 0, y, 0, { cols: Math.round(w * 8), fill: 0.5 });
      b.box('#3a3a86', w + 0.05, 0.035, w + 0.05, 0, y + h);
      y += h + 0.035;
    });
    b.gem('#ffd46a', 0.04, 0.36, 0, y - 0.04);
  },
  landmark: (b) => {
    b.box('#f7ecd2', 1.15, 0.12, 0.95);
    b.tower('#f2e2bd', 0.86, 0.62, 0.62, 0, 0.12, 0, { rows: 2, cols: 6, lit: 0.95 });
    b.box('#c9953c', 0.94, 0.06, 0.7, 0, 0.74);
    for (const [x, z] of [[-0.47, 0.34], [0.47, 0.34], [-0.47, -0.34], [0.47, -0.34]]) {
      b.drum('#e8c06a', 0.1, 0.11, 0.95, x, 0.12, z, { cols: 4, rows: 4 }, 8);
      b.add(ball(solid('#3a3a86'), 0.14, x, 1.16, z));
      b.gem('#ffd46a', 0.025, 0.2, x, 1.25, z);
    }
    b.drum('#f7ecd2', 0.3, 0.32, 0.42, 0, 0.8, 0, { rows: 1, cols: 10, lit: 1 }, 14);
    b.add(ball(solid('#3a3a86'), 0.36, 0, 1.4, 0, 2));
    b.hoop('#ffd46a', 0.35, 0.025, 0, 1.3, 0, 18);
    b.pane(0.24, 0.36, 0, 0.12, 0.31, 0, '#ffd46a');
    // Coroana plutește și se rotește deasupra cupolei.
    const spikes = Array.from({ length: 7 }, (_, i) => {
      const turn = (i / 7) * Math.PI * 2;
      return cone(solid('#ffe08a'), 0.05, 0.2, Math.sin(turn) * 0.2, 0, Math.cos(turn) * 0.2, 4);
    });
    return { lights: [hoop(solid('#ffd46a'), 0.2, 0.03, 0, 0, 0, 14), ...spikes], at: [0, 2.05, 0], animate: (part, time) => ((part.rotation.y = time * 0.6), (part.position.y = 2.05 + 0.05 * Math.sin(time * 1.3))) };
  },
};

export const LOOKS_ONE: readonly CityLook[] = [haven, frost, rivet, ember, gold];
