// Potion Pantry boot: screen flow (title → table → win/loss), wiring the
// duel rules to the renderer, and the ?screen= presets the screenshots use
// (real game states, dealt from a fixed seed so the cover is readable).

import { seededRng, SUITS } from './ingredient-deck.js';
import { newDuel, toggleCardSelection, brewSelectedPotion, endPlayerTurn, selectedCards } from './duel-state.js';
import { renderWholeTable, ingredientCardHtml, splashCauldron, floatNumber, shakeTable } from './render-table.js';
import { bindKeyboardControls } from './input-controls.js';
import { kitchenSounds } from './sound-effects.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const shotSeed = Number(params.get('seed') || 7);
const rng = params.has('screen') ? seededRng(shotSeed) : Math.random;

let state = newDuel(rng);
let screen = 'title';

function showScreen(name) {
  screen = name;
  $('title-screen').classList.toggle('hidden', name !== 'title');
  $('table-screen').classList.toggle('hidden', name !== 'table');
  $('ending-screen').classList.toggle('hidden', name !== 'ending');
}

function renderTitleFan() {
  const showcase = [
    { id: -1, name: 'Dragon Chilli', suit: 'fire', power: 4, cost: 2 },
    { id: -2, name: 'Moonwater', suit: 'water', power: 3, cost: 1 },
    { id: -3, name: 'Shield Cabbage', suit: 'leaf', power: 4, cost: 2 },
    { id: -4, name: 'Comet Carrot', suit: 'star', power: 4, cost: 2 },
  ];
  $('title-card-fan').innerHTML = showcase.map((c, i) => ingredientCardHtml(c, i, false)).join('');
}

function render() {
  renderWholeTable(state, pickCard);
}

function pickCard(cardId) {
  if (screen !== 'table' || state.winner) return;
  toggleCardSelection(state, cardId);
  kitchenSounds.pickCard();
  render();
}

function brew() {
  if (screen !== 'table' || state.winner) return;
  const colours = selectedCards(state).map((c) => SUITS[c.suit].colour);
  const goblinBefore = state.goblinLife;
  const playerBefore = state.playerLife;
  const potion = brewSelectedPotion(state, rng);
  if (!potion) { render(); return; }
  kitchenSounds.brewPotion();
  splashCauldron(colours.length ? colours : ['#7be382']);
  if (state.goblinLife < goblinBefore) floatNumber(`−${goblinBefore - state.goblinLife}`, true, 'hurt');
  if (state.playerLife > playerBefore) { floatNumber(`+${state.playerLife - playerBefore}`, false, 'heal'); kitchenSounds.healUp(); }
  render();
  if (state.winner) setTimeout(showEnding, 900);
}

function endTurn() {
  if (screen !== 'table' || state.winner) return;
  const playerBefore = state.playerLife;
  endPlayerTurn(state, rng);
  if (state.playerLife < playerBefore) {
    floatNumber(`−${playerBefore - state.playerLife}`, false, 'hurt');
    kitchenSounds.goblinHits();
    shakeTable();
  }
  render();
  if (state.winner) setTimeout(showEnding, 900);
}

function showEnding() {
  const won = state.winner === 'player';
  const ending = $('ending-screen');
  ending.classList.toggle('lost', !won);
  $('ending-kicker').textContent = won ? 'THE JAM TART IS YOURS' : 'THE GOBLIN KEEPS THE TART';
  $('ending-title').textContent = won ? '🏆 You win!' : '💀 You lose';
  $('ending-art').textContent = won ? '🥧' : '👺';
  $('ending-story').textContent = won
    ? 'Chef Grumbletum sits down hard in a pile of cabbage leaves. “Fine. FINE. Take the tart. But the recipe stays secret!”'
    : 'Grumbletum licks the last jam off his ladle and grins. “Come back when your pantry is braver, little cook.”';
  $('ending-stats').innerHTML = [
    ['Turns', state.turn],
    ['Potions brewed', state.potionsBrewed],
    ['Biggest hit', `${state.biggestPotion} damage`],
    ['Your life', `${state.playerLife} ❤`],
    ['His life', `${state.goblinLife} ❤`],
  ].map(([label, value]) => `<div class="stat-chip"><b>${value}</b>${label}</div>`).join('');
  showScreen('ending');
  if (won) kitchenSounds.winFanfare(); else kitchenSounds.loseTrombone();
}

function startDuel() {
  state = newDuel(rng);
  showScreen('table');
  render();
}

/** Screenshot presets: honest mid-game states, no staged artwork. */
function applyShotPreset(name) {
  document.body.classList.add('still');
  if (name === 'title') { showScreen('title'); return; }
  state = newDuel(seededRng(shotSeed));
  // A readable mid-duel: some damage done, a shield up, and a 3-card
  // selection whose preview names the potion it will become.
  state.turn = 4;
  state.goblinLife = 23;
  state.playerLife = 21;
  state.playerShield = 5;
  state.goblinShield = 4;
  state.potionsBrewed = 3;
  state.biggestPotion = 11;
  state.hand = [
    { id: 901, name: 'Dragon Chilli', suit: 'fire', power: 4, cost: 2 },
    { id: 902, name: 'Moonwater', suit: 'water', power: 3, cost: 1 },
    { id: 903, name: 'Shield Cabbage', suit: 'leaf', power: 4, cost: 2 },
    { id: 904, name: 'Comet Carrot', suit: 'star', power: 4, cost: 2 },
    { id: 905, name: 'Ember Pepper', suit: 'fire', power: 3, cost: 1 },
  ];
  // Fire + water selected: the preview shows Steam Scald weakening his slam.
  state.selectedIds = new Set([901, 902]);
  state.log = ['🧪 Ember Bomb: 9 damage to Grumbletum.', '🥄 Ladle Smack hits you for 6 — your shield ate 5.'];
  if (name === 'table') { showScreen('table'); render(); return; }
  if (name === 'win') {
    state.goblinLife = 0; state.playerLife = 14; state.winner = 'player';
    state.turn = 8; state.potionsBrewed = 9; state.biggestPotion = 16;
    showEnding(); return;
  }
  if (name === 'loss') {
    state.playerLife = 0; state.goblinLife = 9; state.winner = 'goblin';
    state.turn = 9; state.potionsBrewed = 8; state.biggestPotion = 12;
    showEnding();
  }
}

$('start-duel-button').addEventListener('click', startDuel);
$('play-again-button').addEventListener('click', startDuel);
$('brew-button').addEventListener('click', brew);
$('end-turn-button').addEventListener('click', endTurn);

bindKeyboardControls({
  pickCardAtIndex(index) {
    const card = state.hand[index];
    if (card) pickCard(card.id);
  },
  brew,
  endTurn,
  confirm() { if (screen !== 'table') startDuel(); },
  restart() { if (screen === 'table') startDuel(); },
});

renderTitleFan();
if (params.has('screen')) applyShotPreset(params.get('screen'));
else showScreen('title');
