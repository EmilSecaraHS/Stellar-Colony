// Primește pozele fabricilor din browser și le scrie în src/assets/factories/sector-N/fM.png.
// Pași: `npm run web`, apoi `node scripts/portraits.mjs`, apoi în consola browserului: `await colonyPortraits()`.
// Pentru un singur sector, de exemplu al 6-lea: `node scripts/portraits.mjs 6`, apoi `await colonyPortraits(6)`.
// Ascultă doar pe acest calculator, acceptă doar numele așteptate și se oprește singur după ultima poză.
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Ultimul sector cu poze; crește odată cu LEVELS din src/data/config.ts. */
const LAST = 18;
const only = process.argv[2] ? Number(process.argv[2]) : null;
if (only !== null && !(Number.isInteger(only) && only >= 2 && only <= LAST)) {
  console.error(`Sectorul trebuie să fie între 2 și ${LAST}.`);
  process.exit(1);
}
const TOTAL = (only === null ? LAST - 1 : 1) * 8;
const MAX_BYTES = 1_000_000;
const folder = join(dirname(fileURLToPath(import.meta.url)), '../src/assets/factories');
const saved = new Set();

const server = createServer((request, response) => {
  // Doar pagina jocului, pornită local, are voie să trimită.
  const origin = request.headers.origin ?? '';
  if (/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) response.setHeader('Access-Control-Allow-Origin', origin);
  response.setHeader('Access-Control-Allow-Headers', 'content-type');
  if (request.method === 'OPTIONS') return response.writeHead(204).end();
  const match = /^\/(sector-(\d+))\/(f[1-8])\.png$/.exec(request.url ?? '');
  const sector = Number(match?.[2]);
  if (request.method !== 'POST' || !match || sector < 2 || sector > LAST || (only !== null && sector !== only)) return response.writeHead(404).end();
  const chunks = [];
  let bytes = 0;
  request.on('data', (chunk) => {
    bytes += chunk.length;
    if (bytes > MAX_BYTES) request.destroy();
    else chunks.push(chunk);
  });
  request.on('end', () => {
    const data = Buffer.concat(chunks);
    if (data.subarray(1, 4).toString() !== 'PNG') return response.writeHead(400).end();
    mkdirSync(join(folder, match[1]), { recursive: true });
    writeFileSync(join(folder, match[1], `${match[3]}.png`), data);
    saved.add(match[0]);
    response.writeHead(200).end();
    if (saved.size === TOTAL) {
      console.log(`Gata: ${TOTAL} poze în ${folder}`);
      server.close();
      server.closeAllConnections();
    }
  });
});

server.listen(8099, '127.0.0.1', () => console.log(`Aștept pozele: rulează \`await colonyPortraits(${only ?? ''})\` în consola jocului.`));
