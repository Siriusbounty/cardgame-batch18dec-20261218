// Painting the table: fighter plates, hands, cauldron preview, intent banner.
// Everything is rebuilt from state on each render; CSS transitions on the
// card elements give the slide/flip/snap feel between renders.

import { SUITS } from './ingredient-deck.js';
import { describePotion, potionCost, potionEffectLine } from './potion-recipes.js';
import { intentBannerText } from './goblin-chef-ai.js';
import { PLAYER_MAX_LIFE, GOBLIN_MAX_LIFE, selectedCards, currentIntent } from './duel-state.js';

const $ = (id) => document.getElementById(id);

function lifeBar(life, max, shield) {
  const pct = Math.max(0, Math.round((life / max) * 100));
  const shieldTag = shield > 0 ? `<span class="shield-tag">🛡 ${shield}</span>` : '';
  return `<div class="life-bar"><div class="life-fill" style="width:${pct}%"></div>
    <span class="life-text">❤ ${life} / ${max}</span>${shieldTag}</div>`;
}

export function renderFighterPlates(state) {
  $('goblin-plate').innerHTML =
    `<div class="fighter-name">👺 Chef Grumbletum</div>${lifeBar(state.goblinLife, GOBLIN_MAX_LIFE, state.goblinShield)}`;
  const energyPips = '⚡'.repeat(state.energy) + '<span class="spent-energy">' + '⚡'.repeat(Math.max(0, 4 - state.energy)) + '</span>';
  $('player-plate').innerHTML =
    `<div class="fighter-name">🧑‍🍳 You, pantry duellist</div>${lifeBar(state.playerLife, PLAYER_MAX_LIFE, state.playerShield)}
     <div class="energy-line">${energyPips} <b>${state.energy} energy</b></div>`;
}

export function ingredientCardHtml(card, index, selected) {
  const suit = SUITS[card.suit];
  return `<button type="button" class="ingredient-card suit-${card.suit}${selected ? ' selected' : ''}"
      data-card-id="${card.id}" style="--deal-delay:${index * 70}ms"
      aria-pressed="${selected}" aria-label="${card.name}, ${suit.label}, power ${card.power}, cost ${card.cost} energy">
    <span class="card-cost" title="Energy cost">${card.cost}⚡</span>
    <span class="card-shape" aria-hidden="true">${suit.shape}</span>
    <span class="card-name">${card.name}</span>
    <span class="card-suit">${suit.shape} ${suit.label}</span>
    <span class="card-power">Power <b>${card.power}</b></span>
    <span class="card-key">${index + 1}</span>
  </button>`;
}

export function renderHands(state, onCardPicked) {
  const hand = $('player-hand');
  hand.innerHTML = state.hand
    .map((card, i) => ingredientCardHtml(card, i, state.selectedIds.has(card.id)))
    .join('');
  hand.querySelectorAll('.ingredient-card').forEach((el) => {
    el.addEventListener('click', () => onCardPicked(Number(el.dataset.cardId)));
  });
  $('goblin-hand').innerHTML =
    `<div class="goblin-hand-label">His hand · ${state.goblinHandCount} cards</div>` +
    '<div class="card-backs">' +
    Array.from({ length: state.goblinHandCount }, (_, i) =>
      `<div class="card-back" style="--tilt:${(i - 2) * 5}deg">🍲</div>`).join('') +
    '</div>';
}

export function renderCauldronPreview(state) {
  const cards = selectedCards(state);
  const preview = $('potion-preview');
  const brewButton = $('brew-button');
  if (cards.length === 0) {
    preview.innerHTML = `<div class="preview-title">🫕 The cauldron waits</div>
      <div class="preview-body">Pick <b>2–3 ingredients</b> below. Same shape = bigger
      effect; mixed shapes = tricks. Watch his intent, top right.</div>`;
    brewButton.disabled = true;
    brewButton.textContent = '🧪 Brew potion';
    return;
  }
  const potion = describePotion(cards);
  const cost = potionCost(cards);
  const affordable = cost <= state.energy;
  const chosen = cards.map((c) => `${SUITS[c.suit].shape} ${c.name}`).join(' + ');
  preview.innerHTML = `<div class="preview-title">🧪 ${cards.length < 2 ? 'One more ingredient…' : potion.name}</div>
    <div class="preview-body">${chosen}<br>
    ${cards.length < 2 ? 'A potion needs at least 2 ingredients.'
      : `<b class="${affordable ? 'good' : 'bad'}">${potionEffectLine(potion)}</b> · costs ${cost}⚡${affordable ? '' : ` — only ${state.energy}⚡ left!`}<br><i>${potion.blurb}</i>`}
    </div>`;
  brewButton.disabled = cards.length < 2 || !affordable;
  brewButton.textContent = cards.length >= 2 ? `🧪 Brew ${potion.name} (${cost}⚡)` : '🧪 Brew potion';
}

export function renderIntentAndLog(state) {
  $('intent-banner').innerHTML = intentBannerText(currentIntent(state), state.weaken);
  $('turn-ribbon').innerHTML = `Turn <b>${state.turn}</b> · deck ${state.deck.length} · discard ${state.discard.length}`;
  $('duel-log').innerHTML = state.log.map((line) => `<div>${line}</div>`).join('');
}

export function renderWholeTable(state, onCardPicked) {
  renderFighterPlates(state);
  renderHands(state, onCardPicked);
  renderCauldronPreview(state);
  renderIntentAndLog(state);
}

/** A burst of coloured bubbles over the cauldron when a potion lands. */
export function splashCauldron(colours) {
  const layer = $('splash-layer');
  layer.innerHTML = '';
  for (let i = 0; i < 22; i++) {
    const bubble = document.createElement('span');
    bubble.className = 'splash-bubble';
    bubble.style.background = colours[i % colours.length];
    bubble.style.setProperty('--dx', `${(Math.random() - 0.5) * 260}px`);
    bubble.style.setProperty('--dy', `${-40 - Math.random() * 130}px`);
    bubble.style.animationDelay = `${Math.random() * 120}ms`;
    layer.appendChild(bubble);
  }
  setTimeout(() => { layer.innerHTML = ''; }, 1100);
}

export function floatNumber(text, nearGoblin, className) {
  const el = document.createElement('div');
  el.className = `floating-number ${className}`;
  el.textContent = text;
  el.style.left = nearGoblin ? '62%' : '30%';
  el.style.top = nearGoblin ? '16%' : '62%';
  $('floating-numbers').appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

export function shakeTable() {
  const stage = $('pantry-stage');
  stage.classList.remove('table-shake');
  void stage.offsetWidth; // restart the animation
  stage.classList.add('table-shake');
}
