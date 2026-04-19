import { useState, useCallback, useRef } from 'react';
import {
  createDeck, initPlayers, botDecision, determineWinners
} from '../utils/poker';

const PLAYER_NAMES = ['You', 'Viktor', 'Aria', 'Blaze'];
const BIG_BLIND = 20;
const SMALL_BLIND = 10;

const STAGES = ['preflop', 'flop', 'turn', 'river', 'showdown'];

function nextActiveIndex(players, from) {
  let idx = (from + 1) % players.length;
  for (let i = 0; i < players.length; i++) {
    const p = players[idx];
    if (!p.folded && p.chips > 0) return idx;
    idx = (idx + 1) % players.length;
  }
  return -1;
}

export function usePokerGame() {
  const [gameState, setGameState] = useState(null);
  const [log, setLog] = useState([]);
  const [dealerIdx, setDealerIdx] = useState(0);
  const timeoutRef = useRef(null);

  const addLog = (msg) => setLog(prev => [msg, ...prev].slice(0, 8));

  const startGame = useCallback(() => {
    const players = initPlayers(PLAYER_NAMES);
    const deck = createDeck();

    // Deal 2 cards each
    for (let i = 0; i < 2; i++) for (const p of players) p.cards.push(deck.pop());

    // Calculate blind positions relative to dealer
    const sbIdx = (dealerIdx + 1) % players.length;
    const bbIdx = (dealerIdx + 2) % players.length;
    
    // Set dealer button and initialize actedInStreet
    players.forEach((p, idx) => {
      p.isDealer = (idx === dealerIdx);
      p.actedInStreet = false;
    });
    
    // Post blinds
    players[sbIdx].chips -= SMALL_BLIND;
    players[sbIdx].currentBet = SMALL_BLIND;
    players[bbIdx].chips -= BIG_BLIND;
    players[bbIdx].currentBet = BIG_BLIND;

    // First to act in preflop is UTG (after BB)
    const firstActive = (bbIdx + 1) % players.length;

    const state = {
      players,
      deck,
      communityCards: [],
      pot: SMALL_BLIND + BIG_BLIND,
      currentBet: BIG_BLIND,
      stage: 'preflop',
      activePlayer: firstActive,
      dealerIdx: dealerIdx,
      smallBlindIdx: sbIdx,
      bigBlindIdx: bbIdx,
      bigBlind: BIG_BLIND,
      roundOver: false,
      winners: null,
      message: '',
    };

    setGameState(state);
    setLog([]);
    addLog(`🃏 New hand dealt. ${players[sbIdx].name} posts SB $${SMALL_BLIND}, ${players[bbIdx].name} posts BB $${BIG_BLIND}`);

    // Move dealer button for next hand
    setDealerIdx((dealerIdx + 1) % players.length);

    // If first active is bot, run it
    if (players[firstActive].isHuman === false) {
      setTimeout(() => runBotTurn(state), 2000);
    }
  }, [dealerIdx]);

  const runBotTurn = useCallback((state) => {
    setGameState(prev => {
      if (!prev || prev.roundOver) return prev;
      const p = prev.players[prev.activePlayer];
      if (!p || p.isHuman || p.folded) return prev;

      const decision = botDecision(p, {
        communityCards: prev.communityCards,
        pot: prev.pot,
        currentBet: prev.currentBet,
        bigBlind: prev.bigBlind,
      });

      return applyAction(prev, prev.activePlayer, decision, addLog);
    });
  }, []);

  // Expose human action
  const humanAct = useCallback((action, amount) => {
    setGameState(prev => {
      if (!prev || prev.roundOver) return prev;
      const p = prev.players[prev.activePlayer];
      if (!p || !p.isHuman) return prev;
      return applyAction(prev, prev.activePlayer, { action, amount }, addLog);
    });
  }, []);

  // Watch for bot turns after state updates
  const scheduleBot = useCallback((state) => {
    if (!state || state.roundOver) return;
    const p = state.players[state.activePlayer];
    if (p && !p.isHuman && !p.folded) {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        runBotTurn(state);
      }, 2000);
    }
  }, [runBotTurn]);

  return { gameState, log, startGame, humanAct, scheduleBot };
}

// ─── Pure state transition ────────────────────────────────────────────────────

