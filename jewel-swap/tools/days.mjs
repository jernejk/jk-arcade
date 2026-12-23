// Lets the players in bots.mjs make every daily piece and writes their marks: node jewel-swap/tools/days.mjs
import {writeFileSync} from 'node:fs';
import {ROUND, daily, spellMarks} from '../days.js';
import {measure} from './bots.mjs';

const list = [];
for (let n = 0; n < ROUND; n++) { const d = daily(n); list.push(measure(d.options, 20)); if (n % 20 === 0) console.log(n, d.week.name, d.stones.length, list.at(-1).join(' / ')); }
writeFileSync(new URL('../days.json', import.meta.url), JSON.stringify({marks: spellMarks(list)}) + '\n');
console.log('done');
