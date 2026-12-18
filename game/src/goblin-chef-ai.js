// Chef Grumbletum's brain. His whole charm: he ALWAYS telegraphs his next
// move, in a readable rhythm, so every player turn is a counter-puzzle —
// shield the slam, steam-weaken it, or race him before the big one lands.

export const GOBLIN_MOVES = {
  ladleSmack: { label: 'Ladle Smack', icon: '🥄', kind: 'attack', amount: 6, say: 'Taste THIS!' },
  soupSlam:   { label: 'Soup Slam', icon: '🍲', kind: 'attack', amount: 10, say: 'The big pot comes down!' },
  snackBreak: { label: 'Snack Break', icon: '🧀', kind: 'heal', amount: 7, say: 'Just a little cheese…' },
  potLid:     { label: 'Pot-Lid Guard', icon: '🛡', kind: 'shield', amount: 8, say: 'No soup for you!' },
  pepperThrow:{ label: 'Pepper Throw', icon: '🌶', kind: 'attack', amount: 4, burn: 2, say: 'Achoo incoming!' },
};

// The rhythm he cooks to. It speeds up (skips the snack) once he is hurt,
// which the intent banner announces — readable, never a surprise.
const CALM_RHYTHM = ['ladleSmack', 'pepperThrow', 'potLid', 'soupSlam', 'snackBreak'];
const ANGRY_RHYTHM = ['ladleSmack', 'soupSlam', 'pepperThrow', 'potLid', 'soupSlam'];

export function goblinIntentForTurn(turn, goblinLife, goblinMaxLife) {
  const angry = goblinLife <= goblinMaxLife / 2;
  const rhythm = angry ? ANGRY_RHYTHM : CALM_RHYTHM;
  const move = GOBLIN_MOVES[rhythm[(turn - 1) % rhythm.length]];
  return { ...move, angry };
}

export function intentBannerText(intent, weaken) {
  const shown = intent.kind === 'attack'
    ? Math.max(0, intent.amount - weaken)
    : intent.amount;
  const verb = intent.kind === 'attack' ? `hit you for ${shown}`
    : intent.kind === 'heal' ? `heal himself ${shown}`
    : `gain ${shown} shield`;
  const weakened = intent.kind === 'attack' && weaken > 0 ? ` (weakened from ${intent.amount})` : '';
  const burn = intent.burn ? ` and burn you ${intent.burn}` : '';
  return `${intent.icon} Next: <b>${intent.label}</b> — he will ${verb}${burn}${weakened}. <i>“${intent.say}”</i>`;
}
