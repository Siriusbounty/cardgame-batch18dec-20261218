// Duel state and turn flow. No DOM in here: main.js renders what this
// returns and plays the sounds, so the rules can be tested headlessly.

import { buildPantryDeck } from './ingredient-deck.js';
import { describePotion, potionCost } from './potion-recipes.js';
import { goblinIntentForTurn } from './goblin-chef-ai.js';

export const PLAYER_MAX_LIFE = 30;
export const GOBLIN_MAX_LIFE = 42;
export const HAND_SIZE = 5;
export const BASE_ENERGY = 4;

export function newDuel(rng = Math.random) {
  const state = {
    deck: buildPantryDeck(rng),
    discard: [],
    hand: [],
    goblinHandCount: 5,
    playerLife: PLAYER_MAX_LIFE,
    goblinLife: GOBLIN_MAX_LIFE,
    playerShield: 0,
    goblinShield: 0,
    energy: BASE_ENERGY,
    energyBonusNext: 0,
    turn: 1,
    weaken: 0,
    goblinBurn: 0,
    playerBurn: 0,
    potionsBrewed: 0,
    biggestPotion: 0,
    selectedIds: new Set(),
    log: ['Chef Grumbletum slams the jam tart on the table. “Win it, then!”'],
    winner: null,
  };
  drawCards(state, HAND_SIZE, rng);
  return state;
}

export function drawCards(state, count, rng = Math.random) {
  for (let i = 0; i < count; i++) {
    if (state.deck.length === 0) {
      state.deck = state.discard.splice(0);
      for (let k = state.deck.length - 1; k > 0; k--) {
        const j = Math.floor(rng() * (k + 1));
        [state.deck[k], state.deck[j]] = [state.deck[j], state.deck[k]];
      }
      if (state.deck.length === 0) return;
    }
    state.hand.push(state.deck.pop());
  }
}

export function selectedCards(state) {
  return state.hand.filter((c) => state.selectedIds.has(c.id));
}

export function toggleCardSelection(state, cardId) {
  if (state.selectedIds.has(cardId)) state.selectedIds.delete(cardId);
  else if (state.selectedIds.size < 3) state.selectedIds.add(cardId);
  else state.log = ['A potion takes at most 3 ingredients.'];
}

export function currentIntent(state) {
  return goblinIntentForTurn(state.turn, state.goblinLife, GOBLIN_MAX_LIFE);
}

/** Damage through shield; returns how much life was actually lost. */
function dealDamage(state, who, amount) {
  const shieldKey = who === 'goblin' ? 'goblinShield' : 'playerShield';
  const lifeKey = who === 'goblin' ? 'goblinLife' : 'playerLife';
  const blocked = Math.min(state[shieldKey], amount);
  state[shieldKey] -= blocked;
  const through = amount - blocked;
  state[lifeKey] = Math.max(0, state[lifeKey] - through);
  return through;
}

function checkWinner(state) {
  if (state.goblinLife <= 0) state.winner = 'player';
  else if (state.playerLife <= 0) state.winner = 'goblin';
  return state.winner;
}

/** Brew the current selection. Returns the potion, or null with a log reason. */
export function brewSelectedPotion(state, rng = Math.random) {
  const cards = selectedCards(state);
  if (cards.length < 2) { state.log = ['Pick 2 or 3 ingredients first.']; return null; }
  const cost = potionCost(cards);
  if (cost > state.energy) {
    state.log = [`That brew costs ${cost}⚡ — you have ${state.energy}⚡. Pick cheaper ingredients.`];
    return null;
  }
  const potion = describePotion(cards);
  state.energy -= cost;
  state.hand = state.hand.filter((c) => !state.selectedIds.has(c.id));
  state.discard.push(...cards);
  state.selectedIds.clear();
  state.potionsBrewed += 1;
  state.biggestPotion = Math.max(state.biggestPotion, potion.damage);

  const notes = [];
  if (potion.damage) notes.push(`${dealDamage(state, 'goblin', potion.damage)} damage to Grumbletum`);
  if (potion.heal) {
    const healed = Math.min(PLAYER_MAX_LIFE - state.playerLife, potion.heal);
    state.playerLife += healed;
    notes.push(`healed ${healed}`);
  }
  if (potion.shield) { state.playerShield += potion.shield; notes.push(`+${potion.shield} shield`); }
  if (potion.weaken) { state.weaken += potion.weaken; notes.push(`his next attack −${potion.weaken}`); }
  if (potion.burn) { state.goblinBurn += potion.burn; notes.push(`he will burn ${potion.burn}`); }
  if (potion.energyNext) state.energyBonusNext += potion.energyNext;
  if (potion.draw) { drawCards(state, potion.draw, rng); notes.push(`drew ${potion.draw}`); }
  state.log = [`🧪 ${potion.name}: ${notes.join(', ')}.`];
  checkWinner(state);
  return potion;
}

/** End the player turn: goblin acts on his telegraphed intent, then a new turn. */
export function endPlayerTurn(state, rng = Math.random) {
  const intent = currentIntent(state);
  const notes = [];
  if (state.goblinBurn > 0) {
    notes.push(`🔥 Grumbletum burns for ${dealDamage(state, 'goblin', state.goblinBurn)}`);
    state.goblinBurn = 0;
    if (checkWinner(state)) { state.log = notes; return intent; }
  }
  if (intent.kind === 'attack') {
    const hit = Math.max(0, intent.amount - state.weaken);
    notes.push(`${intent.icon} ${intent.label} hits you for ${dealDamage(state, 'player', hit)}`);
    if (intent.burn) { state.playerBurn += intent.burn; notes.push(`you will burn ${intent.burn}`); }
  } else if (intent.kind === 'heal') {
    const healed = Math.min(GOBLIN_MAX_LIFE - state.goblinLife, intent.amount);
    state.goblinLife += healed;
    notes.push(`${intent.icon} Snack Break: he heals ${healed}`);
  } else {
    state.goblinShield += intent.amount;
    notes.push(`${intent.icon} Pot-Lid Guard: he gains ${intent.amount} shield`);
  }
  state.weaken = 0;
  state.goblinHandCount = 3 + ((state.turn * 7) % 4); // 3–6 backs on the table
  if (checkWinner(state)) { state.log = notes; return intent; }

  state.turn += 1;
  if (state.playerBurn > 0) {
    notes.push(`🔥 You burn for ${dealDamage(state, 'player', state.playerBurn)}`);
    state.playerBurn = 0;
    if (checkWinner(state)) { state.log = notes; return intent; }
  }
  state.energy = BASE_ENERGY + state.energyBonusNext;
  state.energyBonusNext = 0;
  state.selectedIds.clear();
  drawCards(state, Math.max(0, HAND_SIZE - state.hand.length), rng);
  state.log = notes;
  return intent;
}
