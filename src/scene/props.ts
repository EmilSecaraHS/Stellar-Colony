// Formațiunile de pe sol, altele în fiecare sector: epave, cristale de gheață, plăci de fier, cioburi de jar, aur, ametiste,
// norișori, coloane rupte, țevi de orgă, prisme și obeliscuri.
import { BoxGeometry, Color, CylinderGeometry, Group, IcosahedronGeometry, InstancedMesh, LatheGeometry, Matrix4, MeshLambertMaterial, OctahedronGeometry, Quaternion, Vector2, Vector3, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { meteoriteSpots, type Point } from '../ui/mapLayout';
import { propSpots } from './propSpots';
import { lookOf, type SectorLook } from './sectors';
import { placeOnSurface } from './world';

/** Forma unei bucăți, cu baza la înălțimea 0, cam de o unitate. */
const SHAPES: Record<SectorLook['props']['shape'], () => BufferGeometry> = {
  wreck: () => new BoxGeometry(0.13, 1.1, 0.13).translate(0, 0.45, 0),
  // O prismă cu șase fețe și vârf ascuțit.
  crystal: () => new CylinderGeometry(0.02, 0.17, 1, 6, 1).translate(0, 0.45, 0),
  slab: () => new BoxGeometry(0.5, 0.75, 0.09).translate(0, 0.28, 0),
  shard: () => new OctahedronGeometry(0.24, 0).scale(0.75, 2.6, 0.75).translate(0, 0.42, 0),
  // O coloană groasă cu șase fețe, terminată într-un vârf scurt.
  amethyst: () => new LatheGeometry([new Vector2(0.13, -0.1), new Vector2(0.19, 0.62), new Vector2(0, 0.96)], 6),
  // Un norișor: patru bile lipite.
  puff: () =>
    mergeGeometries([
      new IcosahedronGeometry(0.27, 1).translate(0, 0.24, 0),
      // Bilele mici au mai puține fețe: sunt sute de norișori pe hartă.
      new IcosahedronGeometry(0.21, 0).translate(0.27, 0.15, 0.04),
      new IcosahedronGeometry(0.19, 0).translate(-0.26, 0.14, -0.03),
      new IcosahedronGeometry(0.17, 0).translate(0.06, 0.13, 0.24),
    ]),
  // O coloană ruptă: soclul, trunchiul și un tambur căzut puțin pe-o parte.
  pillar: () =>
    mergeGeometries([
      new BoxGeometry(0.46, 0.14, 0.46).toNonIndexed().translate(0, 0.03, 0),
      new CylinderGeometry(0.15, 0.18, 0.62, 8).toNonIndexed().translate(0, 0.4, 0),
      new CylinderGeometry(0.17, 0.17, 0.2, 8).toNonIndexed().rotateZ(0.16).translate(0.03, 0.82, 0),
    ]),
  // O țeavă de orgă, cu gura ei și vârful tăiat.
  pipe: () =>
    mergeGeometries([
      new CylinderGeometry(0.12, 0.035, 0.24, 8).toNonIndexed().translate(0, 0.08, 0),
      new CylinderGeometry(0.12, 0.12, 0.86, 8).toNonIndexed().translate(0, 0.63, 0),
      new CylinderGeometry(0.145, 0.145, 0.05, 8).toNonIndexed().translate(0, 1.05, 0),
    ]),
  // O prismă cu trei fețe.
  prism: () => new CylinderGeometry(0.17, 0.2, 0.95, 3, 1).translate(0, 0.42, 0),
  // Un obelisc: patru fețe care se îngustează și un vârf.
  obelisk: () => new LatheGeometry([new Vector2(0.2, -0.1), new Vector2(0.2, 0.04), new Vector2(0.14, 0.06), new Vector2(0.09, 0.95), new Vector2(0, 1.12)], 4),
};

export class Props {
  readonly group = new Group();
  private mesh: InstancedMesh | null = null;

  use(sector: number, meteoriteTotal: number) {
    this.clear();
    const { shape, colors, glow, glowPower } = lookOf(sector).props;
    let seed = 7 + sector;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const pieces: { at: Point; lean: number; around: number; size: number; tint: number }[] = [];
    for (const [x, y] of propSpots(sector, meteoriteSpots(sector, meteoriteTotal))) {
      const count = 3 + Math.floor(rand() * 4);
      const scale = 0.55 + rand() * 0.55;
      for (let i = 0; i < count; i++) {
        const around = rand() * Math.PI * 2;
        // Piesa din mijloc stă cel mai drept și e cea mai înaltă; celelalte se apleacă în afară.
        const away = i === 0 ? 0 : 10 + rand() * 20;
        pieces.push({
          at: [x + Math.cos(around) * away, y + Math.sin(around) * away],
          lean: i === 0 ? rand() * 0.25 : 0.3 + rand() * 0.6,
          around,
          size: scale * (i === 0 ? 1 : 0.4 + rand() * 0.4),
          tint: rand(),
        });
      }
    }
    const mesh = new InstancedMesh(SHAPES[shape](), new MeshLambertMaterial({ color: '#ffffff', emissive: glow, emissiveIntensity: glowPower, flatShading: true }), pieces.length);
    const holder = { position: new Vector3(), quaternion: new Quaternion() };
    const matrix = new Matrix4();
    const scale = new Vector3();
    const axis = new Vector3();
    const turn = new Quaternion();
    const shades = colors.map((css) => new Color(css));
    const color = new Color();
    // Nuanța dintre două culori vecine din listă.
    const shade = (tint: number) => {
      const at = tint * (shades.length - 1);
      const i = Math.min(Math.floor(at), shades.length - 2);
      return color.copy(shades[i]).lerp(shades[i + 1], at - i);
    };
    pieces.forEach(({ at, lean, around, size, tint }, i) => {
      placeOnSurface(holder, at);
      // Aplecarea e spre exteriorul grupului: axa ei e perpendiculară pe direcția piesei.
      holder.quaternion.multiply(turn.setFromAxisAngle(axis.set(Math.sin(around), 0, -Math.cos(around)), lean));
      holder.quaternion.multiply(turn.setFromAxisAngle(axis.set(0, 1, 0), tint * Math.PI));
      mesh.setMatrixAt(i, matrix.compose(holder.position, holder.quaternion, scale.set(size, size * (0.8 + tint * 0.5), size)));
      mesh.setColorAt(i, shade(tint));
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.frustumCulled = false;
    this.mesh = mesh;
    this.group.add(mesh);
  }

  private clear() {
    if (!this.mesh) return;
    this.group.remove(this.mesh);
    this.mesh.geometry.dispose();
    (this.mesh.material as MeshLambertMaterial).dispose();
    this.mesh.dispose();
    this.mesh = null;
  }
}
