// Recipe book: what 2–3 ingredients become in the cauldron.
// Pure functions only — the same code powers the live preview, the brew,
// and the headless logic test, so what the preview promises is what happens.

/**
 * Describe the potion a selection of cards would make.
 * Returns { name, damage, heal, shield, draw, weaken, burn, energyNext, blurb }.
 * `weaken` cuts the goblin's telegraphed attack; `burn` ticks at his turn start.
 */
export function describePotion(cards) {
  const power = cards.reduce((sum, c) => sum + c.power, 0);
  const suits = cards.map((c) => c.suit).sort();
  const key = suits.join('+');
  const distinct = new Set(suits).size;
  const base = { damage: 0, heal: 0, shield: 0, draw: 0, weaken: 0, burn: 0, energyNext: 0 };

  // Three of a kind: the grand versions, the hand you save cards for.
  if (cards.length === 3 && distinct === 1) {
    const suit = suits[0];
    if (suit === 'fire') return { ...base, name: 'Grand Ember Bomb', damage: power + 6, burn: 3, blurb: 'A fireball with a garnish. Burns next turn too.' };
    if (suit === 'water') return { ...base, name: 'Grand Healing Draught', heal: power + 6, draw: 1, blurb: 'Tastes like a good night’s sleep.' };
    if (suit === 'leaf') return { ...base, name: 'Grand Barkskin', shield: power + 7, heal: 3, blurb: 'Armour you can eat.' };
    return { ...base, name: 'Grand Starlight', damage: power + 3, draw: 3, blurb: 'The whole pantry twinkles. Draw 3.' };
  }

  // Three different families: a bit of everything, never wasted.
  if (cards.length === 3 && distinct === 3) {
    return { ...base, name: 'Pantry Surprise', damage: power, heal: 4, shield: 4, blurb: 'Nobody knows what’s in it. It works anyway.' };
  }

  // A pair plus a kicker of another family: pair recipe, kicked up.
  if (cards.length === 3) {
    const pairSuit = suits[0] === suits[1] ? suits[0] : suits[1];
    const pair = describePotion(cards.filter((c) => c.suit === pairSuit));
    return {
      ...pair,
      name: `${pair.name} +`,
      damage: pair.damage ? pair.damage + 3 : 0,
      heal: pair.heal ? pair.heal + 3 : 0,
      shield: pair.shield ? pair.shield + 3 : 0,
      blurb: `${pair.blurb} The extra ingredient kicks it up.`,
    };
  }

  // Plain pairs — the everyday decisions.
  switch (key) {
    case 'fire+fire': return { ...base, name: 'Ember Bomb', damage: power + 3, blurb: 'Straightforward. Explosive.' };
    case 'water+water': return { ...base, name: 'Healing Draught', heal: power + 2, blurb: 'Cool, sweet, mending.' };
    case 'leaf+leaf': return { ...base, name: 'Barkskin Shield', shield: power + 3, blurb: 'Blocks the goblin’s next hits.' };
    case 'star+star': return { ...base, name: 'Starlight Fizz', damage: power, draw: 2, blurb: 'Sparkles that refill your hand.' };
    case 'fire+water': return { ...base, name: 'Steam Scald', damage: power + 2, weaken: 4, blurb: 'Scalds him AND weakens his shown attack by 4.' };
    case 'fire+leaf': return { ...base, name: 'Pepperfire Stew', damage: power + 1, burn: 3, blurb: 'He burns for 3 more at his turn.' };
    case 'leaf+water': return { ...base, name: 'Garden Tonic', heal: power, shield: 4, blurb: 'Mend a little, guard a little.' };
    case 'star+water': return { ...base, name: 'Moonwater Sparkle', heal: power + 1, draw: 1, blurb: 'Heal, and fish a fresh card.' };
    case 'fire+star': return { ...base, name: 'Comet Cordial', damage: power + 4, blurb: 'The hardest-hitting pair in the pantry.' };
    case 'leaf+star': return { ...base, name: 'Lucky Clover Brew', shield: power + 1, energyNext: 1, blurb: 'Guard now, +1 energy next turn.' };
    default: return { ...base, name: 'Odd Soup', damage: power, blurb: 'It is, technically, soup.' };
  }
}

export function potionCost(cards) {
  return cards.reduce((sum, c) => sum + c.cost, 0);
}

/** One readable line of effects, e.g. "💥 11 damage · 🛡 4 shield · ✋ draw 1". */
export function potionEffectLine(potion) {
  const parts = [];
  if (potion.damage) parts.push(`💥 ${potion.damage} damage`);
  if (potion.heal) parts.push(`💚 heal ${potion.heal}`);
  if (potion.shield) parts.push(`🛡 ${potion.shield} shield`);
  if (potion.weaken) parts.push(`🌫 weaken ${potion.weaken}`);
  if (potion.burn) parts.push(`🔥 burn ${potion.burn}`);
  if (potion.draw) parts.push(`✋ draw ${potion.draw}`);
  if (potion.energyNext) parts.push(`⚡ +${potion.energyNext} energy`);
  return parts.join(' · ') || 'no effect';
}
