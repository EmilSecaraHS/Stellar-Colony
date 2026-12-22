import { Decimal } from '../game/numbers';

/** După T urmează aa, ab, …, az, ba, … ca în multe jocuri idle; fiecare treaptă înseamnă ×1000. */
const UNITS = ['', 'K', 'M', 'B', 'T'];

export function unitFor(group: number): string {
  if (group < UNITS.length) return UNITS[group];
  const n = group - UNITS.length;
  return String.fromCharCode(97 + Math.floor(n / 26)) + String.fromCharCode(97 + (n % 26));
}

const toDecimal = (value: Decimal | number) => (value instanceof Decimal ? value : new Decimal(value));

/**
 * Singura funcție care scrie sume în joc: întregi sub 1.000, apoi cel mult trei cifre semnificative
 * și unitatea: 1.23K, 45.6M, 12.4ac. Se taie în jos, ca să nu afișăm energie pe care jucătorul nu o are.
 */
export function formatAmount(value: Decimal | number): string {
  const amount = toDecimal(value);
  if (amount.lt(1000)) return String(Math.floor(amount.toNumber() + 1e-9));
  const group = Math.floor(amount.exponent / 3);
  const leading = amount.mantissa * 10 ** (amount.exponent - group * 3);
  const digits = leading >= 100 ? 0 : leading >= 10 ? 1 : 2;
  const shown = Math.floor(leading * 10 ** digits + 1e-9) / 10 ** digits;
  return `${shown.toFixed(digits)}${unitFor(group)}`;
}

/** Un multiplicator: ×6, ×300, ×6.00M. */
export const formatMultiplier = (value: number) => (value < 1000 ? String(value) : formatAmount(value));

/** Ca formatAmount, dar valorile mici păstrează o zecimală (2.5 pe secundă). */
export function formatRate(value: Decimal | number): string {
  const amount = toDecimal(value);
  if (amount.gte(10)) return formatAmount(amount);
  return String(Math.floor(amount.toNumber() * 10 + 1e-9) / 10);
}

/** Durata unui ciclu: 0.51s, 6s, 1m 36s. */
export function formatSeconds(seconds: number): string {
  if (seconds >= 60) return `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`;
  if (seconds >= 10) return `${Math.round(seconds)}s`;
  return `${Math.round(seconds * 100) / 100}s`;
}

/** Durata unei absențe: 1 min, 1 h 30 min, 2 days 3 h. */
export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const dayLabel = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;
  if (days > 0) return hours % 24 === 0 ? dayLabel(days) : `${dayLabel(days)} ${hours % 24} h`;
  if (hours > 0) return minutes % 60 === 0 ? `${hours} h` : `${hours} h ${minutes % 60} min`;
  return `${minutes} min`;
}
