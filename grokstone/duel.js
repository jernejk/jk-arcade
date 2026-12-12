// One duel lives only as long as its keep. Orders are chosen *before* a shot,
// and the captain commits to a reply before the player picks a target.
import { aimToward, damageOf, hashString, hookYields, mulberry32, weaponById } from "./logic.js";

export const CAPTAINS = {
  pip: { name: "Pip", tint: "#f0ac58", pattern: ["low", "ball", "ball", "rock"] },
  patch: { name: "Patch", tint: "#90d8bf", pattern: ["mend", "rock", "ball"] },
  thorn: { name: "Thorn", tint: "#df91ae", pattern: ["hook", "ball", "hook"] },
  kiln: { name: "Kiln", tint: "#f07650", pattern: ["keg", "low", "keg"] },
  rook: { name: "Rook", tint: "#a9b3fa", pattern: ["rock", "low", "ball", "rock"] },
  crown: { name: "Queen Briar", tint: "#ffda6f", pattern: ["keg", "rock", "low", "ball", "hook"] },
};

const LESSONS = [
  ["pip", "One foot is gold. Break both diamonds."],
  ["patch", "Ring the bell, then crack the gold keystone.", "bell"],
  ["thorn", "Pull a timber free with Sable. Both must fall.", "harpoon"],
  ["kiln", "Burst a cask with Puck. Drop both casks.", "keg"],
  ["thorn", "Ring the bell, then cut the timber span.", "bell"],
  ["rook", "Break a foot with Bram. Gold resists hooks.", "boulder"],
  ["patch", "Crack the gold. Pull it free with Sable.", "harpoon"],
  ["crown", "Bram must break the sealed keystone.", "boulder"],
];
const CONTRACTS = {
  bell: "Ring the bell before the banner falls.",
  relay: "Hit the rival keep with two different crews.",
  guard: "Keep both teal supports standing.",
  frugal: "Win without spending a pennant.",
  rush: "Break a marked stone with Boost.",
};

export function supports(blocks, side) {
  const wall = blocks.filter(b => b.side === side);
  const key = wall.find(b => b.material === "keystone" && b.arch);
  if (key) return [key.id];
  const banner = wall.find(b => b.material === "banner");
  const seats = wall.filter(b => banner.neighbors.below.includes(b.id));
  return seats.flatMap(b => b.id.endsWith("lintel") ? b.neighbors.below : b.id);
}

export function contract(layout) {
  const lesson = layout.mode === "campaign" && LESSONS[layout.number - 1];
  const hash = layout.mode === "campaign" ? hashString(layout.id) : layout.seed;
  const rivals = ["rook", "kiln", "patch", "thorn", "crown"];
  const captain = lesson ? lesson[0] : rivals[hash % rivals.length];
  const seededFeat = Object.keys(CONTRACTS)[(hash >>> 8) % 5];
  const needsOrder = seededFeat === "guard" || seededFeat === "rush";
  const feasibleFeat = layout.road?.flags === 0 && needsOrder ? "bell" : seededFeat;
  const feat = lesson ? lesson[2] || "gold" : feasibleFeat;
  const goal = lesson ? lesson[1] : CONTRACTS[feat];
  const targets = supports(layout.blocks, "enemy");
  // Leave room for a detour to the bell even on a short two-post bridge.
  const par = lesson ? layout.par : Math.max(layout.par, targets.length + 2 + Number(feat === "bell"));
  const sky = lesson ? (layout.number - 1) % 4 : Math.floor(mulberry32(hash ^ 0xde174f8a)() * 4);
  return { captain, feat, goal, targets, par, sky };
}

function findBell(layout, targets) {
  // Fix it to a block Ida can actually reach. The regular front wall and
  // the low abutment on a short bridge can be very different heights.
  const face = layout.blocks.filter(b => b.side === "enemy" && b.col === 0 &&
    b.material !== "banner" && !targets.includes(b.id) && !b.heavy && !b.pin);
  face.sort((a, b) => Math.abs(a.row - 2) - Math.abs(b.row - 2));
  for (const b of face) {
    const aim = aimToward(layout.playerCannon, b, weaponById("roundshot"), layout.blocks, layout.wind, "player");
    if (aim?.hit?.id === b.id) return b.id;
  }
  return null;
}

export function startDuel(layout) {
  const terms = contract(layout);
  const tutorial = layout.mode === "campaign" && layout.number === 1;
  return {
    ...terms, tutorial, flags: tutorial ? 0 : layout.road?.flags ?? 1, order: "", turns: 0,
    bell: tutorial ? null : findBell(layout, terms.targets), rang: false,
    home: supports(layout.blocks, "player"), keptBoth: true,
    spent: 0, blocked: false, smashed: false, signature: false, crews: new Set(),
  };
}

