// Pozele fabricilor pentru meniuri, făcute din modelele 3D. Unealtă de dezvoltare, doar în browser: nu ajunge în
// jocul publicat. Se folosește din consolă, cu `node scripts/portraits.mjs` pornit: `await colonyPortraits()`, sau
// doar pentru sectorul 6: `node scripts/portraits.mjs 6` și `await colonyPortraits(6)`.
import { AdditiveBlending, Box3, CircleGeometry, Color, DirectionalLight, HemisphereLight, Mesh, MeshBasicMaterial, OrthographicCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { FACTORIES } from '../data/balance';
import { LEVELS } from '../data/config';
import { LIGHT } from '../ui/factories';
import { buildModel } from './models';
import { disposeBuilding } from './parts';
import { lookOf } from './sectors';
import { softDisc } from './textures';

const SIZE = 160;
/** Portul la care ascultă scripts/portraits.mjs. */
const RECEIVER = 'http://127.0.0.1:8099';

const toBlob = (canvas: HTMLCanvasElement) => new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('fără imagine'))), 'image/png'));

/** Pozează fabricile sectoarelor de la 2 încolo (sau doar ale lui `only`) și le trimite scriptului, care le scrie în src/assets/factories. */
export async function takePortraits(only?: number): Promise<number> {
  const canvas = document.createElement('canvas');
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(SIZE, SIZE, false);
  let count = 0;
  for (let sector = 1; sector < LEVELS.length; sector++) {
    if (only !== undefined && only !== sector + 1) continue;
    const look = lookOf(sector);
    for (const { id } of FACTORIES) {
      const scene = new Scene();
      const sun = new DirectionalLight(look.light.sun, look.light.sunPower);
      sun.position.set(-3, 5, 5);
      scene.add(new HemisphereLight(look.light.sky, look.light.ground, look.light.ambient * 1.25), sun);
      const { root, animate } = buildModel(id, sector);
      animate(1.3);
      // Doar modelul detaliat, nu și silueta de departe.
      const model = root.levels[0].object;
      scene.add(model);
      const box = new Box3().setFromObject(model);
      const size = box.getSize(new Vector3());
      // O pată de lumină pe sol, ca pe parcela ei.
      const floor = new Mesh(new CircleGeometry(1, 32), new MeshBasicMaterial({ map: softDisc(), color: new Color(LIGHT[id]), transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false }));
      floor.rotation.x = -Math.PI / 2;
      // Cadrul cuprinde toată clădirea, văzută puțin de sus și dintr-o parte, fără să-i taie colțurile.
      const half = Math.max(size.y * 0.47 + Math.max(size.x, size.z) * 0.22, size.x * 0.48 + size.z * 0.16) + 0.04;
      floor.scale.setScalar(half);
      scene.add(floor);
      const camera = new OrthographicCamera(-half, half, half, -half, 0.1, 20);
      const middle = new Vector3(0, size.y / 2, 0);
      camera.position.copy(middle).add(new Vector3(1.6, 2.1, 5));
      camera.lookAt(middle);
      renderer.setClearColor('#000000', 0);
      renderer.render(scene, camera);
      const response = await fetch(`${RECEIVER}/sector-${sector + 1}/${id}.png`, { method: 'POST', body: await toBlob(canvas) });
      if (!response.ok) throw new Error(`Poza ${id} din sectorul ${sector + 1} nu s-a salvat.`);
      disposeBuilding(root);
      count++;
    }
  }
  renderer.dispose();
  return count;
}
