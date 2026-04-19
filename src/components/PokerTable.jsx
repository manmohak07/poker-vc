import React, { useEffect, useState } from 'react';
import { usePokerGame } from '../hooks/usePokerGame';
import PlayerSeat from './PlayerSeat';
import PlayingCard from './PlayingCard';
import { bestHand } from '../utils/poker';
import './PokerTable.css';

// Positions around the oval table (percentage of container)
const SEAT_POSITIONS = [
  { top: '88%', left: '50%', label: 'bottom' },   // Player (human) - bottom center
  { top: '50%', left: '8%', label: 'left' },        // Viktor - left
  { top: '12%', left: '50%', label: 'top' },        // Aria - top
  { top: '50%', left: '92%', label: 'right' },      // Blaze - right
];

export default function PokerTable() {
  const { gameState, log, startGame, humanAct, scheduleBot } = usePokerGame();
  const [raiseAmount, setRaiseAmount] = useState(40);
  const [showdown, setShowdown] = useState(false);

  useEffect(() => {
    if (gameState) {
      scheduleBot(gameState);
      if (gameState.stage === 'showdown') setShowdown(true);
    }
  }, [gameState, scheduleBot]);

  useEffect(() => {
    if (!gameState) return;
    setRaiseAmount(Math.max(gameState.bigBlind * 2, gameState.currentBet * 2));
  }, [gameState?.currentBet]);

  if (!gameState) {
    return (
      <div className="table-container">
        <div className="poker-table">
          <div className="table-felt" />
          <div className="start-screen">
            <div className="start-logo">♠ ♥ ♦ ♣</div>
            <h2>Royal Felt Poker</h2>
            <p>Texas Hold'em · 1 Human vs 3 AI Bots</p>
            <button className="btn btn-primary btn-large" onClick={startGame}>
              Deal Cards
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { players, communityCards, pot, currentBet, stage, activePlayer, roundOver, winners, message } = gameState;
  const humanPlayer = players[0];
  const isHumanTurn = activePlayer === 0 && !roundOver;
  const toCall = Math.max(0, currentBet - humanPlayer.currentBet);
  const humanHand = humanPlayer.cards.length > 0 ? bestHand(humanPlayer.cards, communityCards) : null;

  return (
    <div className="table-container">
      <div className="poker-table">
        {/* Felt surface */}
        <div className="table-felt">
          {/* Table lines */}
          <div className="table-inner-ring" />

          {/* Stage indicator */}
          <div className="stage-label">{stage.toUpperCase()}</div>

          {/* Community cards */}
          <div className="community-cards">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className={`community-slot ${i < communityCards.length ? 'has-card' : ''}`}>
                {i < communityCards.length
                  ? <PlayingCard card={communityCards[i]} />
                  : <div className="card-placeholder" />
                }
              </div>
            ))}
          </div>

          {/* Pot */}
          <div className="pot-display">
            <span className="pot-icon">🪙</span>
            <span className="pot-amount">${pot}</span>
          </div>

          {/* Current bet indicator */}
          {currentBet > 0 && !roundOver && (
            <div className="bet-display">Current Bet: ${currentBet}</div>
          )}

          {/* Winner announcement */}
          {roundOver && message && (
            <div className="winner-banner">
              <div className="winner-text">🏆 {message}</div>
              <button className="btn btn-primary" onClick={() => { setShowdown(false); startGame(); }}>
                Next Hand
              </button>
            </div>
          )}
        </div>

        {/* Players around the table */}
        {players.map((player, i) => (
          <PlayerSeat
            key={player.id}
            player={player}
            isActive={activePlayer === i && !roundOver}
            showCards={showdown || roundOver}
            position={i}
            style={SEAT_POSITIONS[i]}
          />
        ))}
      </div>

      {/* Bottom HUD */}
      <div className="hud">
        <div className="hud-left">
          <div className="hand-display">
            {humanHand && humanHand.rank >= 0 && (
              <>
                <span className="hand-label">Your Hand</span>
                <span className="hand-name">{humanHand.name}</span>
              </>
            )}
          </div>
          <div className="game-log">
            {log.map((entry, i) => (
              <div key={i} className="log-entry" style={{ opacity: 1 - i * 0.12 }}>
                {entry}
              </div>
            ))}
          </div>
        </div>

        {isHumanTurn && !humanPlayer.folded && (
          <div className="action-panel">
            <div className="action-title">Your Turn</div>
            <div className="action-buttons">
              <button
                className="btn btn-danger"
                onClick={() => humanAct('fold')}
              >
                Fold
              </button>
              {toCall === 0 ? (
                <button
                  className="btn btn-success"
                  onClick={() => humanAct('check')}
                >
                  Check
                </button>
              ) : (
                <button
                  className="btn btn-primary"
                  onClick={() => humanAct('call', toCall)}
                  disabled={humanPlayer.chips === 0}
                >
                  Call ${toCall}
                </button>
              )}
              <div className="raise-group">
                <button
                  className="btn btn-warning"
                  onClick={() => humanAct('raise', raiseAmount)}
                  disabled={humanPlayer.chips < raiseAmount}
                >
                  Raise ${raiseAmount}
                </button>
                <input
                  type="range"
                  min={gameState.bigBlind * 2}
                  max={humanPlayer.chips}
                  step={gameState.bigBlind}
                  value={raiseAmount}
                  onChange={e => setRaiseAmount(Number(e.target.value))}
                  className="raise-slider"
                />
              </div>
            </div>
          </div>
        )}

        {humanPlayer.folded && !roundOver && (
          <div className="folded-panel">
            <div className="folded-text">You folded. Watching other players...</div>
          </div>
        )}

        {!isHumanTurn && !roundOver && !humanPlayer.folded && (
          <div className="waiting-panel">
            <div className="waiting-dots">
              <span /><span /><span />
            </div>
            <div className="waiting-text">Waiting for {players[activePlayer]?.name}…</div>
          </div>
        )}
      </div>
    </div>
  );
}
