// Fundalurile sezonului 1: ce se întâmplă la orizont, pe cer și în aer în sectoarele 1–5.
import { Group, type Mesh } from 'three';
import { around, aura, ball, box, cone, dome, gem, glass, glow, hoop, horizon, mosaic, moving, petal, ring, solid, squash, still, strut, tube, turned } from '../parts';
import { bar, beat, flock, glimmer, light, piece, puffs, ray, ribbon, seeded, setOpacity, trail, wing, type Make, type Piece, type SceneryLook } from './kit';

// ---------- comune ----------

/** O stea căzătoare. */
export const shootingStar =
  (color: string, length = 9): Make =>
  () =>
    piece((root) => {
      root.add(trail(length, 0.5, color), light(color, 1.6, 0, 0, 0, 0.9));
      still(root, ball(glow('#ffffff'), 0.14));
    });

/** O navă mică de marfă, cu nasul spre +X și motoarele aprinse. */
function freighterHull(hull: string, trim: string, cargo: string): Mesh[] {
  const [a, b, c] = [solid(hull), solid(trim), solid(cargo)];
  return [
    bar(a, 0.12, 0.34, 0.9, 1.35),
    bar(a, 0.34, 0.34, 1.2, 0.3),
    box(b, 0.5, 0.34, 0.4, 0.75, 0.22),
    box(c, 0.44, 0.44, 0.94, 0.2, -0.22),
    box(c, 0.44, 0.44, 0.94, -0.32, -0.22),
    bar(b, 0.42, 0.3, 0.44, -0.72),
    bar(b, 0.18, 0.24, 0.5, -0.8, 0, 0.42, 8),
    bar(b, 0.18, 0.24, 0.5, -0.8, 0, -0.42, 8),
    box(b, 0.5, 0.36, 0.06, -0.7, 0.26),
  ];
}

/** Un convoi: navele vin una după alta, fiecare cu dâra ei. */
const convoy =
  (hull: string, trim: string, cargo: string, flame: string): Make =>
  () =>
    piece((root) => {
      const ships = [
        [2.2, 0.5, 0, 1],
        [-1.4, -0.7, 1, 0.75],
        [-3.2, 0.9, -1, 0.62],
      ].map(([x, y, z, size]) => {
        const ship = new Group();
        ship.position.set(x, y, z);
        ship.scale.setScalar(size);
        mosaic(ship, 0, ...freighterHull(hull, trim, cargo));
        ship.add(trail(3.4, 0.5, flame, -0.95), light(flame, 1.1, -1.1));
        root.add(ship);
        return { ship, y };
      });
      return (time) => ships.forEach(({ ship, y }, i) => (ship.position.y = y + Math.sin(time * 0.8 + i * 2) * 0.12));
    });

// ---------- 1 · Abandoned Asteroid ----------

const STEEL = solid('#7b8296');
const PLATE = solid('#565c70');
const DARK = solid('#33384a');
const RUST = solid('#8a5a3c');
const ORANGE = solid('#c9772f');
const PALE = solid('#a9b1c4');

/** Un cargobot prăbușit: botul îngropat, coca ruptă cu coastele la vedere, fum și un bec care încă pâlpâie. */
const crashedFreighter: Make = () =>
  piece((root) => {
    const hull = new Group();
    hull.rotation.set(0.1, 0.35, -0.2);
    hull.position.set(-0.1, 0.55, 0);
    root.add(hull);
    mosaic(
      hull,
      0,
      bar(STEEL, 0.62, 0.62, 1, 0.75, 0.05, 0, 8),
      bar(PLATE, 0.3, 0.62, 0.55, 1.5, 0.05, 0, 8),
      bar(STEEL, 0.6, 0.6, 0.55, -1, 0.05, 0, 8),
      bar(DARK, 0.56, 0.56, 1.3, -0.2, 0.05, 0, 8),
      ...[-0.62, -0.32, -0.02].map((x) => turned(ring(PALE, 0.62, 0.045, x, 0.05, 0, 8), 0, Math.PI / 2, 0)),
      strut(PALE, 0.04, [-0.75, 0.66, 0.1], [0.3, 0.68, 0.1]),
      box(ORANGE, 0.5, 0.42, 0.62, 0.72, 0.55),
      box(PLATE, 0.34, 0.2, 0.5, 0.7, 0.97),
      bar(DARK, 0.24, 0.34, 0.42, -1.42, 0.3, 0.3, 8),
      bar(DARK, 0.24, 0.34, 0.42, -1.42, 0.3, -0.3, 8),
      bar(DARK, 0.24, 0.34, 0.42, -1.42, -0.22, 0, 8),
      turned(box(STEEL, 0.7, 0.06, 1.1, -0.9, 0.5, -0.6), 0.6, 0, 0.1),
      box(RUST, 0.5, 0.04, 0.46, 0.9, 0.62, 0.3),
    );
    still(hull, box(glow('#ffd98a'), 0.3, 0.1, 0.02, 0.74, 0.76, 0.32));
    mosaic(
      root,
      0,
      turned(box(RUST, 0.34, 0.34, 0.34, 1.2, -0.05, 0.95), 0.1, 0.5, 0.2),
      turned(box(ORANGE, 0.28, 0.28, 0.28, 0.75, -0.05, 1.2), 0, 0.2, 0),
      turned(box(PLATE, 0.8, 0.05, 0.5, -0.7, 0.05, 1.05), 0.3, 0.7, 0.1),
      ...around(7, 1.35, 0.4).map(({ x, z }, i) => ball(DARK, 0.2 + (i % 3) * 0.09, x, -0.05, z, 0)),
    );
    const lamp = light('#ff3b4e', 0.7, 0.72, 1.3, 0.1);
    hull.add(lamp);
    const smoke = puffs({
      count: 16,
      colors: ['#4a4660', '#6a6680', '#3a3650'],
      size: 0.75,
      seconds: 6,
      opacity: 0.5,
      move: (at, life, a, b) => at.set(-1.2 - life * 0.9 + (a - 0.5) * 0.3, 0.8 + life * 2, (b - 0.5) * (0.3 + life)),
    });
    root.add(smoke.points);
    return (time) => {
      smoke.animate(time);
      glimmer(lamp, 0, 1, time % 2.2 < 0.35 ? 1 : 0);
    };
  });

