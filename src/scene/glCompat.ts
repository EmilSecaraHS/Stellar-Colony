/**
 * Expo Go pentru SDK 58 are în el codul nativ al unui expo-gl mai vechi (56.0.5–58.0.3), în care
 * `WebGL2RenderingContext` moștenește din `WebGLRenderingContext`. Three.js (r163+) vede atunci contextul
 * WebGL 2 ca `instanceof WebGLRenderingContext` și refuză să pornească („WebGL 1 is not supported since r163”).
 *
 * expo-gl 58.0.4 a reparat asta nativ (prototipurile sunt separate, ca în specificația WebGL 2); aici se face
 * același lucru în JS: tot ce venea prin moștenire (metodele și constantele WebGL 1) se copiază pe prototipul
 * WebGL 2, apoi legătura dintre prototipuri se taie. Contextele deja create rămân bune, pentru că își păstrează
 * prototipul WebGL 2. Pe web, într-un development build sau cu un Expo Go nou nu are ce schimba.
 *
 * Întoarce `true` dacă a schimbat ceva.
 */
export function detachWebGL2Prototype(scope: object = globalThis): boolean {
  const globals = scope as { WebGLRenderingContext?: unknown; WebGL2RenderingContext?: unknown };
  const webgl1 = globals.WebGLRenderingContext;
  const webgl2 = globals.WebGL2RenderingContext;
  if (typeof webgl1 !== 'function' || typeof webgl2 !== 'function') return false;
  const base: object = webgl1.prototype;
  const proto: object = webgl2.prototype;
  if (!base || !proto || !Object.prototype.isPrototypeOf.call(base, proto)) return false;

  for (let source = Object.getPrototypeOf(proto) as object | null; source && source !== Object.prototype; source = Object.getPrototypeOf(source) as object | null) {
    for (const key of Reflect.ownKeys(source)) {
      if (key === 'constructor' || Object.prototype.hasOwnProperty.call(proto, key)) continue;
      const descriptor = Object.getOwnPropertyDescriptor(source, key);
      if (descriptor) Object.defineProperty(proto, key, descriptor);
    }
  }
  Object.setPrototypeOf(proto, Object.prototype);
  return true;
}
