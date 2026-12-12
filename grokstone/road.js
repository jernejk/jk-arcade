// Bell Road borrows the seeded keep generator. Each Monday brings one of
// each silhouette, in a different order, with two changes of crew en route.
import { generateSpec, hashString, localDateString, seedLayout } from "./logic.js";

const CREWS = ["harpoon", "keg", "boulder"];
const WALLS = ["arch", "bond", "bridge"];

export function monday(day = localDateString()) {
  // Take the calendar date locally, then count whole days without DST jumps.
  const date = new Date(day + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
}

export function roadStart(save, day) {
  const week = monday(day);
  if (save.road?.week === week) return save.road;
  return { week, leg: 1, flags: 2, crew: CREWS[hashString(week) % 3], shots: 0, stars: 0 };
}

function wallSeed(week, leg) {
  const wall = WALLS[(hashString(week) + leg) % 3];
  let seed = hashString(week + "/wall/" + leg);
  // Search the fixed generator, never probe the player's board or upgrades.
  while (generateSpec(seed).pattern !== wall) seed = (seed + 1) >>> 0;
  return seed;
}

export function roadLayout(save, road) {
  const layout = seedLayout(save, wallSeed(road.week, road.leg));
  return {
    ...layout, mode: "road", road, id: "road-" + road.week + "-" + road.leg,
    name: "Bell Road · " + road.leg + " of 3", weapons: ["roundshot", road.crew],
  };
}

export function roadResult(road, outcome, flags) {
  const run = { ...road, flags, shots: road.shots + outcome.shots, stars: road.stars + outcome.stars };
  if (road.leg === 3) {
    const better = !road.best || run.shots < road.best.shots ||
      (run.shots === road.best.shots && run.stars > road.best.stars);
    const best = better ? { shots: run.shots, stars: run.stars } : road.best;
    return { run, best, reset: { ...roadStart({}, road.week), best } };
  }
  const leg = road.leg + 1;
  const seed = wallSeed(road.week, leg);
  const replacements = CREWS.filter(id => id !== road.crew);
  return {
    run, next: generateSpec(seed).pattern,
    stay: { ...run, leg, flags: flags + 1 },
    swap: { ...run, leg, crew: replacements[seed % 2] },
  };
}