/** Colonia de dinainte: o cupolă spartă, tuneluri și un turn strâmb care încă trimite un semnal. */
const lostOutpost: Make = () =>
  piece((root) => {
    mosaic(
      root,
      0,
      tube(PLATE, 1, 1.1, 0.24, -0.35, -0.1, 0, 14),
      ...[0, 0.8, 1.6].map((turn) => turned(ring(PALE, 0.96, 0.045, -0.35, 0.14, 0, 16, turn === 0.8 ? 1.9 : Math.PI), 0, turn * 1.31, 0)),
      hoop(PALE, 0.8, 0.035, -0.35, 0.68, 0, 16),
      bar(STEEL, 0.3, 0.3, 0.9, 0.85, 0.12, 0.25, 8),
      box(PLATE, 0.7, 0.6, 0.6, 1.35, -0.1, 0.25),
      box(ORANGE, 0.74, 0.08, 0.64, 1.35, 0.5, 0.25),
      box(DARK, 0.3, 0.36, 0.3, -0.55, 0.1, 0.1),
      gem(solid('#5f9a5a'), 0.2, 0.5, -0.1, 0.1, 0.25),
    );
    root.add(new Group());
    const shell = dome(glass('#8fb4ff', 0.16), 0.93, -0.35, 0.14, 0);
    root.add(shell);
    const tower = new Group();
    tower.position.set(0.75, -0.1, -0.65);
    tower.rotation.z = -0.16;
    root.add(tower);
    mosaic(
      tower,
      0,
      ...[-1, 1].flatMap((side) => [strut(STEEL, 0.05, [side * 0.3, 0, 0.2], [side * 0.06, 2.3, 0]), strut(STEEL, 0.05, [side * 0.3, 0, -0.2], [side * 0.06, 2.3, 0])]),
      ...[0.5, 1.1, 1.7].map((y) => box(PLATE, 0.62 - y * 0.24, 0.05, 0.3 - y * 0.08, 0, y)),
      turned(dome(PALE, 0.42, 0.1, 1.6, 0.16), 1.9, 0.3, 0),
      strut(STEEL, 0.02, [0, 2.3, 0], [0, 2.75, 0]),
    );
    const lamp = light('#7fb0ff', 0.8, 0, 2.75, 0);
    tower.add(lamp);
    const window = glow('#ffd98a');
    still(root, box(window, 0.24, 0.18, 0.02, 1.35, 0.16, 0.56));
    return (time) => {
      glimmer(lamp, 0.1, 1, beat(time, 2.6) ** 4);
      // Lumina pâlpâie, ca și cum cineva ar mai fi acolo.
      window.color.set('#ffd98a').multiplyScalar(Math.sin(time * 3.1) + Math.sin(time * 7.3) > 1.2 ? 0.25 : 1);
    };
  });

/** O stație orbitală ruptă, care se rostogolește încet. */
const brokenStation: Make = () =>
  piece((root) => {
    const wheel = new Group();
    root.add(wheel);
    mosaic(
      wheel,
      0,
      ring(STEEL, 1.6, 0.17, 0, 0, 0, 20, 4.5),
      ring(PLATE, 1.6, 0.09, 0, 0, 0.16, 20, 4.2),
      turned(tube(PALE, 0.34, 0.34, 0.9, 0, -0.45, 0, 8), Math.PI / 2, 0, 0),
      ball(PLATE, 0.42),
      ...[0.3, 1.8, 3.3, 4.4].map((angle) => strut(STEEL, 0.07, [0, 0, 0], [Math.cos(angle) * 1.55, Math.sin(angle) * 1.55, 0])),
      ...[0.9, 2.5, 3.9].map((angle) => turned(box(ORANGE, 0.42, 0.3, 0.42, Math.cos(angle) * 1.6, Math.sin(angle) * 1.6 - 0.15), 0, 0, angle)),
      turned(box(PLATE, 0.5, 0.26, 0.3, 1.2, -1.5, 0.2), 0.4, 0.2, 0.8),
      turned(box(STEEL, 0.3, 0.14, 0.3, 1.75, -1.1, -0.2), 0.9, 0.2, 0.3),
    );
    const lamps = [light('#ff4b5e', 0.8, 0, 1.6, 0.2), light('#7fb0ff', 0.7, 0, 0, 0.6)];
    wheel.add(...lamps);
    return (time) => {
      wheel.rotation.set(0.35 + Math.sin(time * 0.1) * 0.1, 0.5, time * 0.05);
      glimmer(lamps[0], 0, 1, time % 3 < 0.4 ? 1 : 0);
      glimmer(lamps[1], 0.2, 0.9, beat(time, 4));
    };
  });

// ---------- 2 · Frost Belt ----------

const ICE = solid('#cfeefa', '#5fb4dc', 0.25);
const ICE2 = solid('#8fcfe8', '#3f98c8', 0.25);
const SNOW = solid('#f2fbff');
const DEEP = solid('#3f7694');

const spikes = (count: number, r: number, height: number) =>
  around(count, r, 0.3).map(({ angle, x, z }, i) => strut(i % 2 ? ICE : ICE2, 0.2, [x * 0.8, -0.1, z * 0.8], [x * 1.18, height * (0.6 + ((i * 7) % 5) * 0.1), z * 1.18 + Math.sin(angle) * 0.05], 0.01, 5));

