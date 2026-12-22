import { describe, expect, it } from 'vitest';
import { detachWebGL2Prototype } from './glCompat';

const drawArrays = () => 'draw';
const texImage3D = () => '3d';

/** Ca în expo-gl 56.0.5–58.0.3 (Expo Go pentru SDK 58): WebGL 2 moștenește din WebGL 1. */
function oldExpoGl() {
  function WebGLRenderingContext() {}
  function WebGL2RenderingContext() {}
  Object.assign(WebGLRenderingContext.prototype, { drawArrays, LINEAR: 9729 });
  Object.setPrototypeOf(WebGL2RenderingContext.prototype, WebGLRenderingContext.prototype);
  Object.assign(WebGL2RenderingContext.prototype, { texImage3D });
  return { WebGLRenderingContext, WebGL2RenderingContext };
}

/** Ca în browser și în expo-gl 58.0.4+: prototipuri separate, cu metodele WebGL 1 copiate pe WebGL 2. */
function newExpoGl() {
  function WebGLRenderingContext() {}
  function WebGL2RenderingContext() {}
  Object.assign(WebGLRenderingContext.prototype, { drawArrays, LINEAR: 9729 });
  Object.assign(WebGL2RenderingContext.prototype, { drawArrays, LINEAR: 9729, texImage3D });
  return { WebGLRenderingContext, WebGL2RenderingContext };
}

describe('detachWebGL2Prototype', () => {
  it('face ca un context WebGL 2 din Expo Go să nu mai pară WebGL 1, păstrându-i metodele', () => {
    const scope = oldExpoGl();
    const gl = new (scope.WebGL2RenderingContext as unknown as new () => Record<string, unknown>)();
    expect(gl instanceof scope.WebGLRenderingContext).toBe(true);

    expect(detachWebGL2Prototype(scope)).toBe(true);

    expect(gl instanceof scope.WebGLRenderingContext).toBe(false);
    expect(gl instanceof scope.WebGL2RenderingContext).toBe(true);
    expect(gl.drawArrays).toBe(drawArrays);
    expect(gl.texImage3D).toBe(texImage3D);
    expect(gl.LINEAR).toBe(9729);
    expect(gl.constructor).toBe(scope.WebGL2RenderingContext);
    // Contextele WebGL 1 rămân neatinse.
    const gl1 = new (scope.WebGLRenderingContext as unknown as new () => Record<string, unknown>)();
    expect(gl1.drawArrays).toBe(drawArrays);
    expect(gl1.texImage3D).toBeUndefined();
  });

  it('nu schimbă nimic a doua oară, cu expo-gl nou sau fără WebGL', () => {
    const scope = oldExpoGl();
    detachWebGL2Prototype(scope);
    expect(detachWebGL2Prototype(scope)).toBe(false);

    const fresh = newExpoGl();
    const before = Reflect.ownKeys(fresh.WebGL2RenderingContext.prototype);
    expect(detachWebGL2Prototype(fresh)).toBe(false);
    expect(Reflect.ownKeys(fresh.WebGL2RenderingContext.prototype)).toEqual(before);

    expect(detachWebGL2Prototype({})).toBe(false);
  });
});
