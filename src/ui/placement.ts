// Unde se așază cardul unei fabrici: deasupra plăcii dacă încape, altfel dedesubt sau lateral,
// fără să iasă vreodată din zona hărții. Fără DOM, ca să se poată testa.

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export type Side = 'above' | 'below' | 'right' | 'left';

export interface Placement {
  left: number;
  top: number;
  side: Side;
  /** Poziția săgeții pe marginea cardului (x pentru sus/jos, y pentru lateral), față de colțul cardului. */
  arrow: number;
}

/** Distanța dintre card și placă (aici stă săgeata). */
const GAP = 12;
/** Cât spațiu rămâne mereu între card și marginea zonei. */
const MARGIN = 8;
/** Săgeata nu ajunge niciodată pe colțurile rotunjite ale cardului. */
const ARROW_INSET = 18;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

export function placeCard(anchor: Box, card: { width: number; height: number }, bounds: Box): Placement {
  const right = bounds.left + bounds.width - MARGIN;
  const bottom = bounds.top + bounds.height - MARGIN;
  const minLeft = bounds.left + MARGIN;
  const minTop = bounds.top + MARGIN;
  const centerX = anchor.left + anchor.width / 2;
  const centerY = anchor.top + anchor.height / 2;

  // Chiar și când placa iese din zonă, cardul rămâne în ea.
  const vertical = (side: 'above' | 'below', top: number): Placement => {
    const left = clamp(centerX - card.width / 2, minLeft, right - card.width);
    return {
      left,
      top: clamp(top, minTop, bottom - card.height),
      side,
      arrow: clamp(centerX - left, ARROW_INSET, card.width - ARROW_INSET),
    };
  };
  const lateral = (side: 'left' | 'right', left: number): Placement => {
    const top = clamp(centerY - card.height / 2, minTop, bottom - card.height);
    return { left, top, side, arrow: clamp(centerY - top, ARROW_INSET, card.height - ARROW_INSET) };
  };

  const aboveTop = anchor.top - GAP - card.height;
  if (aboveTop >= minTop) return vertical('above', aboveTop);
  const belowTop = anchor.top + anchor.height + GAP;
  if (belowTop + card.height <= bottom) return vertical('below', belowTop);
  const rightLeft = anchor.left + anchor.width + GAP;
  if (rightLeft + card.width <= right) return lateral('right', rightLeft);
  const leftLeft = anchor.left - GAP - card.width;
  if (leftLeft >= minLeft) return lateral('left', leftLeft);
  // Nu încape nicăieri lângă placă: cardul stă în zonă, chiar dacă o acoperă.
  return vertical('above', clamp(aboveTop, minTop, bottom - card.height));
}
