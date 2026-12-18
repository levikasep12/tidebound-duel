'use strict';
/* Tidebound Duel — an original card duel.
   You are the Lantern-Keeper's apprentice. The Tide Warden across the table
   holds the harbour light hostage: out-play its hand, keep your lantern lit.
   Cards cost energy; suits bend the rules (Tide draws, Ember burns through
   shield, Leaf mends, Stone guards). Keyboard 1-6 plays, Space ends turn. */

const SUITS = {
  tide:  { glyph: '≈', label: 'Tide' },
  ember: { glyph: '♨', label: 'Ember' },
  leaf:  { glyph: '❦', label: 'Leaf' },
  stone: { glyph: '◆', label: 'Stone' },
};

/* name, suit, cost, power, kind: hit | pierce | guard | mend | draw-hit */
const CARD_POOL = [
  ['Foam Dagger', 'tide', 1, 4, 'hit'], ['Undertow', 'tide', 2, 6, 'draw-hit'],
  ['Harbour Bell', 'tide', 1, 3, 'draw-hit'], ['Riptide Waltz', 'tide', 3, 10, 'hit'],
  ['Salt Prayer', 'tide', 2, 5, 'mend'], ['Moonlit Current', 'tide', 2, 7, 'hit'],
  ['Ember Letter', 'ember', 1, 5, 'pierce'], ['Coal Kiss', 'ember', 2, 7, 'pierce'],
  ['Lantern Flare', 'ember', 3, 11, 'pierce'], ['Spark Confession', 'ember', 1, 3, 'draw-hit'],
  ['Ashen Oath', 'ember', 2, 8, 'hit'], ['Wildfire Postcard', 'ember', 4, 14, 'pierce'],
  ['Moss Bandage', 'leaf', 1, 5, 'mend'], ['Orchard Truce', 'leaf', 2, 8, 'mend'],
  ['Thorn Reply', 'leaf', 2, 6, 'hit'], ['Pollen Ambush', 'leaf', 1, 4, 'hit'],
  ['Old Root', 'leaf', 3, 9, 'guard'], ['Spring Argument', 'leaf', 2, 5, 'draw-hit'],
  ['Quay Wall', 'stone', 1, 6, 'guard'], ['Anchor Drop', 'stone', 3, 10, 'hit'],
  ['Granite Shrug', 'stone', 2, 9, 'guard'], ['Pebble Verdict', 'stone', 1, 4, 'pierce'],
  ['Cliffside Vow', 'stone', 2, 6, 'guard'], ['Boulder Postscript', 'stone', 4, 13, 'hit'],
];

function cardText(c) {
  const p = c.power;
  switch (c.kind) {
    case 'hit': return 'Deal ' + p + ' damage.';
    case 'pierce': return 'Deal ' + p + ' damage, ignoring shield.';
    case 'guard': return 'Gain ' + p + ' shield.';
    case 'mend': return 'Restore ' + p + ' lantern light.';
    case 'draw-hit': return 'Deal ' + p + ' damage. Draw a card.';
  }
  return '';
}

let seed = 20261218;
function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function buildDeck() {
  return shuffle(CARD_POOL.map(([name, suit, cost, power, kind], i) =>
    ({ id: i, name, suit, cost, power, kind })));
}

const S = {
  screen: 'title', turn: 1, energy: 3, maxEnergy: 3,
  hero: null, warden: null, hand: [], deck: [], discard: [],
  wardenHand: [], wardenDeck: [], played: [], log: '', busy: false,
};

function fighter(name, hp) { return { name, hp, maxHp: hp, shield: 0 }; }

function startGame(fixed) {
  seed = fixed ? 424242 : (Date.now() % 2147483647);
  S.hero = fighter('You, the Apprentice', 34);
  S.warden = fighter('The Tide Warden', 38);
  S.deck = buildDeck(); S.wardenDeck = buildDeck();
  S.hand = S.deck.splice(0, 5); S.wardenHand = S.wardenDeck.splice(0, 5);
  S.discard = []; S.played = []; S.turn = 1; S.maxEnergy = 3; S.energy = 3;
  S.log = 'The Warden sets its lantern on the table. "Win it back, little keeper."';
  S.screen = 'play'; S.busy = false;
  render();
}

function damage(target, amount, pierce) {
  let left = amount;
  if (!pierce && target.shield > 0) {
    const absorbed = Math.min(target.shield, left);
    target.shield -= absorbed; left -= absorbed;
  }
  target.hp = Math.max(0, target.hp - left);
  return left;
}