/** O navă de expediție prinsă într-un aisberg, cu luminile încă aprinse. */
const frozenShip: Make = () =>
  piece((root) => {
    const ship = new Group();
    ship.position.set(0, 0.95, 0);
    ship.rotation.set(0, 0.3, 0.42);
    root.add(ship);
    mosaic(ship, 0, ...freighterHull('#e4e9f2', '#ff7a3c', '#4c7fa8'));
    const lamps = light('#ffd98a', 1.4, 0.75, 0.2, 0.3, 0.6);
    ship.add(lamps);
    mosaic(root, 0, ...spikes(9, 1.25, 1.15), tube(SNOW, 1.35, 1.6, 0.22, 0, -0.12, 0, 9), gem(ICE, 0.3, 1.1, -1.2, -0.1, 0.5), gem(ICE2, 0.22, 0.8, 1.35, -0.1, 0.3));
    const block = ball(glass('#a9e6ff', 0.34), 1.45, 0, 0.85, 0, 1);
    block.scale.set(1.05, 0.95, 0.8);
    root.add(block);
    return (time) => glimmer(lamps, 0.25, 0.8, beat(time, 5));
  });

/** Un gheizer: din când în când aruncă o coloană de abur și cristale. */
const iceGeyser: Make = () =>
  piece((root) => {
    mosaic(root, 0, tube(SNOW, 0.42, 1.2, 0.5, 0, -0.1, 0, 10), tube(DEEP, 0.3, 0.34, 0.04, 0, 0.39, 0, 10), ...spikes(7, 1.1, 0.8), hoop(ICE, 0.42, 0.09, 0, 0.42, 0, 10), ball(SNOW, 0.3, -1.1, -0.05, 0.7, 1), ball(SNOW, 0.22, 1, -0.05, 0.9, 1));
    const steam = puffs({
      count: 46,
      colors: ['#f4fcff', '#c4eeff', '#9fe0ff'],
      size: 0.55,
      seconds: 2.6,
      opacity: 0.6,
      burst: { every: 7, lasts: 3.4 },
      move: (at, life, a, b) => at.set((a - 0.5) * (0.2 + life * 1.5), 0.45 + 3.6 * life - 1.5 * life * life, (b - 0.5) * (0.2 + life * 1.5)),
    });
    root.add(steam.points);
    return steam.animate;
  });

/** O cometă de gheață, cu coada lungă. */
const comet =
  (head: string, tail: string): Make =>
  () =>
    piece((root) => {
      const core = moving(root, 0, ball(ICE, 0.5, 0, 0, 0, 1), gem(ICE2, 0.3, 0.9, 0.1, -0.2, 0.2));
      root.add(trail(11, 1.7, tail), trail(8, 0.9, head), light(head, 3, 0, 0, 0, 0.8));
      const dust = puffs({ count: 26, colors: [head, tail], size: 0.3, seconds: 3, opacity: 0.8, light: true, move: (at, life, a, b) => at.set(-life * 9, (a - 0.5) * (0.4 + life * 1.8), (b - 0.5) * 0.8) });
      root.add(dust.points);
      return (time) => {
        core.rotation.set(time * 0.6, 0, time * 0.4);
        dust.animate(time);
      };
    });

/** Un grup de aisberguri care plutesc. */
const icebergs: Make = () =>
  piece((root) => {
    const bergs = [
      [0, 0, 1],
      [2.2, 0.8, 0.5],
      [-2, -0.7, 0.62],
    ].map(([x, y, size]) => {
      const berg = mosaic(root, y, squash(ball(SNOW, 1, 0, 0.1, 0, 1), 0.35), cone(ICE2, 0.95, -1.5, 0, 0, 0, 6), gem(ICE, 0.3, 1, 0.3, 0.2, 0), gem(ICE2, 0.22, 0.8, -0.35, 0.2, 0.2));
      berg.position.x = x;
      berg.scale.setScalar(size);
      return { berg, y };
    });
    return (time) =>
      bergs.forEach(({ berg, y }, i) => {
        berg.position.y = y + Math.sin(time * 0.4 + i * 2) * 0.2;
        berg.rotation.y = time * 0.06 + i;
      });
  });

// ---------- 3 · Iron Moon ----------

const IRON = solid('#7a7f8c');
const IRON2 = solid('#4a4e5a');
const REDRUST = solid('#a34e2a');
const BRASS = solid('#d0953f');
const YELLOW = solid('#d8a32e');

