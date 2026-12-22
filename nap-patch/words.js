// What the game says. Hints name the thing to look at first and the reason second.
import {FABRICS} from './cast.js';

const lines = (kind, ids) => ids.length === 1 ? `${kind} ${ids[0] + 1}` : `${kind}s ${ids.slice(0, -1).map(i => i + 1).join(', ')} and ${ids.at(-1) + 1}`;
const cap = text => text[0].toUpperCase() + text.slice(1);
const many = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
export const number = n => many[n] ?? String(n);

export function groupName(g, look) {
  return g.kind === 'row' ? `row ${g.at + 1}` : g.kind === 'col' ? `column ${g.at + 1}` : g.kind === 'patch' ? `the ${FABRICS[look.cloth[g.at]].name} patch` : g.kind === 'box' ? 'the boxes' : g.kind === 'cuke' ? 'the cucumber' : 'the goldfish';
}
export function explain(step, m, look) {
  const name = id => groupName(m.groups[id], look), g = m.groups[step.group];
  switch (step.why) {
    case 'only': {
      const left = step.cats.length;
      if (g.kind === 'bowl') return `The goldfish needs every free square around it.`;
      if (g.kind === 'box') return left === 1 ? 'One box still needs a cat, and only one is free.' : 'Every free box needs a cat.';
      return left === 1 ? `${cap(name(g.id))} has one free square left.` : `${cap(name(g.id))} has ${number(left)} free squares left, and needs them all.`;
    }
    case 'must': return `Try to fit ${number(g.need)} cats in ${name(g.id)} without touching. Every way uses this square.`;
    case 'inside': return `Every free square of ${name(step.group)} is also in ${name(step.other)}. So the rest of ${name(step.other)} can’t hold a cat.`;
    case 'touch': return `A cat ${step.shut.length > 1 ? 'on any of these squares' : 'here'} would leave ${name(step.group)} with nowhere to sleep.`;
    case 'starve': return `If a cat slept here, ${name(step.group)} would have nowhere left.`;
    case 'share': {
      const a = step.groups.map(id => m.groups[id]), b = step.others.map(id => m.groups[id]);
      const patches = step.turn ? b : a, rows = step.turn ? a : b, line = lines(rows[0].kind === 'row' ? 'row' : 'column', rows.map(r => r.at));
      const cloths = patches.map(p => FABRICS[look.cloth[p.at]].name), joined = `The ${cloths.slice(0, -1).join(', ')} and ${cloths.at(-1)} patches`;
      return step.turn ? `${cap(line)} can only be filled from ${joined[0].toLowerCase() + joined.slice(1)}. The rest of those patches is out.` : `${joined} only fit in ${line}. Nothing else can sleep there.`;
    }
    case 'chain': return `Think one step on. A cat here forces the next ones, and ${name(step.group)} ends up with nowhere.`;
    case 'wrong': return 'This cat looks comfy, but there’s no way to finish with it here.';
    case 'crossed': return 'A cat could still sleep under this cross.';
    default: return 'This one’s on the house.';
  }
}
export function quarrelText(quarrel, names) {
  const [a, b] = names;
  if (quarrel.kind === 'touch') return `${b} wants more room. Cats can’t touch.`;
  if (quarrel.kind === 'row') return `${b} has that row already.`;
  if (quarrel.kind === 'col') return `${b} has that column already.`;
  if (quarrel.kind === 'patch') return `${b} has that patch already.`;
  if (quarrel.kind === 'cuke') return `A cucumber! ${a} is having none of it.`;
  if (quarrel.kind === 'box') return 'Enough boxes are taken.';
  return 'The goldfish has enough company.';
}
export const clock = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const NIGHTLY = ['An easy one to start the week', 'Goldfish bowls', 'Cucumbers', 'No twist, just a good quilt', 'Cardboard boxes', 'Twin patches', 'The big one'];
export const DONE = ['All asleep', 'Not a peep', 'Lights out', 'Sound asleep', 'Everyone’s down', 'Night, night'];