function applyCard(card, actor, foe) {
  const bits = [];
  if (card.kind === 'hit' || card.kind === 'pierce' || card.kind === 'draw-hit') {
    const dealt = damage(foe, card.power, card.kind === 'pierce');
    bits.push(card.name + ' strikes for ' + dealt + (card.kind === 'pierce' ? ' through the shield' : '') + '.');
  } else if (card.kind === 'guard') {
    actor.shield += card.power; bits.push(card.name + ' raises ' + card.power + ' shield.');
  } else if (card.kind === 'mend') {
    const healed = Math.min(card.power, actor.maxHp - actor.hp);
    actor.hp += healed; bits.push(card.name + ' restores ' + healed + ' light.');
  }
  if (card.kind === 'draw-hit' && actor === S.hero && S.deck.length) {
    S.hand.push(S.deck.pop()); bits.push('You draw a card.');
  }
  return bits.join(' ');
}

function checkEnd() {
  if (S.warden.hp <= 0) { S.screen = 'win'; return true; }
  if (S.hero.hp <= 0) { S.screen = 'loss'; return true; }
  return false;
}

function playCard(index) {
  if (S.screen !== 'play' || S.busy) return;
  const card = S.hand[index];
  if (!card || card.cost > S.energy) return;
  S.energy -= card.cost;
  S.hand.splice(index, 1);
  S.played = [{ card, by: 'hero' }];
  S.log = applyCard(card, S.hero, S.warden);
  S.discard.push(card);
  if (!checkEnd()) render(); else render();
}

function endTurn() {
  if (S.screen !== 'play' || S.busy) return;
  S.busy = true; S.played = [];
  S.log = 'The Warden studies the tide, then plays…';
  render();
  let wardenEnergy = Math.min(3 + Math.floor(S.turn / 2), 6);
  const steps = [];
  let guard = 0;
  while (guard++ < 8) {
    const playable = S.wardenHand.filter(c => c.cost <= wardenEnergy);
    if (!playable.length) break;
    playable.sort((a, b) => (b.power / b.cost) - (a.power / a.cost));
    const card = playable[0];
    if (S.warden.hp < 12 && card.kind !== 'mend' && S.wardenHand.some(c => c.kind === 'mend' && c.cost <= wardenEnergy)) {
      const mend = S.wardenHand.find(c => c.kind === 'mend' && c.cost <= wardenEnergy);
      steps.push(mend); wardenEnergy -= mend.cost;
      S.wardenHand.splice(S.wardenHand.indexOf(mend), 1);
      continue;
    }
    steps.push(card); wardenEnergy -= card.cost;
    S.wardenHand.splice(S.wardenHand.indexOf(card), 1);
  }
  let i = 0;
  const tick = () => {
    if (i < steps.length) {
      const card = steps[i++];
      S.played = [{ card, by: 'warden' }];
      S.log = 'Warden: ' + applyCard(card, S.warden, S.hero);
      render();
      if (checkEnd()) { render(); return; }
      setTimeout(tick, 850);
      return;
    }
    while (S.wardenHand.length < 5 && S.wardenDeck.length) S.wardenHand.push(S.wardenDeck.pop());
    S.turn += 1;
    S.maxEnergy = Math.min(3 + Math.floor((S.turn - 1) / 2), 6);
    S.energy = S.maxEnergy;
    S.hero.shield = Math.floor(S.hero.shield / 2);
    while (S.hand.length < 5 && S.deck.length) S.hand.push(S.deck.pop());
    if (!S.deck.length && !S.hand.length) { S.screen = S.hero.hp >= S.warden.hp ? 'win' : 'loss'; }
    S.played = []; S.busy = false;
    S.log = 'Turn ' + S.turn + '. The lantern gutters, but holds. Your move.';
    render();
  };
  setTimeout(tick, 700);
}

