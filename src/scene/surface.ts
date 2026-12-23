// Mărimea suprafeței pe care desenează scena, în pixeli. Fără React Native aici, ca să se poată testa.

export interface SurfaceSize {
  width: number;
  height: number;
}

/**
 * Pe telefon (iOS și Android), expo-gl scrie `drawingBufferWidth` și `drawingBufferHeight` o singură dată, la
 * crearea contextului. Când harta își schimbă mărimea (dispare rândul de recomandări, se rotește tableta, se
 * trage de fereastră), suprafața nativă se mărește, dar valorile acelea rămân vechi. De aceea, după prima
 * așezare în pagină, mărimea se calculează din puncte și densitatea ecranului.
 *
 * Pe web (`density` = null), canvas-ul își ține singur mărimea la zi.
 */
export function surfaceSize(gl: { drawingBufferWidth: number; drawingBufferHeight: number }, layout: SurfaceSize | null, density: number | null): SurfaceSize {
  const size = layout && density ? { width: layout.width * density, height: layout.height * density } : { width: gl.drawingBufferWidth, height: gl.drawingBufferHeight };
  return { width: Math.max(Math.round(size.width), 1), height: Math.max(Math.round(size.height), 1) };
}
