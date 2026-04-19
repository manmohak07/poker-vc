// ─── Deck & Card Utilities ────────────────────────────────────────────────────

export const SUITS = ['♠', '♥', '♦', '♣'];
export const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
export const RANK_VALUES = { '2':2,'3':3,'4':4,'5':5,'6':6,'7':7,'8':8,'9':9,'10':10,'J':11,'Q':12,'K':13,'A':14 };

export function createDeck() {
  const deck = [];
  for (const suit of SUITS) for (const rank of RANKS) deck.push({ suit, rank, value: RANK_VALUES[rank] });
  return shuffle(deck);
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── Hand Evaluation ─────────────────────────────────────────────────────────

export const HAND_RANKS = {
  ROYAL_FLUSH: 9,
  STRAIGHT_FLUSH: 8,
  FOUR_OF_A_KIND: 7,
  FULL_HOUSE: 6,
  FLUSH: 5,
  STRAIGHT: 4,
  THREE_OF_A_KIND: 3,
  TWO_PAIR: 2,
  ONE_PAIR: 1,
  HIGH_CARD: 0,
};

export const HAND_NAMES = {
  9: 'Royal Flush', 8: 'Straight Flush', 7: 'Four of a Kind',
  6: 'Full House', 5: 'Flush', 4: 'Straight',
  3: 'Three of a Kind', 2: 'Two Pair', 1: 'One Pair', 0: 'High Card',
};

function getCombinations(arr, k) {
  if (k === 0) return [[]];
  if (arr.length === 0) return [];
  const [first, ...rest] = arr;
  const withFirst = getCombinations(rest, k - 1).map(c => [first, ...c]);
  const withoutFirst = getCombinations(rest, k);
  return [...withFirst, ...withoutFirst];
}

function evaluateFiveCards(cards) {
  const values = cards.map(c => c.value).sort((a, b) => b - a);
  const suits = cards.map(c => c.suit);
  const isFlush = suits.every(s => s === suits[0]);
  const isStraight = values.every((v, i) => i === 0 || v === values[i - 1] - 1);
  // Ace-low straight: A,2,3,4,5
  const isAceLowStraight = JSON.stringify(values) === JSON.stringify([14, 5, 4, 3, 2]);

  const counts = {};
  for (const v of values) counts[v] = (counts[v] || 0) + 1;
  const groups = Object.entries(counts).sort((a, b) => b[1] - a[1] || b[0] - a[0]);
  const groupCounts = groups.map(g => parseInt(g[1]));

  let rank, tiebreakers;

  if (isFlush && (isStraight || isAceLowStraight)) {
    const topVal = isAceLowStraight ? 5 : values[0];
    rank = topVal === 14 ? HAND_RANKS.ROYAL_FLUSH : HAND_RANKS.STRAIGHT_FLUSH;
    tiebreakers = [topVal];
  } else if (groupCounts[0] === 4) {
    rank = HAND_RANKS.FOUR_OF_A_KIND;
    tiebreakers = groups.map(g => parseInt(g[0]));
  } else if (groupCounts[0] === 3 && groupCounts[1] === 2) {
    rank = HAND_RANKS.FULL_HOUSE;
    tiebreakers = groups.map(g => parseInt(g[0]));
  } else if (isFlush) {
    rank = HAND_RANKS.FLUSH;
    tiebreakers = values;
  } else if (isStraight || isAceLowStraight) {
    rank = HAND_RANKS.STRAIGHT;
    tiebreakers = [isAceLowStraight ? 5 : values[0]];
  } else if (groupCounts[0] === 3) {
    rank = HAND_RANKS.THREE_OF_A_KIND;
    tiebreakers = groups.map(g => parseInt(g[0]));
  } else if (groupCounts[0] === 2 && groupCounts[1] === 2) {
    rank = HAND_RANKS.TWO_PAIR;
    tiebreakers = groups.map(g => parseInt(g[0]));
  } else if (groupCounts[0] === 2) {
    rank = HAND_RANKS.ONE_PAIR;
    tiebreakers = groups.map(g => parseInt(g[0]));
  } else {
    rank = HAND_RANKS.HIGH_CARD;
    tiebreakers = values;
  }

  return { rank, tiebreakers, name: HAND_NAMES[rank] };
}

export function bestHand(holeCards, communityCards) {
  const all = [...holeCards, ...communityCards];
  if (all.length < 5) return { rank: -1, tiebreakers: [], name: '—' };
  const combos = getCombinations(all, 5);
  let best = null;
  for (const combo of combos) {
    const result = evaluateFiveCards(combo);
    if (!best || compareHands(result, best) > 0) best = result;
  }
  return best;
}

function compareHands(a, b) {
  if (a.rank !== b.rank) return a.rank - b.rank;
  for (let i = 0; i < Math.min(a.tiebreakers.length, b.tiebreakers.length); i++) {
    if (a.tiebreakers[i] !== b.tiebreakers[i]) return a.tiebreakers[i] - b.tiebreakers[i];
  }
  return 0;
}

export function determineWinners(players, communityCards) {
  const evaluated = players
    .filter(p => !p.folded)
    .map(p => ({ ...p, hand: bestHand(p.cards, communityCards) }));

  let best = evaluated[0];
  for (const p of evaluated) {
    if (compareHands(p.hand, best.hand) > 0) best = p;
  }

  const winners = evaluated.filter(p => compareHands(p.hand, best.hand) === 0);
  return winners;
}

// ─── Bot AI ──────────────────────────────────────────────────────────────────

export function getHandStrength(holeCards, communityCards) {
  // Simple Monte Carlo approximation: simulate 100 random runouts
  if (communityCards.length === 0) {
    // Pre-flop: use Chen formula approximation
    const [c1, c2] = holeCards;
    if (c1.value === c2.value) return 0.6 + (c1.value / 14) * 0.3; // pair
    const suited = c1.suit === c2.suit ? 0.05 : 0;
    const gap = Math.abs(c1.value - c2.value);
    const high = Math.max(c1.value, c2.value);
    const base = (high / 14) * 0.4 + Math.max(0, (4 - gap) / 4) * 0.15;
    return Math.min(0.85, base + suited);
  }

  const hand = bestHand(holeCards, communityCards);
  const strengthMap = {
    9: 1.0, 8: 0.97, 7: 0.94, 6: 0.88,
    5: 0.80, 4: 0.72, 3: 0.60, 2: 0.45,
    1: 0.30, 0: 0.15,
  };
  return strengthMap[hand.rank] ?? 0.1;
}

export function botDecision(player, gameState) {
  const { communityCards, pot, currentBet, bigBlind } = gameState;
  const toCall = currentBet - player.currentBet;
  const strength = getHandStrength(player.cards, communityCards);

  // Personality affects thresholds
  const { aggression = 0.5, bluffFreq = 0.1 } = player.personality;
  const bluff = Math.random() < bluffFreq;
  const effectiveStrength = bluff ? strength + 0.3 : strength;

  const potOdds = toCall > 0 ? toCall / (pot + toCall) : 0;

  if (effectiveStrength > 0.8 + aggression * 0.1) {
    // Strong hand — raise
    const raiseAmt = Math.min(
      player.chips,
      Math.max(bigBlind * 2, Math.floor(pot * (0.5 + aggression * 0.5)))
    );
    return { action: 'raise', amount: raiseAmt };
  } else if (effectiveStrength > potOdds + 0.1) {
    if (toCall === 0) return { action: 'check' };
    return { action: 'call', amount: toCall };
  } else if (toCall === 0) {
    return { action: 'check' };
  } else {
    return { action: 'fold' };
  }
}

// ─── Game State Helpers ───────────────────────────────────────────────────────

export function initPlayers(names) {
  const personalities = [
    { aggression: 0.8, bluffFreq: 0.2, style: 'Aggressive' },
    { aggression: 0.3, bluffFreq: 0.05, style: 'Conservative' },
    { aggression: 0.5, bluffFreq: 0.12, style: 'Balanced' },
  ];

  return names.map((name, i) => ({
    id: i,
    name,
    chips: 1000,
    cards: [],
    currentBet: 0,
    folded: false,
    isHuman: i === 0,
    personality: personalities[i - 1] || null,
    action: null,
    isDealer: i === names.length - 1,
  }));
}
