import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PAGES_BASE = 'https://jernejk.github.io/jk-arcade/';
const REQUIRED_FIELDS = ['id', 'title', 'pitch', 'controls', 'url', 'shot'];

function parseRootArg(argv) {
  const idx = argv.indexOf('--root');
  if (idx !== -1 && argv[idx + 1]) return path.resolve(argv[idx + 1]);
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
}

function resolveTarget(root, url) {
  const clean = url.split(/[?#]/)[0];
  const full = path.resolve(root, clean);
  if (!full.startsWith(root + path.sep) && full !== root) return null;
  if (!existsSync(full)) return null;
  return statSync(full).isDirectory() ? path.join(full, 'index.html') : full;
}

function parseReadmeTable(markdown) {
  const rows = [];
  const lines = markdown.split(/\r?\n/);
  let inTable = false;
  for (const line of lines) {
    if (!inTable) {
      if (/^\|\s*Game\s*\|\s*Play\s*\|/.test(line)) inTable = true;
      continue;
    }
    if (/^\|\s*---/.test(line)) continue;
    if (!line.startsWith('|')) break;
    const cells = line
      .split('|')
      .slice(1, -1)
      .map((cell) => cell.trim());
    if (cells.length < 2) continue;
    const title = cells[0].split(/\s+[—–-]\s+/)[0].trim();
    const linkMatch = cells[1].match(/\[[^\]]+\]\(([^)]+)\)/);
    rows.push({ title, href: linkMatch ? linkMatch[1].trim() : '' });
  }
  return rows;
}

export function checkCatalog(root) {
  const errors = [];
  const gamesPath = path.join(root, 'games.json');
  const games = JSON.parse(readFileSync(gamesPath, 'utf8'));

  if (!Array.isArray(games) || games.length === 0) {
    return ['games.json must be a non-empty JSON array'];
  }

  const seenIds = new Set();
  const referencedShots = new Set();

  for (const [index, game] of games.entries()) {
    const label = game?.id || `index ${index}`;
    for (const field of REQUIRED_FIELDS) {
      if (typeof game?.[field] !== 'string' || !game[field].trim()) {
        errors.push(`games.json[${label}]: missing required string field "${field}"`);
      }
    }
    if (game?.id) {
      if (seenIds.has(game.id)) errors.push(`games.json: duplicate id "${game.id}"`);
      seenIds.add(game.id);
    }
    if (typeof game?.shot === 'string') {
      if (!game.shot.startsWith('shots/')) {
        errors.push(`games.json[${label}]: shot "${game.shot}" must live under shots/`);
      } else {
        referencedShots.add(game.shot);
        if (!existsSync(path.join(root, game.shot))) {
          errors.push(`games.json[${label}]: missing screenshot file ${game.shot}`);
        }
      }
    }
    if (typeof game?.url === 'string' && !/^https?:\/\//.test(game.url)) {
      const target = resolveTarget(root, game.url);
      if (!target || !existsSync(target)) {
        errors.push(`games.json[${label}]: relative url "${game.url}" has no index.html on disk`);
      }
    }
  }

  const shotsDir = path.join(root, 'shots');
  if (existsSync(shotsDir)) {
    for (const file of readdirSync(shotsDir).sort()) {
      const rel = `shots/${file}`;
      if (!referencedShots.has(rel)) {
        errors.push(`shots/${file}: unreferenced screenshot; either add to games.json or delete it`);
      }
    }
  }

  const readmePath = path.join(root, 'README.md');
  const readmeRows = parseReadmeTable(readFileSync(readmePath, 'utf8'));
  const expectedRows = games.map((game) => ({
    title: game.title,
    href: /^https?:\/\//.test(game.url) ? game.url : `${PAGES_BASE}${game.url}`,
  }));

  const readmeTitles = new Set(readmeRows.map((row) => row.title));
  for (const expected of expectedRows) {
    if (!readmeTitles.has(expected.title)) {
      errors.push(`README.md: missing table row for "${expected.title}" (present in games.json)`);
    }
  }
  const gameTitles = new Set(expectedRows.map((row) => row.title));
  for (const row of readmeRows) {
    if (!gameTitles.has(row.title)) {
      errors.push(`README.md: table row "${row.title}" is not in games.json`);
    }
  }
  if (readmeRows.length === expectedRows.length) {
    for (let i = 0; i < expectedRows.length; i++) {
      if (readmeRows[i].title !== expectedRows[i].title) {
        errors.push(
          `README.md: table row ${i + 1} is "${readmeRows[i].title}", expected "${expectedRows[i].title}" to match games.json order`,
        );
        break;
      }
      if (readmeRows[i].href !== expectedRows[i].href) {
        errors.push(
          `README.md: table row "${readmeRows[i].title}" links to "${readmeRows[i].href}", expected "${expectedRows[i].href}"`,
        );
      }
    }
  }

  const swPath = path.join(root, 'sw.js');
  const swSource = readFileSync(swPath, 'utf8');
  const coreMatch = swSource.match(/const\s+CORE\s*=\s*\[([\s\S]*?)\];/);
  if (!coreMatch) {
    errors.push('sw.js: could not locate CORE array');
  } else {
    const entries = [...coreMatch[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
    for (const entry of entries) {
      if (entry.startsWith('shots/')) {
        errors.push(
          `sw.js: do not hardcode "${entry}" in CORE; read game shots from games.json during install so games.json stays the single source of truth`,
        );
        continue;
      }
      const diskPath = entry === './' ? 'index.html' : entry;
      if (!existsSync(path.join(root, diskPath))) {
        errors.push(`sw.js: CORE entry "${entry}" does not exist on disk`);
      }
    }
  }

  const manifestPath = path.join(root, 'manifest.webmanifest');
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  for (const asset of [...(manifest.icons || []), ...(manifest.screenshots || [])]) {
    if (asset?.src && !existsSync(path.join(root, asset.src))) {
      errors.push(`manifest.webmanifest: asset "${asset.src}" does not exist on disk`);
    }
  }

  return errors;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = parseRootArg(process.argv.slice(2));
  const errors = checkCatalog(root);
  if (errors.length) {
    for (const error of errors) console.error(`ERROR: ${error}`);
    process.exit(1);
  }
  console.log('catalog check passed');
}
