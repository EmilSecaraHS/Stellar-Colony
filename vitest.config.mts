// Testele logicii jocului (motor, salvare, sesiune, misiuni, formatare, harta) și simularea ritmului.
// Rulează în Node, fără React Native: fișierele testate nu ating interfața.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
  },
});
