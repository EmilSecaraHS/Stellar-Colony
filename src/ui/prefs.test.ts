import { describe, expect, it } from 'vitest';
import { CAMERA_TILT_DEG, CUSTOM_TILT_MAX, CUSTOM_TILT_MIN } from '../data/config';
import { DEFAULT_PREFS, parsePrefs } from './prefs';

describe('preferințele', () => {
  it('fără preferințe salvate, camera e fixă, la unghiul din config', () => {
    expect(parsePrefs(null)).toEqual(DEFAULT_PREFS);
    expect(DEFAULT_PREFS.view).toEqual({ mode: 'fixed', tilt: CAMERA_TILT_DEG });
  });

  it('păstrează modul și unghiul ales', () => {
    expect(parsePrefs(JSON.stringify({ view: { mode: 'custom', tilt: 52 } })).view).toEqual({ mode: 'custom', tilt: 52 });
    expect(parsePrefs(JSON.stringify({ view: { mode: 'free', tilt: 40 } })).view.mode).toBe('free');
  });

  it('un unghi în afara glisorului se aduce între limite; ce nu se înțelege primește valoarea implicită', () => {
    expect(parsePrefs(JSON.stringify({ view: { mode: 'custom', tilt: 5 } })).view.tilt).toBe(CUSTOM_TILT_MIN);
    expect(parsePrefs(JSON.stringify({ view: { mode: 'custom', tilt: 500 } })).view.tilt).toBe(CUSTOM_TILT_MAX);
    expect(parsePrefs(JSON.stringify({ view: { mode: 'orbit' } })).view.mode).toBe('fixed');
    expect(parsePrefs('nu e json')).toEqual(DEFAULT_PREFS);
  });
});