const REPLIES = {
  ball: ["roundshot", "Chips"],
  low: ["roundshot", "Hits"],
  rock: ["boulder", "Crushes"],
  hook: ["harpoon", "Pulls"],
  keg: ["keg", "Blasts"],
};

export function planReply(duel, layout, blocks) {
  const captain = CAPTAINS[duel.captain];
  const move = captain.pattern[duel.turns % captain.pattern.length];
  const standing = blocks.filter(b => !b.loose);
  // Patch nominates one stone in advance. A missing stone cannot be rebuilt.
  if (move === "mend") {
    const target = standing.filter(b => duel.targets.includes(b.id))
      .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (target) return { move, targetId: target.id, amount: 75, text: "Mends the marked stone +75" };
  }
  const [weaponId, verb] = REPLIES[move] || REPLIES.ball;
  const feet = duel.home;
  const wall = standing.filter(b => b.side === "player");
  const posts = wall.filter(b => feet.includes(b.id))
    .sort((a, b) => a.hp - b.hp || b.x - a.x);
  const low = wall.find(b => b.material === "foundation" && b.col === 2);
  const target = (move === "low" && low) || posts[0] || wall[0];
  const weapon = replyPiece(weaponId);
  const aim = aimToward(layout.enemyCannon, target, weapon, blocks, layout.wind, "enemy");
  const hit = blocks.find(b => b.id === aim.hit?.id);
  const peril = hit && posts.length === 1 && posts[0].id === hit.id &&
    (weapon.yank || weapon.explode || damageOf(weapon, aim.hit.speed, false) >= hit.hp);
  const item = hit && feet.includes(hit.id) ? "your support" : "your wall";
  return { move, weaponId, angle: aim.angle, power: aim.power, targetId: hit?.id,
    text: peril ? "Last support in danger!" : verb + " " + item, peril };
}

// The small red casks splash both feet. Full-strength player casks can
// remove both in a single reply on some short, downwind approaches.
export function replyPiece(id) {
  const piece = weaponById(id);
  return id === "keg" ? { ...piece, explode: 135, explodeRadius: 59 } : piece;
}

export function equipped(weapon, order) {
  // Bonus is fixed on direct contact. The trajectory and blast stay unchanged.
  return order === "boost" ? { ...weapon, boost: 110 } : weapon;
}

export function commitShot(duel, crew) {
  const order = duel.flags ? duel.order : "";
  if (order) {
    duel.flags--;
    duel.spent++;
  }
  duel.order = "";
  duel.turns++;
  return { order, crew };
}

export function resolveShot(duel, shot, first, standing) {
  const rang = !!duel.bell && first === duel.bell;
  if (rang) {
    duel.rang = true;
    duel.flags++;
  }
  // A bell or a fallen banner cancels the reply. Keep any unused guard.
  if (shot.order === "guard" && (rang || !standing.has("ebanner"))) {
    duel.spent--;
    duel.flags++;
  }
  if (rang || !standing.has(duel.bell)) duel.bell = null;
  duel.keptBoth = duel.home.every(id => standing.has(id));
  if (first?.startsWith("e") && first !== "ebanner") duel.crews.add(shot.crew);
  if (duel.targets.includes(first) && !standing.has(first)) {
    if (shot.order === "boost") duel.smashed = true;
    if (shot.crew === duel.feat || (duel.feat === "gold" && first === "efootb")) duel.signature = true;
  }
  return rang;
}

export function earnedStar(duel) {
  switch (duel.feat) {
    case "bell": return duel.rang;
    case "relay": return duel.crews.size >= 2;
    case "guard": return duel.keptBoth;
    case "frugal": return duel.spent === 0;
    case "rush": return duel.smashed;
    default: return duel.signature;
  }
}

export function forecast(duel, pred, weapon, powder) {
  const b = pred?.block;
  if (!b) return "Clear of the wall";
  if (b.id === duel.bell) return "Bell · steal this reply and earn a pennant";
  if (b.material === "banner") return "Cloth · hit the stones below";
  if (b.loose) return "Fallen stone in the way";
  const harm = damageOf(weapon, pred.hit.speed, powder);
  const left = b.hp - harm;
  const label = duel.targets.includes(b.id) ? "Support" : b.heavy ? "Beam" : "Wall";
  if (weapon.yank && hookYields({ ...b, hp: left })) return label + " · pulls free";
  if (left <= 0) return label + " · direct break";
  if (weapon.explode) return label + " · splash hits nearby stones";
  if (b.sealed && weapon.yank) return "Sealed · resists hooks";
  return label + " · " + Math.ceil(b.hp) + " → ~" + Math.ceil(left);
}
