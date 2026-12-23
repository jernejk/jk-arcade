// What the game says. Hints name the thing to look at first and the reason second.
import {FABRICS} from './cast.js';

const lines = (kind, ids) => ids.length === 1 ? `${kind} ${ids[0] + 1}` : `${kind}s ${ids.slice(0, -1).map(i => i + 1).join(', ')} and ${ids.at(-1) + 1}`;
const cap = text => text[0].toUpperCase() + text.slice(1);
const many = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
export const number = n => many[n] ?? String(n);

export function groupName(g, look) {
  return g.kind === 'row' ? `row ${g.at + 1}` : g.kind === 'col' ? `column ${g.at + 1}` : g.kind === 'patch' ? `the ${FABRICS[look.cloth[g.at]].name} patch` : g.kind === 'box' ? 'the boxes' : g.kind === 'cuke' ? 'the cucumber' : 'the goldfish';
}
// Where a group's sleepers lie, and what goes wrong when it can't seat the `left` it still wants.
const within = (g, look) => g.kind === 'bowl' ? 'around the goldfish' : g.kind === 'box' ? 'in the boxes' : 'in ' + groupName(g, look);
const short = (g, left, look) => g.kind === 'bowl' ? `the goldfish could never have ${g.need === 1 ? 'its sleeper' : g.need === 2 ? 'both its sleepers' : `all ${number(g.need)} of its sleepers`}`
  : g.kind === 'box' ? 'too few boxes would be left' : left === 1 ? `${groupName(g, look)} would have nowhere left for its ${g.need > 1 ? 'other ' : ''}sleeper` : `${groupName(g, look)} couldn’t fit the ${number(left)} sleepers it still wants`;
export function explain(step, m, look) {
  const name = id => groupName(m.groups[id], look), g = m.groups[step.group];
  switch (step.why) {
    case 'only': {
      const left = step.cats.length;
      if (g.kind === 'bowl') return `The goldfish needs every free square around it.`;
      if (g.kind === 'box') return left === 1 ? 'One box still needs a sleeper, and only one is free.' : 'Every free box needs a sleeper.';
      return left === 1 ? `${cap(name(g.id))} has one free square left.` : `${cap(name(g.id))} has ${number(left)} free squares left, and needs them all.`;
    }
    case 'must': return `Try to fit ${number(step.left)}${step.left < g.need ? ' more' : ''} sleepers ${within(g, look)} without touching. Every way uses ${step.cats.length > 1 ? 'these squares' : 'this square'}.`;
    case 'inside': {
      const other = m.groups[step.other], all = step.left > 1 ? `the ${number(step.left)} sleepers` : 'the sleeper';
      return `${g.kind === 'box' ? 'Every free box' : `Every free square ${g.kind === 'bowl' ? 'around the goldfish' : 'of ' + name(g.id)}`} is also ${other.kind === 'box' ? 'a box' : within(other, look)}. So ${all} ${within(other, look)} must lie there, and the rest stays empty.`;
    }
    case 'touch': case 'starve': return `With somebody ${step.shut.length > 1 ? 'on any of these squares' : 'here'}, ${short(g, step.left, look)}.`;
    case 'share': {
      const a = step.groups.map(id => m.groups[id]), b = step.others.map(id => m.groups[id]);
      const patches = step.turn ? b : a, rows = step.turn ? a : b, line = lines(rows[0].kind === 'row' ? 'row' : 'column', rows.map(r => r.at));
      const cloths = patches.map(p => FABRICS[look.cloth[p.at]].name), joined = `The ${cloths.slice(0, -1).join(', ')} and ${cloths.at(-1)} patches`;
      return step.turn ? `${cap(line)} can only be filled from ${joined[0].toLowerCase() + joined.slice(1)}. The rest of those patches is out.` : `${joined} only fit in ${line}. Nothing else can sleep there.`;
    }
    case 'chain': return `Think one step on. A sleeper here forces the next ones, and then ${short(g, step.left, look)}.`;
    case 'wrong': return 'This one looks comfy, but there’s no way to finish with it here.';
    case 'crossed': return 'Somebody could still sleep under this cross.';
    default: return 'This one’s on the house.';
  }
}
export function quarrelText(quarrel, names) {
  const [a, b] = names;
  if (quarrel.kind === 'touch') return `${b} wants more room. No touching.`;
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
