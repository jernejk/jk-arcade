// node kit/copy.mjs [--check]   Copies the kit into every game that uses it.
import {existsSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
const root = new URL('../', import.meta.url), kit = new URL('kit/', root), check = process.argv.includes('--check');
const files = readdirSync(kit).filter(name => name.endsWith('.js'));
let stale = 0;
for (const game of readdirSync(root, {withFileTypes: true})) {
  const folder = new URL(game.name + '/kit/', root);
  if (!game.isDirectory() || game.name === 'kit' || !existsSync(folder)) continue;
  for (const name of readdirSync(folder)) {
    if (!files.includes(name)) continue;
    const from = readFileSync(new URL(name, kit), 'utf8'), to = new URL(name, folder);
    if (readFileSync(to, 'utf8') === from) continue;
    stale++;
    if (check) console.error(game.name + '/kit/' + name + ' is stale. Run node kit/copy.mjs');
    else { writeFileSync(to, from); console.log('copied', game.name + '/kit/' + name); }
  }
}
process.exitCode = check && stale ? 1 : 0;