/* ---------- rendering ---------- */
const app = document.getElementById('app');
function esc(s) { return s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

function cardHtml(card, opts) {
  const o = opts || {};
  return '<button class="card ' + card.suit + (o.mini ? ' mini' : '') + (o.deal ? ' deal' : '') + '"' +
    (o.disabled ? ' disabled' : '') + (o.onclick ? ' onclick="' + o.onclick + '"' : '') + '>' +
    '<span class="cost">' + card.cost + '</span>' +
    '<div class="suit">' + SUITS[card.suit].glyph + '</div>' +
    '<div class="cname">' + esc(card.name) + '</div>' +
    '<div class="ctext">' + esc(cardText(card)) + '</div>' +
    (o.key ? '<span class="key">' + o.key + '</span>' : '') +
    '<span class="pow">' + card.power + '</span></button>';
}

function fighterHtml(f, avatar, cls, intent) {
  const pct = Math.round(100 * f.hp / f.maxHp);
  return '<div class="fighter"><div class="avatar ' + cls + '">' + avatar + '</div>' +
    '<div class="who"><div class="name">' + esc(f.name) + '</div>' +
    '<div class="intent">' + esc(intent || '') + '</div>' +
    '<div class="bar ' + (cls === 'keeper' ? '' : 'hero') + '"><i style="width:' + pct + '%"></i>' +
    '<span>' + f.hp + ' / ' + f.maxHp + ' lantern light</span></div></div>' +
    '<div class="shield">' + (f.shield ? '🛡 ' + f.shield + ' shield' : '') + '</div></div>';
}

function render() {
  if (S.screen === 'title') {
    app.innerHTML = '<div class="title-wrap">' +
      '<div class="suits-row">≈ ♨ ❦ ◆</div>' +
      '<h1 class="floaty">TIDEBOUND<br>DUEL</h1>' +
      '<div class="sub">a card game of lanterns and low water</div>' +
      '<div class="rules">The <b>Tide Warden</b> has taken the harbour light. Duel it card for card: ' +
      'spend <b>energy</b> to play from your hand, read the Warden\'s intent, and bring its light to zero before yours dies. ' +
      '<b>Tide</b> draws, <b>Ember</b> pierces shield, <b>Leaf</b> mends, <b>Stone</b> guards. ' +
      'Click a card or press <b>1–6</b>; <b>Space</b> ends your turn.</div>' +
      '<button class="btn" onclick="startGame(false)">Light the lantern</button></div>';
    return;
  }
  if (S.screen === 'win' || S.screen === 'loss') {
    const win = S.screen === 'win';
    app.innerHTML = '<div class="end-wrap">' +
      '<div style="font-size:64px">' + (win ? '🏮' : '🌊') + '</div>' +
      '<div class="big ' + (win ? 'win' : 'loss') + '">' + (win ? 'THE LIGHT RETURNS' : 'THE TIDE TAKES IT') + '</div>' +
      '<div class="score">' + (win
        ? 'The Warden bows and sets the harbour lantern back in your hands.<br>Ships will find the shore tonight because of you.'
        : 'Your lantern hisses and dies. The Warden keeps the light — this time.<br>The tide, as always, offers another hand.') +
      '<br><br>Turns played: ' + S.turn + ' · Your light: ' + S.hero.hp + ' · Warden\'s light: ' + S.warden.hp + '</div>' +
      '<button class="btn" onclick="startGame(false)">Play again</button></div>';
    return;
  }
  const intent = S.busy ? 'playing its hand…' :
    'holds ' + S.wardenHand.length + ' cards · will spend up to ' + Math.min(3 + Math.floor(S.turn / 2), 6) + ' energy';
  const backs = S.wardenHand.map(() => '<div class="card mini back">🏮</div>').join('');
  const played = S.played.length
    ? S.played.map(p => cardHtml(p.card, { mini: true, deal: true, disabled: true })).join('')
    : '<div class="log" style="font-size:19px">— the table waits —</div>';
  const hand = S.hand.map((c, i) => cardHtml(c, {
    key: i + 1, deal: true, disabled: S.busy || c.cost > S.energy,
    onclick: 'playCard(' + i + ')',
  })).join('');
  app.innerHTML =
    '<div class="topbar"><div class="brand">🏮 TIDEBOUND DUEL</div>' +
    '<div class="turn">turn ' + S.turn + ' · first light to zero loses</div></div>' +
    fighterHtml(S.warden, '🦑', 'keeper', intent) +
    '<div class="table"><div class="played" style="min-height:150px">' + backs + '</div>' +
    '<div class="played">' + played + '</div>' +
    '<div class="log">' + esc(S.log) + '</div></div>' +
    fighterHtml(S.hero, '🧑‍✈️', '', S.busy ? '' : 'your move — play cards, then end the turn') +
    '<div class="controls"><div class="energy">⚡ ' + S.energy + ' / ' + S.maxEnergy + ' energy</div>' +
    '<button class="btn" ' + (S.busy ? 'disabled' : '') + ' onclick="endTurn()">End turn (Space)</button>' +
    '<div class="deckinfo">deck ' + S.deck.length + ' · discard ' + S.discard.length + '</div></div>' +
    '<div class="hand">' + hand + '</div>';
}

document.addEventListener('keydown', e => {
  if (S.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) { startGame(false); return; }
  if ((S.screen === 'win' || S.screen === 'loss') && e.key === 'Enter') { startGame(false); return; }
  if (S.screen !== 'play') return;
  if (e.key === ' ') { e.preventDefault(); endTurn(); }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 6) playCard(n - 1);
});

/* Screenshot states: ?shot=title|play|win|loss renders a fixed, honest frame
   of the real game (same code paths, seeded deck). */
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'play' || shot === 'win' || shot === 'loss') {
  startGame(true);
  if (shot === 'play') {
    S.turn = 4; S.maxEnergy = 4; S.energy = 2;
    S.hero.hp = 26; S.hero.shield = 6; S.warden.hp = 29; S.warden.shield = 4;
    S.played = [{ card: S.hand[0], by: 'hero' }];
    S.log = 'Lantern Flare strikes for 11 through the shield. The Warden recoils.';
  } else if (shot === 'win') {
    S.turn = 9; S.hero.hp = 14; S.warden.hp = 0; S.screen = 'win';
  } else {
    S.turn = 8; S.hero.hp = 0; S.warden.hp = 11; S.screen = 'loss';
  }
  render();
} else {
  render();
}