function applyAction(state, playerIdx, decision, addLog) {
  const players = state.players.map(p => ({ ...p }));
  const p = players[playerIdx];
  let { pot, currentBet, communityCards, deck } = state;

  let actionLabel = '';

  // Mark that this player has acted in this street
  p.actedInStreet = true;

  if (decision.action === 'fold') {
    p.folded = true;
    p.action = 'Fold';
    actionLabel = `${p.name} folds`;
  } else if (decision.action === 'check') {
    p.action = 'Check';
    actionLabel = `${p.name} checks`;
  } else if (decision.action === 'call') {
    const toCall = Math.min(currentBet - p.currentBet, p.chips);
    p.chips -= toCall;
    p.currentBet += toCall;
    pot += toCall;
    p.action = `Call $${toCall}`;
    actionLabel = `${p.name} calls $${toCall}`;
  } else if (decision.action === 'raise') {
    const actual = Math.min(decision.amount, p.chips);
    p.chips -= actual;
    p.currentBet += actual;
    pot += actual;
    currentBet = Math.max(currentBet, p.currentBet);
    // Reset actedInStreet for all other players since they need to respond to the raise
    players.forEach((pl, idx) => {
      if (idx !== playerIdx && !pl.folded) {
        pl.actedInStreet = false;
      }
    });
    p.action = `Raise to $${p.currentBet}`;
    actionLabel = `${p.name} raises to $${p.currentBet}`;
  }

  addLog(actionLabel);

  // Check if round of betting is over
  const activePlayers = players.filter(pl => !pl.folded && pl.chips > 0);
  const notFolded = players.filter(pl => !pl.folded);

  // If only 1 player left
  if (notFolded.length === 1) {
    notFolded[0].chips += pot;
    addLog(`🏆 ${notFolded[0].name} wins $${pot}!`);
    return { ...state, players, pot: 0, roundOver: true, winners: [notFolded[0]], message: `${notFolded[0].name} wins!` };
  }

  const nextIdx = nextActiveIndex(players, playerIdx);

  // Street is complete when ALL active players have:
  // 1. Acted in this street (actedInStreet === true)
  // 2. Matched the current bet (or are all-in)
  const streetComplete = activePlayers.every(pl => {
    const hasActed = pl.actedInStreet === true;
    const isCurrentWithBet = pl.currentBet === currentBet || pl.chips === 0;
    return hasActed && isCurrentWithBet;
  });

  if (streetComplete || activePlayers.length <= 1) {
    // Advance stage
    return advanceStage({ ...state, players, pot, currentBet, communityCards, deck }, addLog);
  }

  return { ...state, players, pot, currentBet, communityCards, deck, activePlayer: nextIdx };
}

function advanceStage(state, addLog) {
  let { stage, deck, communityCards, players, smallBlindIdx } = state;
  const stageIdx = STAGES.indexOf(stage);
  const nextStage = STAGES[stageIdx + 1] || 'showdown';

  // Reset bets and actedInStreet for new street
  const resetPlayers = players.map(p => ({ ...p, currentBet: 0, action: null, actedInStreet: false }));
  let newCommunity = [...communityCards];
  let newDeck = [...deck];

  if (nextStage === 'flop') {
    newDeck.pop(); // burn
    newCommunity = [newDeck.pop(), newDeck.pop(), newDeck.pop()];
    addLog('🂠 Flop dealt');
  } else if (nextStage === 'turn') {
    newDeck.pop();
    newCommunity = [...newCommunity, newDeck.pop()];
    addLog('🂠 Turn dealt');
  } else if (nextStage === 'river') {
    newDeck.pop();
    newCommunity = [...newCommunity, newDeck.pop()];
    addLog('🂠 River dealt');
  } else if (nextStage === 'showdown') {
    return doShowdown({ ...state, players: resetPlayers, communityCards: newCommunity, deck: newDeck, stage: nextStage }, addLog);
  }

  // For flop/turn/river, first to act is small blind (or next active after SB)
  const firstActive = nextActiveIndex(resetPlayers, smallBlindIdx - 1);

  return {
    ...state,
    players: resetPlayers,
    stage: nextStage,
    communityCards: newCommunity,
    deck: newDeck,
    currentBet: 0,
    activePlayer: firstActive,
  };
}

function doShowdown(state, addLog) {
  const winners = determineWinners(state.players, state.communityCards);
  const share = Math.floor(state.pot / winners.length);
  const updatedPlayers = state.players.map(p => {
    const isWinner = winners.find(w => w.id === p.id);
    return isWinner ? { ...p, chips: p.chips + share } : p;
  });

  const names = winners.map(w => w.name).join(' & ');
  const handName = winners[0]?.hand?.name || '';
  addLog(`🏆 ${names} wins $${state.pot} with ${handName}!`);

  return {
    ...state,
    players: updatedPlayers,
    pot: 0,
    roundOver: true,
    winners,
    message: `${names} wins with ${handName}!`,
  };
}