/** Un excavator cât un bloc, cu roata de cupe care se învârte. */
const digger: Make = () =>
  piece((root) => {
    mosaic(
      root,
      0,
      ...[-0.5, 0.5].flatMap((z) => [box(IRON2, 1.7, 0.36, 0.34, -0.5, -0.05, z), bar(IRON, 0.18, 0.18, 0.02, 0.35, 0.13, z)]),
      box(YELLOW, 1.2, 0.5, 0.8, -0.5, 0.31),
      box(IRON2, 0.5, 0.6, 0.6, -0.95, 0.81),
      box(REDRUST, 0.6, 0.06, 0.66, -0.95, 1.41),
      strut(IRON, 0.08, [-0.4, 0.8, 0.2], [-0.15, 2.3, 0]),
      strut(IRON, 0.08, [-0.4, 0.8, -0.2], [-0.15, 2.3, 0]),
      strut(YELLOW, 0.11, [-0.2, 0.75, 0.16], [1.1, 1.25, 0.05]),
      strut(YELLOW, 0.11, [-0.2, 0.75, -0.16], [1.1, 1.25, -0.05]),
      strut(IRON, 0.025, [-0.15, 2.3, 0], [1.05, 1.32, 0]),
      strut(IRON, 0.025, [-0.15, 2.3, 0], [-1.2, 1.4, 0]),
      strut(IRON2, 0.09, [-0.9, 0.8, 0], [-1.75, 1.1, 0]),
      ...[0, 1, 2, 3].map((i) => ball(i % 2 ? REDRUST : IRON2, 0.26, 1.25 + (i % 2) * 0.35, -0.05, -0.5 + i * 0.34, 0)),
    );
    still(root, box(glow('#ffd070'), 0.02, 0.2, 0.4, -0.69, 1.05, 0));
    const wheel = mosaic(
      root,
      0,
      ring(IRON, 0.52, 0.07, 0, 0, 0, 16),
      ...around(8, 0.6).map(({ angle, x, z }) => turned(box(REDRUST, 0.2, 0.2, 0.26, x, z - 0.1), 0, 0, -angle)),
      ...around(4, 0.5, 0.2).map(({ x, z }) => strut(IRON2, 0.035, [0, 0, 0], [x, z, 0])),
    );
    wheel.position.set(1.15, 1.2, 0);
    const lamp = light('#ff4b2e', 0.6, -0.15, 2.4, 0);
    root.add(lamp);
    const dust = puffs({ count: 14, colors: ['#8a5a40', '#6a4a3a'], size: 0.5, seconds: 2.4, opacity: 0.45, move: (at, life, a, b) => at.set(1.4 + life * 0.5 + a * 0.3, 0.35 + life * 0.7, (b - 0.5) * 0.9) });
    root.add(dust.points);
    return (time) => {
      wheel.rotation.z = -time * 0.8;
      glimmer(lamp, 0, 1, time % 1.8 < 0.3 ? 1 : 0);
      dust.animate(time);
    };
  });

/** O topitorie: coșuri care fumegă și o oală din care curge metalul. */
const foundry: Make = () =>
  piece((root) => {
    mosaic(
      root,
      0,
      box(IRON2, 1.7, 0.9, 1, -0.4, -0.1),
      box(REDRUST, 1.8, 0.08, 1.1, -0.4, 0.8),
      ...[-0.95, -0.4, 0.15].map((x, i) => tube(i % 2 ? IRON : REDRUST, 0.14, 0.2, 1.5 - i * 0.22, x, 0.85, -0.2, 8)),
      ...[-0.95, -0.4, 0.15].map((x, i) => hoop(BRASS, 0.15, 0.03, x, 2.35 - i * 0.22, -0.2, 10)),
      strut(IRON, 0.07, [0.55, -0.1, 0.45], [0.55, 1.55, 0.45]),
      strut(IRON, 0.07, [1.45, -0.1, 0.45], [1.45, 1.55, 0.45]),
      box(BRASS, 1.1, 0.1, 0.16, 1, 1.5, 0.45),
      box(IRON2, 0.7, 0.24, 0.5, 1, -0.1, 0.45),
    );
    const ladle = mosaic(root, 1.15, tube(IRON, 0.32, 0.24, 0.42, 0, -0.32, 0, 10), hoop(BRASS, 0.32, 0.04, 0, 0.1, 0, 10));
    ladle.position.set(1, 1.15, 0.45);
    const melt = [glow('#ffb45a'), aura('#ff7a2a', 0.5)];
    still(root, tube(melt[0], 0.04, 0.06, 0.95, 1.22, 0.14, 0.45, 6), box(melt[0], 0.56, 0.04, 0.36, 1, 0.14, 0.45));
    still(root, box(melt[0], 0.4, 0.34, 0.02, -0.6, 0.15, 0.5), box(melt[0], 0.24, 0.34, 0.02, 0.05, 0.15, 0.5));
    const heat = light('#ff8a3a', 1.7, 1.05, 0.3, 0.6, 0.6);
    root.add(heat);
    const smoke = puffs({ count: 24, colors: ['#5c5450', '#77706c', '#453f3e'], size: 0.62, seconds: 5, opacity: 0.45, move: (at, life, a, b) => at.set(-0.95 + Math.floor(a * 3) * 0.55 + life * 1.1, 2.3 - Math.floor(a * 3) * 0.22 + life * 1.3, -0.2 + (b - 0.5) * life) });
    root.add(smoke.points);
    return (time) => {
      ladle.rotation.z = -0.28 - 0.05 * Math.sin(time * 0.7);
      glimmer(heat, 0.35, 0.8, beat(time, 1.7));
      smoke.animate(time);
    };
  });

/** Șantierul orbital: un crucișător pe jumătate construit, în schela lui, cu scântei de sudură. */
const shipyard: Make = () =>
  piece((root) => {
    mosaic(
      root,
      0,
      // Nava: partea din față e gata, spatele e încă numai coaste.
      bar(IRON, 0.14, 0.42, 1.5, 1.75, 0, 0, 6),
      bar(IRON2, 0.42, 0.46, 1.1, 0.45, 0, 0, 6),
      box(REDRUST, 0.6, 0.4, 0.44, 0.5, 0.36),
      box(IRON, 0.28, 0.26, 0.3, 0.56, 0.76),
      strut(IRON2, 0.06, [-0.2, 0, 0], [-2.2, 0, 0]),
      ...[-0.5, -0.95, -1.4, -1.85].map((x) => turned(ring(IRON, 0.46, 0.04, x, 0, 0, 6), 0, Math.PI / 2, 0)),
      // Schela.
      ...[-2.3, -0.7, 0.9, 2.3].flatMap((x) => [strut(YELLOW, 0.045, [x, -1.1, 0.8], [x, 1.35, 0.8]), strut(YELLOW, 0.045, [x, -1.1, -0.8], [x, 1.35, -0.8]), strut(YELLOW, 0.045, [x, 1.35, -0.8], [x, 1.35, 0.8])]),
      ...[-0.8, 0.8].flatMap((z) => [strut(YELLOW, 0.045, [-2.3, 1.35, z], [2.3, 1.35, z]), strut(YELLOW, 0.045, [-2.3, -1.1, z], [2.3, -1.1, z])]),
      box(BRASS, 0.34, 0.3, 0.34, -1.2, 1.05, 0.8),
      strut(IRON2, 0.03, [-1.2, 1.1, 0.8], [-1.2, 0.5, 0.45]),
    );
    const welds = [light('#bfe4ff', 0.9, -1.2, 0.45, 0.45), light('#ffd9a0', 0.8, -1.8, -0.35, 0.4), light('#bfe4ff', 0.7, 0.2, 0.42, 0.4)];
    root.add(...welds);
    return (time) => welds.forEach((weld, i) => glimmer(weld, 0, 1, Math.sin(time * 0.9 + i * 2.1) > 0.1 ? Math.abs(Math.sin(time * 19 + i) * Math.sin(time * 31)) : 0));
  });

