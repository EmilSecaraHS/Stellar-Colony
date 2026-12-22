import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { flatAt, frameAt, MAP_ORIGIN, R, raySphere, surfacePoint, toFlat, toMap } from './asteroid';
import { forwardFlat, leadDistance, mixPose, poseCamera, type Pose } from './cameraRig';

describe('asteroidul', () => {
  it('mijlocul coloniei e polul de sus, în originea scenei', () => {
    expect(toFlat(MAP_ORIGIN)).toEqual({ u: 0, v: 0 });
    const top = surfacePoint(0, 0);
    expect(top.length()).toBeCloseTo(0);
  });

  it('harta și suprafața se corespund exact, în ambele sensuri', () => {
    for (const [u, v] of [
      [0, 0],
      [3.2, -1.5],
      [-6, 9.5],
      [11, 4],
    ]) {
      const back = flatAt(surfacePoint(u, v, 0.4));
      expect(back.u).toBeCloseTo(u, 6);
      expect(back.v).toBeCloseTo(v, 6);
    }
    expect(toMap(toFlat([120, 980]))).toEqual([120, 980]);
  });

  it('distanța de pe hartă e distanța măsurată pe suprafață, iar solul coboară spre margini', () => {
    const p = surfacePoint(5, 0);
    const arc = Math.acos(p.clone().sub(new Vector3(0, -R, 0)).normalize().y) * R;
    expect(arc).toBeCloseTo(5, 6);
    expect(p.y).toBeLessThan(0);
  });

  it('reperul local are verticala spre exterior și direcțiile hărții perpendiculare', () => {
    const frame = frameAt(4, -3);
    expect(frame.up.dot(frame.east)).toBeCloseTo(0, 6);
    expect(frame.up.dot(frame.south)).toBeCloseTo(0, 6);
    expect(frame.east.dot(frame.south)).toBeCloseTo(0, 6);
    // La mijlocul coloniei, „est” e +X, iar „sud” (în jos pe hartă) e +Z.
    const center = frameAt(0, 0);
    expect(center.east.x).toBeCloseTo(1);
    expect(center.south.z).toBeCloseTo(1);
  });

  it('o rază de sus nimerește solul, una spre cer îl ratează', () => {
    const t = raySphere(new Vector3(0, 10, 0), new Vector3(0, -1, 0));
    expect(t).toBeCloseTo(10);
    expect(raySphere(new Vector3(0, 10, 0), new Vector3(0, 1, 0))).toBeNull();
  });
});

describe('camera', () => {
  const pose: Pose = { u: 1, v: 2, distance: 12, elevation: 35, azimuth: 45 };

  it('stă la distanța cerută, cu înclinarea cerută față de sol', () => {
    const { position, target, up } = poseCamera(pose);
    expect(position.distanceTo(target)).toBeCloseTo(12);
    const height = position.clone().sub(target).dot(up);
    expect(Math.asin(height / 12) * (180 / Math.PI)).toBeCloseTo(35);
  });

  it('la 0° privește spre partea de sus a hărții', () => {
    expect(forwardFlat(0).v).toBeCloseTo(-1);
    expect(forwardFlat(90).u).toBeCloseTo(1);
  });

  it('ținta ajunge sub mijloc când punctul privit se mută înaintea ei', () => {
    expect(leadDistance(pose, 40, 0.4)).toBeGreaterThan(0);
    expect(leadDistance({ ...pose, distance: 24 }, 40, 0.4)).toBeCloseTo(2 * leadDistance(pose, 40, 0.4));
  });

  it('rotirea trece pe drumul cel mai scurt', () => {
    const mid = mixPose({ ...pose, azimuth: 350 }, { ...pose, azimuth: 10 }, 0.5);
    expect(((mid.azimuth % 360) + 360) % 360).toBeCloseTo(0);
  });
});
