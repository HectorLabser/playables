// Valida games.json antes de publicar. Sin dependencias: node scripts/validate.mjs
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const fail = (message) => errors.push(message);

let data;
try {
  data = JSON.parse(readFileSync(join(root, 'games.json'), 'utf8'));
} catch (e) {
  console.error('ERROR: games.json no es un JSON válido: ' + e.message);
  process.exit(1);
}

if (!data.studio || typeof data.studio.name !== 'string' || !data.studio.name.trim()) {
  fail('studio.name es obligatorio');
}
if (!Array.isArray(data.games)) {
  fail('"games" debe ser una lista');
  data.games = [];
}

const isHttp = (u) => /^https?:\/\//i.test(u);
const hasScheme = (u) => /^[a-z][a-z0-9+.-]*:/i.test(u);

function checkImage(path, where) {
  if (!path) return;
  if (typeof path !== 'string') return fail(`${where}: debe ser texto`);
  if (isHttp(path)) return;
  if (hasScheme(path) || path.startsWith('//') || path.includes('..')) {
    return fail(`${where}: ruta de imagen no permitida (${path})`);
  }
  if (!existsSync(join(root, path))) fail(`${where}: no existe el archivo ${path}`);
}

const ids = new Set();
data.games.forEach((g, i) => {
  const where = `games[${i}]` + (g && g.id ? ` (${g.id})` : '');
  if (!g || typeof g !== 'object') return fail(`${where}: debe ser un objeto`);

  for (const key of ['id', 'title', 'summary', 'description', 'playUrl']) {
    if (typeof g[key] !== 'string' || !g[key].trim()) fail(`${where}: falta "${key}"`);
  }
  if (typeof g.id === 'string' && g.id) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(g.id)) fail(`${where}: "id" solo admite minúsculas, números y guiones`);
    if (ids.has(g.id)) fail(`${where}: "id" repetido`);
    ids.add(g.id);
  }
  if (g.playUrl && !isHttp(g.playUrl)) fail(`${where}: "playUrl" debe empezar por http(s)://`);
  if (g.repoUrl && !isHttp(g.repoUrl)) fail(`${where}: "repoUrl" debe empezar por http(s)://`);
  if (g.addedAt && !/^\d{4}-\d{2}-\d{2}$/.test(g.addedAt)) fail(`${where}: "addedAt" debe ser AAAA-MM-DD`);

  for (const key of ['platforms', 'authors', 'tags', 'screenshots', 'controls']) {
    if (g[key] !== undefined && !Array.isArray(g[key])) fail(`${where}: "${key}" debe ser una lista`);
  }
  checkImage(g.cover, `${where}.cover`);
  (Array.isArray(g.screenshots) ? g.screenshots : []).forEach((s, j) => checkImage(s, `${where}.screenshots[${j}]`));
});

if (errors.length) {
  console.error(errors.map((e) => 'ERROR: ' + e).join('\n'));
  process.exit(1);
}
console.log(`games.json correcto (${data.games.length} juegos)`);
