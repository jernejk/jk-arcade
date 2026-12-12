import { WELL_COUNT, boardStatus, createGame } from './board.js';
import { LEVELS } from './levels.js';
import { JOURNEY_LENGTH, REACHES, dailyTray } from './creek.js';

export const CLASSIC_KEY = 'jk-arcade:tallywell:v1';
export const CREEK_KEY = 'jk-arcade:tallywell:creek-v1';
const clamp = (value, max, fallback = 0) => Number.isInteger(value)
  ? Math.max(0, Math.min(max, value)) : fallback;

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? {};
  } catch {
    return {};
  }
}

export function loadProgress(day) {
  const classic = read(CLASSIC_KEY);
  const creek = read(CREEK_KEY);
  const cleared = clamp(classic.cleared, LEVELS.length);
  const last = Math.min(cleared, LEVELS.length - 1);
  const journey = clamp(creek.cleared, JOURNEY_LENGTH);
  const bend = Math.min(journey, JOURNEY_LENGTH - 1);
  return {
    classic: {
      cleared, lastLevel: clamp(classic.lastLevel, last, last), muted: classic.muted === true,
    },
    creek: {
      mode: ['journey', 'daily'].includes(creek.mode) ? creek.mode : 'classic',
      previous: creek.previous === 'journey' ? 'journey' : 'classic',
      cleared: journey,
      lastLevel: clamp(creek.lastLevel, bend, bend),
      flowers: Array.isArray(creek.flowers) ? [...new Set(creek.flowers.filter(
        index => Number.isInteger(index) && index >= 0 && index < journey,
      ))] : [],
      garden: Array.isArray(creek.garden) ? creek.garden.filter(
        chapter => Number.isInteger(chapter) && chapter >= 0 && chapter < REACHES.length,
      ).slice(-6) : [],
      daily: { day, won: creek.daily?.day === day && creek.daily.won === true,
        bloom: creek.daily?.day === day && creek.daily.bloom === true },
      sessions: { classic: creek.sessions?.classic, journey: creek.sessions?.journey,
        daily: creek.sessions?.daily },
    },
  };
}

export function saveProgress({ classic, creek }) {
  try {
    // Keep the original schema readable by old installs.
    localStorage.setItem(CLASSIC_KEY, JSON.stringify(classic));
    localStorage.setItem(CREEK_KEY, JSON.stringify(creek));
  } catch {
    // Session-only play in private or quota-limited browsers.
  }
}

export function rememberWin({ classic, creek }, mode, index, flowering) {
  if (mode === 'daily') {
    creek.daily.won = true;
    if (flowering && !creek.daily.bloom) {
      creek.garden = [...creek.garden, dailyTray(index).chapter].slice(-6);
    }
    creek.daily.bloom ||= flowering;
    return;
  }
  const record = mode === 'journey' ? creek : classic;
  if (mode === 'journey' && flowering && !creek.flowers.includes(index)) creek.flowers.push(index);
  if (record.cleared === index) {
    record.cleared++;
    record.lastLevel = Math.min(index + 1, (mode === 'journey' ? JOURNEY_LENGTH : LEVELS.length) - 1);
  }
}

// Save turns, not mutable board data. Replaying the log rebuilds Undo exactly,
// and an illegal turn in a stale save can only reset that one tray.
export function restoreTray(level, index, session) {
  const fresh = () => ({ game: createGame(level), moves: [] });
  if (session?.index !== index || !Array.isArray(session.moves) || session.moves.length > 4096) return fresh();
  const { game } = fresh();
  for (const turn of session.moves) {
    if (boardStatus(game.board) !== 'playing') return fresh();
    if (turn === 'P') {
      if (!game.pour()) return fresh();
    } else if (!Number.isInteger(turn) || !game.move(Math.floor(turn / WELL_COUNT), turn % WELL_COUNT)) {
      return fresh();
    }
  }
  return { game, moves: [...session.moves] };
}
