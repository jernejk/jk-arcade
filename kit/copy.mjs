// node kit/copy.mjs [--check]   Copies the kit into every game that uses it.
import {existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
const root = new URL('../', import.meta.url), kit = new URL('kit/', root), check = process.argv.includes('--check');
const files = readdirSync(kit).filter(name => name.endsWith('.js'));
// Every kit module a game's own scripts ask for, and the ones those ask for in turn.
function wanted(game) {
  const names = new Set(), look = (text, pattern) => { for (const [, name] of text.matchAll(pattern)) if (!names.has(name)) { names.add(name); if (files.includes(name)) look(readFileSync(new URL(name, kit), 'utf8'), /from '\.\/([\w-]+\.js)'/g); } };
  for (const file of readdirSync(game)) if (/\.(js|html)$/.test(file)) look(readFileSync(new URL(file, game), 'utf8'), /['"](?:\.\/)?kit\/([\w-]+\.js)['"]/g);
  return names;
}
let wrong = 0;
for (const game of readdirSync(root, {withFileTypes: true})) {
  if (!game.isDirectory() || game.name === 'kit' || game.name.startsWith('.')) continue;
  const home = new URL(game.name + '/', root), folder = new URL('kit/', home), names = wanted(home), there = existsSync(folder);
  if (!names.size && !there) continue;
  if (!there && !check) mkdirSync(folder);
  for (const name of there ? readdirSync(folder) : []) if (files.includes(name) && !names.has(name)) { wrong++; console.error(`${game.name}/kit/${name} is not used`); }
  for (const name of names) {
    if (!files.includes(name)) { wrong++; console.error(`${game.name} asks for kit/${name}, which does not exist`); continue; }
    const from = readFileSync(new URL(name, kit), 'utf8'), to = new URL(name, folder);
    if (existsSync(to) && readFileSync(to, 'utf8') === from) continue;
    if (check) { wrong++; console.error(`${game.name}/kit/${name} is ${existsSync(to) ? 'stale' : 'missing'}. Run node kit/copy.mjs`); }
    else { writeFileSync(to, from); console.log('copied', `${game.name}/kit/${name}`); }
  }
}
process.exitCode = wrong ? 1 : 0;
