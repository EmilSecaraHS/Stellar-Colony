// Formațiunile de pe sol, altele în fiecare sector: epave, cristale de gheață, plăci de fier, cioburi de jar, aur.
import { BoxGeometry, Color, CylinderGeometry, Group, InstancedMesh, Matrix4, MeshLambertMaterial, OctahedronGeometry, Quaternion, Vector3, type BufferGeometry } from 'three';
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
    const [first, second] = colors.map((css) => new Color(css));
    const color = new Color();
    pieces.forEach(({ at, lean, around, size, tint }, i) => {
      placeOnSurface(holder, at);
      // Aplecarea e spre exteriorul grupului: axa ei e perpendiculară pe direcția piesei.
      holder.quaternion.multiply(turn.setFromAxisAngle(axis.set(Math.sin(around), 0, -Math.cos(around)), lean));
      holder.quaternion.multiply(turn.setFromAxisAngle(axis.set(0, 1, 0), tint * Math.PI));
      mesh.setMatrixAt(i, matrix.compose(holder.position, holder.quaternion, scale.set(size, size * (0.8 + tint * 0.5), size)));
      mesh.setColorAt(i, color.copy(first).lerp(second, tint));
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