/** Un remorcher cu patru vagoane de minereu. */
const oreTrain: Make = () =>
  piece((root) => {
    mosaic(
      root,
      0,
      bar(YELLOW, 0.2, 0.34, 0.8, 3.2),
      box(IRON2, 0.4, 0.3, 0.36, 3.1, 0.28),
      bar(IRON2, 0.24, 0.34, 0.4, 2.65),
      strut(IRON, 0.03, [2.5, 0, 0], [-3.4, 0, 0]),
      ...[1.6, 0.3, -1, -2.3].flatMap((x, i) => [box(i % 2 ? REDRUST : IRON, 0.95, 0.42, 0.7, x, -0.3), ball(IRON2, 0.28, x - 0.2, 0.12, 0, 0), ball(BRASS, 0.24, x + 0.2, 0.12, 0.05, 0)]),
    );
    root.add(trail(5.6, 0.55, '#ffb060', 2.4, 0, 0.5), light('#ffc27a', 1.1, 2.4, 0, 0.1), light('#ff4b2e', 0.5, -2.8, 0.2, 0.4));
    return (time) => (root.rotation.x = Math.sin(time * 0.6) * 0.06);
  });

// ---------- 4 · Crimson Nebula ----------

const BASALT = solid('#2c181d');
const BASALT2 = solid('#46272e');
const RUBY = solid('#c81f48', '#a01038', 0.4);

/** Un vulcan: lavă pe coaste, jar și fum. */
const volcano: Make = () =>
  piece((root) => {
    mosaic(root, 0, tube(BASALT2, 0.42, 1.75, 1.75, 0, -0.15, 0, 9), tube(BASALT, 0.52, 0.42, 0.2, 0, 1.5, 0, 9), cone(BASALT, 0.7, 0.8, -1.25, -0.1, 0.6, 7), cone(BASALT2, 0.5, 0.55, 1.35, -0.1, 0.7, 6), gem(RUBY, 0.16, 0.6, -0.7, 0, 1.35), gem(RUBY, 0.12, 0.42, -0.45, 0, 1.45));
    const lava = glow('#ff4a2a');
    const hot = glow('#ffa060');
    still(root, tube(hot, 0.42, 0.42, 0.03, 0, 1.66, 0, 9), strut(lava, 0.13, [0.18, 1.62, 0.4], [0.55, 0.75, 1.02], 0.07, 5), strut(lava, 0.08, [0.55, 0.78, 1.02], [0.45, 0.02, 1.6], 0.14, 5), strut(lava, 0.09, [-0.3, 1.62, 0.32], [-0.62, 0.7, 0.92], 0.05, 5), strut(hot, 0.05, [0.2, 1.66, 0.43], [0.5, 0.9, 0.98], 0.03, 5));
    const halo = light('#ff4a34', 2.6, 0, 1.95, 0, 0.5);
    root.add(halo);
    const embers = puffs({ count: 34, colors: ['#ff5a3a', '#ff2f5c', '#ffb080'], size: 0.17, seconds: 2.3, opacity: 1, light: true, move: (at, life, a, b) => at.set((a - 0.5) * 3 * life, 1.7 + 3.1 * life - 3.4 * life * life * (0.7 + b * 0.5), (b - 0.5) * 2.4 * life) });
    const smoke = puffs({ count: 14, colors: ['#3c1a22', '#54262e'], size: 1, seconds: 7, opacity: 0.5, move: (at, life, a, b) => at.set((a - 0.5) * 0.4 - life * 0.9, 1.8 + life * 2.1, (b - 0.5) * 0.4) });
    root.add(embers.points, smoke.points);
    return (time) => {
      embers.animate(time);
      smoke.animate(time);
      lava.color.set('#ff4a2a').multiplyScalar(0.75 + 0.35 * beat(time, 3.4));
      glimmer(halo, 0.3, 0.65, beat(time, 3.4));
    };
  });

/** Un arc de obsidian din care curge lavă într-un lac. */
const lavaArch: Make = () =>
  piece((root) => {
    mosaic(root, 0, ring(BASALT2, 1.05, 0.24, 0, 0.25, 0, 9, Math.PI), box(BASALT, 0.6, 0.45, 0.6, -1.05, -0.15), box(BASALT, 0.66, 0.4, 0.6, 1.05, -0.15), cone(BASALT, 0.24, 0.6, -0.6, 1.15, 0, 5), cone(BASALT2, 0.2, 0.5, 0.75, 1.02, 0, 5), gem(RUBY, 0.14, 0.55, 1.5, -0.05, 0.4), gem(RUBY, 0.1, 0.4, 1.65, -0.05, 0.1));
    const lava = glow('#ff5030');
    const hot = glow('#ffae70');
    still(root, tube(lava, 0.62, 0.62, 0.05, 0, -0.02, 0.1, 12));
    const falls = [-0.16, 0, 0.17].map((x, i) => {
      const fall = box(i === 1 ? hot : lava, 0.12, 1.15, 0.05, x, 0, 0.06);
      root.add(fall);
      return fall;
    });
    const halo = light('#ff4a34', 2.2, 0, 0.35, 0.4, 0.45);
    const spray = puffs({ count: 18, colors: ['#ff7a4a', '#ffb080'], size: 0.16, seconds: 1.1, opacity: 0.9, light: true, move: (at, life, a, b) => at.set((a - 0.5) * 1.3 * life, 0.05 + 1.6 * life - 1.9 * life * life, 0.1 + (b - 0.5) * life) });
    root.add(halo, spray.points);
    return (time) => {
      falls.forEach((fall, i) => (fall.scale.x = 0.8 + 0.35 * Math.sin(time * 3 + i * 2)));
      glimmer(halo, 0.3, 0.55, beat(time, 2.8));
      spray.animate(time);
    };
  });

