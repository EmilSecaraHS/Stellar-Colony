import { describe, expect, it } from 'vitest';
import { surfaceSize } from './surface';

/** Contextul de pe telefon: valorile rămân cele de la creare, orice s-ar întâmpla cu harta. */
const phone = { drawingBufferWidth: 1179, drawingBufferHeight: 1500 };

describe('surfaceSize', () => {
  it('folosește mărimea contextului până la prima așezare în pagină', () => {
    expect(surfaceSize(phone, null, 3)).toEqual({ width: 1179, height: 1500 });
  });

  it('pe telefon urmează harta când se mărește, deși contextul rămâne cu mărimea veche', () => {
    // Rândul de recomandări (58 de puncte) dispare când toate clădirile sunt la nivel maxim.
    expect(surfaceSize(phone, { width: 393, height: 500 }, 3)).toEqual({ width: 1179, height: 1500 });
    expect(surfaceSize(phone, { width: 393, height: 558 }, 3)).toEqual({ width: 1179, height: 1674 });
  });

  it('rotunjește la pixeli întregi pe densitățile de pe Android', () => {
    expect(surfaceSize(phone, { width: 411.43, height: 571.8 }, 2.625)).toEqual({ width: 1080, height: 1501 });
  });

  it('pe web rămâne la mărimea canvas-ului', () => {
    expect(surfaceSize({ drawingBufferWidth: 800, drawingBufferHeight: 600 }, { width: 393, height: 558 }, null)).toEqual({ width: 800, height: 600 });
  });

  it('nu dă niciodată o suprafață goală', () => {
    expect(surfaceSize(phone, { width: 0, height: 0 }, 3)).toEqual({ width: 1, height: 1 });
  });
});
