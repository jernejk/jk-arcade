import { boardStatus, pourStones } from './board.js';

export function fieldNote(mode, level, index, board, status, wave, moves) {
  if (status === 'won') {
    if (mode === 'daily') {
      return ['Today’s creek is clear', 'A new tray arrives at local midnight. Return to the map or replay this one.'];
    }
    if (mode === 'classic' && index === 9) {
      return ['Quiet water', 'The ten original trays are clear. Blue springs lie beyond the bend.'];
    }
    if (mode === 'journey' && index === 23) {
      return ['Out to sea', 'Return for a daily tray or grow the missing lilies on your map.'];
    }
    return ['Tray cleared', level.goal && board.blooms < level.goal
      ? 'Replay for a lily or follow the creek to the next tray.'
      : 'Every stone has found its pair. The next bend is open.'];
  }
  if (status === 'stuck') {
    return ['No pair in reach', 'Undo a turn. Moving a different stone aside can change the landing order.'];
  }
  if (mode === 'classic' && index === 0) {
    if (board.wells.some(stack => stack?.length > 1)) {
      return ['Lift a stone', 'Tap the ochre seed, then an empty well. The dot means there’s a stone underneath.'];
    }
    if (board.wells.filter(stack => stack?.[0] === 'r').length === 2) {
      return ['Match the ripples', 'Tap one blue ripple, then the other to clear both stones.'];
    }
    if (board.supply.length) return ['Pour from the creek', 'Tap Pour. The small mark shows where the next seed will land.'];
    return ['Clear the tray', 'Pair the two ochre seeds to finish your first tray.'];
  }
  if (mode === 'classic') {
    return ['Leave room to lift', 'Pair like marks or move a stone aside. Pour fills empty wells from the top left.'];
  }
  if (mode === 'journey' && index === 0 && moves.length === 0) {
    return ['Grow a lily', 'Move the lower right seed to the centre spring. Pour a matching seed onto it.'];
  }
  if (!board.supply.length) {
    return ['The creek is still', 'Pair the remaining stones. Lift one aside to uncover the mark below it.'];
  }
  if (wave.some(x => x.effect === 'bloom')) {
    return ['Lily ready', 'Pour to catch the matching stone in the blue spring. Both marks will clear.'];
  }
  if (board.current.springs.every(i => board.wells[i].length > 1)) {
    return ['Spring full', 'Lift a stone off the blue stack. Springs with one stone can catch a matching pour.'];
  }
  if (level.chapter === 0) {
    return ['Blue spring', 'Pour a match onto a single spring stone for a lily. A different mark stacks on top.'];
  }
  if (level.chapter === 1) {
    return ['Dry reeds', 'Gold wells stay dry. Save one for lifting, or set up a matching pour on the blue spring.'];
  }
  return [level.chapter === 2 ? 'Turn of tide' : 'Twin tides',
    'Blue springs catch matches. Gold reeds stay dry. They switch places with every pour.'];
}

export function nextAction(board, wave) {
  if (wave.length && boardStatus(pourStones(board)) === 'stuck') return 'This pour would leave no pair. Try a lift first.';
  if (wave.some(x => x.effect === 'bloom')) return 'Matching pour ready. Catch a lily!';
  if (wave.some(x => x.effect === 'cover')) return 'A different mark will cover the spring stone.';
  if (board.supply.length && !wave.length) return 'Free a well to make room for the pour.';
  if (board.wells.every(stack => !stack?.length)) return 'Pour the next stones into the tray.';
  return '';
}