/** Fulgere în nebuloasă: se aprind rar și se sting lin. */
const lightning =
  (color: string): Make =>
  () =>
    piece((root) => {
      const rand = seeded(5);
      const bolts = [0, 1, 2].map(() => {
        const material = glow(color, 0);
        material.transparent = true;
        material.depthWrite = false;
        const parts: Mesh[] = [];
        let [x, y] = [(rand() - 0.5) * 2, 2.6];
        for (let i = 0; i < 6; i++) {
          const [nx, ny] = [x + (rand() - 0.5) * 1.3, y - 0.55 - rand() * 0.4];
          parts.push(strut(material, 0.05 * (1 - i * 0.12), [x, y, 0], [nx, ny, 0], 0.04 * (1 - i * 0.12), 4));
          if (i === 2 || i === 3) parts.push(strut(material, 0.028, [x, y, 0], [x + (rand() - 0.5) * 2.2, y - 0.9, 0], 0.005, 4));
          [x, y] = [nx, ny];
        }
        still(root, ...parts);
        const cloud = light(color, 8, x * 0.4, 1.2, -0.2, 0);
        root.add(cloud);
        return { material, cloud };
      });
      return (time) =>
        bolts.forEach(({ material, cloud }, i) => {
          const since = (time + i * 5.3) % 15.9;
          const power = since < 1 ? (1 - since) ** 2 : 0;
          material.opacity = power;
          glimmer(cloud, 0, 0.5, power);
        });
    });

/** Pasărea de foc. */
const phoenix =
  (body: string, tail: string, flame: string): Make =>
  () =>
    piece((root) => {
      const [a, b] = [solid(body), solid(tail)];
      const bird: Piece = flock({
        body: [bar(a, 0.05, 0.17, 0.8, 0.1, 0, 0, 6), ball(a, 0.14, 0.56, 0.08, 0), cone(b, 0.05, 0.16, 0.68, 0, 0, 4), petal(b, [-0.3, 0, 0], [-1.5, 0.1, 0], 0.22), petal(b, [-0.3, 0, 0.05], [-1.35, -0.12, 0.3], 0.16), petal(b, [-0.3, 0, -0.05], [-1.35, -0.12, -0.3], 0.16)],
        wings: [wing(a, 1.35, 0.55, 0.35), wing(b, 1.7, 0.3, 0.75, 0.02, -0.2)],
        count: 1,
        spread: [0, 0, 0],
        flap: 0.55,
        lift: 0.6,
        size: [1, 1],
      });
      root.add(bird.root, trail(6, 0.8, flame, -0.2), light(flame, 3.2, 0, 0, 0, 0.45));
      const sparks = puffs({ count: 22, colors: [flame, tail], size: 0.16, seconds: 2.2, opacity: 0.9, light: true, move: (at, life, x, y) => at.set(-0.5 - life * 4.5, (x - 0.5) * (0.5 + life * 1.6) - life * 0.4, (y - 0.5) * 1.4) });
      root.add(sparks.points);
      return (time) => {
        bird.animate?.(time);
        sparks.animate(time);
      };
    });

// ---------- 5 · Galactic Rim ----------

const GOLD = solid('#e0ab42');
const GOLD2 = solid('#f6d684');
const IVORY = solid('#f0e6cc');
const NIGHT = solid('#3a3470');

/** Farul de la marginea galaxiei: raza lui se rotește peste tot cerul. */
const starLighthouse: Make = () =>
  piece((root) => {
    mosaic(
      root,
      0,
      tube(NIGHT, 1.05, 1.25, 0.3, 0, -0.12, 0, 10),
      tube(IVORY, 0.42, 0.68, 1.6, 0, 0.18, 0, 10),
      ...[0.5, 0.95, 1.4].map((y) => hoop(GOLD, 0.66 - y * 0.14, 0.045, 0, y + 0.1, 0, 12)),
      tube(GOLD, 0.62, 0.5, 0.12, 0, 1.78, 0, 10),
      ...around(6, 0.42).map(({ x, z }) => strut(GOLD, 0.03, [x, 1.88, z], [x, 2.35, z])),
      cone(NIGHT, 0.56, 0.42, 0, 2.35, 0, 10),
      ball(GOLD2, 0.08, 0, 2.8, 0),
      box(GOLD, 0.3, 0.42, 0.1, 0, 0.15, 0.66),
    );
    still(root, ball(glow('#fff2c4'), 0.2, 0, 2.1, 0));
    const lamp = light('#ffe6a0', 1.6, 0, 2.1, 0, 0.8);
    root.add(lamp);
    const beams = new Group();
    beams.position.y = 2.1;
    const rays = [0, 1].map((side) => {
      const beam = ray(7, 0.25, 1.5, '#ffe2a0', 0.75);
      beam.rotation.y = side * Math.PI;
      beams.add(beam);
      return beam;
    });
    root.add(beams);
    return (time) => {
      const angle = time * 0.45;
      beams.rotation.y = angle;
      // Când bate spre colonie, raza nu se mai vede ca o dungă pe sol: în locul ei, felinarul strălucește mai tare.
      const front = -Math.sin(angle);
      rays.forEach((beam, side) => setOpacity(beam, 1 - Math.min(Math.max(((side ? -front : front) - 0.1) / 0.4, 0), 1)));
      lamp.scale.setScalar(1.6 * (1 + 0.9 * Math.abs(front) ** 6));
    };
  });

/** Observatorul de aur: cupola se deschide spre galaxie, iar luneta o urmărește. */
const observatory: Make = () =>
  piece((root) => {
    mosaic(root, 0, tube(IVORY, 1, 1.1, 0.75, 0, -0.12, 0, 12), hoop(GOLD, 1.02, 0.07, 0, 0.63, 0, 14), ...around(8, 1.04, 0.2).map(({ x, z }) => tube(GOLD2, 0.06, 0.07, 0.72, x, -0.1, z, 6)), box(NIGHT, 0.36, 0.45, 0.1, 0, -0.1, 1.06), ball(GOLD, 0.2, -1.35, 0, 0.5, 0), ball(GOLD2, 0.14, -1.1, -0.02, 0.85, 0));
    const top = mosaic(root, 0.65, turned(dome(NIGHT, 0.95, 0, 0, 0), 0, 0, 0), ring(GOLD, 0.95, 0.05, 0, 0, 0, 18, Math.PI), turned(ring(GOLD, 0.95, 0.05, 0, 0, 0, 18, Math.PI), 0, Math.PI / 2, 0), strut(GOLD, 0.2, [0, 0.35, 0.3], [0, 1.25, 1.2], 0.28, 10), strut(GOLD2, 0.3, [0, 1.2, 1.15], [0, 1.32, 1.27], 0.3, 10));
    const lens = light('#ffe6a0', 0.9, 0, 1.95, 1.22, 0.7);
    top.add(lens);
    lens.position.y = 1.36;
    return (time) => {
      top.rotation.y = Math.sin(time * 0.12) * 0.9;
      glimmer(lens, 0.35, 0.95, beat(time, 4));
    };
  });

/** O corabie regală cu pânze de lumină. */
const galleonParts = (hull: string, trim: string, sail: string): Mesh[] => {
  const [a, b, c] = [solid(hull), solid(trim), solid(sail)];
  return [
    bar(a, 0.05, 0.36, 1.1, 1.15, -0.05, 0, 6),
    bar(a, 0.36, 0.42, 1.3, 0, -0.05, 0, 6),
    box(b, 0.5, 0.36, 0.62, -0.7, 0.14),
    box(b, 2, 0.06, 0.74, -0.05, 0.12),
    strut(b, 0.03, [1.2, 0.05, 0], [2, 0.45, 0]),
    ...[0.65, -0.15, -0.8].flatMap((x, i) => [strut(b, 0.035, [x, 0.1, 0], [x, 1.7 - i * 0.15, 0]), petal(c, [x + 0.12, 0.3, 0], [x + 0.02, 1.6 - i * 0.15, 0], 0.72), petal(c, [x + 0.05, 0.95, -0.55], [x + 0.05, 0.95, 0.55], 0.6)]),
    ball(b, 0.07, 0.65, 1.75, 0),
  ];
};

export const galleon =
  (hull: string, trim: string, sail: string, wake: string): Make =>
  () =>
    piece((root) => {
      mosaic(root, 0, ...galleonParts(hull, trim, sail));
      root.add(trail(5, 0.7, wake, -0.9, -0.05), light(wake, 1.3, -1, 0, 0, 0.6));
      return (time) => root.rotation.set(Math.sin(time * 0.7) * 0.07, 0, Math.sin(time * 0.5) * 0.05);
    });

/** Flota regală: nava-amiral și două corăbii mai mici. */
const royalFleet: Make = () =>
  piece((root) => {
    const ships = [
      [1.2, 0.3, 0, 1],
      [-1.6, -0.9, 1.2, 0.6],
      [-2.2, 1, -1.2, 0.55],
    ].map(([x, y, z, size]) => {
      const ship = galleon('#6b4a8a', '#e8b84c', '#ffeebc', '#ffd070')();
      const holder = new Group();
      holder.position.set(x, y, z);
      holder.scale.setScalar(size);
      holder.add(ship.root);
      root.add(holder);
      return ship;
    });
    return (time) => ships.forEach((ship, i) => ship.animate?.(time + i * 1.7));
  });

/** O poartă stelară de aur, cu orizontul ei. */
const starGate: Make = () =>
  piece((root) => {
    mosaic(root, 0, ring(GOLD, 1.5, 0.17, 0, 0, 0, 24), ring(IVORY, 1.72, 0.06, 0, 0, 0, 24), ...around(8, 1.5).map(({ angle, x, z }) => turned(box(NIGHT, 0.26, 0.4, 0.44, x, z - 0.2), 0, 0, -angle)), ...around(4, 1.95, 0.39).map(({ angle, x, z }) => turned(cone(GOLD2, 0.14, 0.5, x, z - 0.25, 0, 4), 0, 0, -angle)));
    const eye = horizon('#c9a4ff', 1.36, 0);
    root.add(eye, light('#b89aff', 4.4, 0, 0, -0.3, 0.45));
    return (time) => (eye.rotation.z = -time * 0.5);
  });

// ---------- fundalurile ----------

export const SEASON_ONE: readonly SceneryLook[] = [
  // 1 · Abandoned Asteroid: epava, colonia părăsită, stația ruptă, convoaie care trec.
  {
    land: [crashedFreighter, lostOutpost],
    hang: [
      { make: brokenStation, at: [-0.14, 0.74], size: 5.6, bob: 0.1 },
      { make: brokenStation, at: [0, 0.75], turn: 130, size: 10, bob: 0.1 },
      { make: brokenStation, at: [0, 0.7], turn: 250, size: 8, bob: 0.1 },
    ],
    pass: [
      { make: convoy('#8d95aa', '#4a5268', '#c9772f', '#7fc0ff'), y: [0.62, 0.86], size: 3.6, seconds: 26, every: 38, delay: 3 },
      { make: shootingStar('#a9c4ff'), y: [0.98, 0.6], size: 2.2, far: 260, seconds: 2.6, every: 11, delay: 7, span: 46 },
    ],
    air: { shape: 'dot', colors: ['#b9b4d8', '#8f8ab0', '#d8d4f0'], count: 90, size: 0.045, wind: [0.12, 0.03, 0.05], sway: 0.3, opacity: 0.6 },
  },
  // 2 · Frost Belt: aurore, nava din gheață, gheizere, o cometă, ninsoare.
  {
    land: [frozenShip, iceGeyser],
    hang: [
      { make: () => ribbon({ length: 13, height: 3.6, colors: ['#2fe8b0', '#2a7ad8'], depth: 0.9 }), at: [-0.25, 0.66], size: 22, far: 378 },
      { make: () => ribbon({ length: 13, height: 3.2, colors: ['#39e0d0', '#5a5af0'], depth: 1.1, speed: 0.28 }), at: [0, 0.68], turn: 90, size: 22, far: 378 },
      { make: () => ribbon({ length: 14, height: 3.6, colors: ['#4af0a0', '#2f9ad8'], depth: 1, speed: 0.32 }), at: [0, 0.66], turn: 185, size: 22, far: 378 },
      { make: () => ribbon({ length: 13, height: 3.4, colors: ['#2fd8e8', '#7a5af0'], depth: 0.9, speed: 0.3 }), at: [0, 0.68], turn: 270, size: 22, far: 378 },
      { make: icebergs, at: [-0.42, 0.55], size: 4.6, bob: 0.1 },
      { make: icebergs, at: [0, 0.7], turn: 140, size: 7 },
    ],
    pass: [
      { make: comet('#e4faff', '#6fc8ff'), y: [0.96, 0.66], size: 3, far: 220, seconds: 15, every: 29, delay: 3, span: 60 },
      { make: convoy('#eef3fa', '#ff7a3c', '#5a9ac0', '#9fe8ff'), y: [0.6, 0.72], size: 3, seconds: 27, every: 47, delay: 20, back: true },
    ],
    air: { shape: 'dot', colors: ['#ffffff', '#dff4ff'], count: 170, size: 0.065, wind: [0.35, -0.55, 0.15], sway: 0.35, opacity: 0.85 },
  },
  // 3 · Iron Moon: excavatorul, topitoria, șantierul orbital, trenuri de minereu.
  {
    land: [digger, foundry],
    hang: [
      { make: shipyard, at: [-0.3, 0.76], size: 5, yaw: 0.35, bob: 0.05 },
      { make: shipyard, at: [0, 0.72], turn: 100, size: 9, yaw: -0.4, bob: 0.05 },
      { make: shipyard, at: [0, 0.75], turn: 235, size: 9, yaw: 0.3, bob: 0.05 },
    ],
    pass: [
      { make: oreTrain, y: [0.58, 0.66], size: 3.3, seconds: 30, every: 41, delay: 3 },
      { make: convoy('#8a8f9c', '#a34e2a', '#d8a32e', '#ffb060'), y: [0.92, 0.8], size: 2.8, seconds: 24, every: 53, delay: 24, back: true },
    ],
    air: { shape: 'dot', colors: ['#c08058', '#8a5a40', '#e0b08a'], count: 130, size: 0.05, wind: [1.1, 0.02, 0.5], sway: 0.2, opacity: 0.55 },
  },
  // 4 · Crimson Nebula: vulcanul, arcul de lavă, fulgere, pasărea de foc, jar.
  {
    land: [volcano, lavaArch],
    hang: [
      { make: lightning('#ffb0c0'), at: [-0.2, 0.72], size: 12, far: 300 },
      { make: lightning('#ff9ab4'), at: [0, 0.75], turn: 100, size: 15, far: 300 },
      { make: lightning('#ffb0c0'), at: [0, 0.75], turn: 220, size: 15, far: 300 },
    ],
    pass: [
      { make: phoenix('#c81f48', '#ff7a5a', '#ff4a5c'), y: [0.64, 0.88], size: 6, seconds: 20, every: 31, delay: 3 },
      { make: shootingStar('#ff5c7c', 11), y: [1, 0.62], size: 2.2, far: 260, seconds: 2.8, every: 9, delay: 6, span: 46, back: true },
    ],
    air: { shape: 'dot', colors: ['#ff5a4a', '#ff2f5c', '#ffb080'], count: 120, size: 0.055, wind: [0.15, 0.5, 0.05], sway: 0.35, opacity: 0.9, light: true },
  },
  // 5 · Galactic Rim: farul, observatorul, poarta stelară, flota regală, praf de aur.
  {
    land: [starLighthouse, observatory],
    hang: [
      { make: starGate, at: [-0.12, 0.62], size: 6, yaw: 0.35, bob: 0.08 },
      { make: starGate, at: [0, 0.72], turn: 110, size: 9, yaw: -0.4, bob: 0.08 },
      { make: starGate, at: [0, 0.72], turn: 240, size: 9, yaw: 0.4, bob: 0.08 },
    ],
    pass: [
      { make: royalFleet, y: [0.6, 0.84], size: 4.2, seconds: 27, every: 38, delay: 3 },
      { make: shootingStar('#ffe6a0'), y: [0.98, 0.64], size: 2, far: 260, seconds: 2.6, every: 13, delay: 8, span: 46 },
    ],
    air: { shape: 'dot', colors: ['#ffe6a0', '#ffc861', '#fff6dc'], count: 110, size: 0.05, wind: [0.1, -0.12, 0.05], sway: 0.4, opacity: 0.9, light: true, blink: 3 },
  },
];

/** Bucăți folosite și de celelalte sezoane. */
export const shipParts = { freighterHull, galleonParts };
