import React from 'react';
import PlayingCard from './PlayingCard';
import './PlayerSeat.css';

const AVATARS = [
  // Human
  (color) => (
    <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
      <circle cx="30" cy="22" r="12" fill={color} opacity="0.9"/>
      <path d="M10 54 Q10 36 30 36 Q50 36 50 54" fill={color} opacity="0.7"/>
      <circle cx="30" cy="22" r="10" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1"/>
      {/* Crown for human */}
      <polygon points="18,14 22,8 26,13 30,6 34,13 38,8 42,14" fill="#b8860b" opacity="0.9"/>
    </svg>
  ),
  // Bot 1 - Viktor (aggressive)
  (color) => (
    <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
      <rect x="14" y="10" width="32" height="32" rx="6" fill={color} opacity="0.9"/>
      <circle cx="22" cy="22" r="4" fill="#e74c3c"/>
      <circle cx="38" cy="22" r="4" fill="#e74c3c"/>
      <rect x="20" y="33" width="20" height="3" rx="1.5" fill="rgba(255,255,255,0.4)"/>
      <path d="M14 42 Q14 54 30 54 Q46 54 46 42" fill={color} opacity="0.6"/>
      {/* Antenna */}
      <line x1="30" y1="10" x2="30" y2="4" stroke={color} strokeWidth="2"/>
      <circle cx="30" cy="3" r="2" fill="#e74c3c"/>
    </svg>
  ),
  // Bot 2 - Aria (conservative)
  (color) => (
    <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="30" cy="22" rx="14" ry="13" fill={color} opacity="0.9"/>
      <circle cx="24" cy="20" r="3" fill="#9b59b6"/>
      <circle cx="36" cy="20" r="3" fill="#9b59b6"/>
      <path d="M22 30 Q30 35 38 30" stroke="rgba(255,255,255,0.5)" strokeWidth="2" fill="none"/>
      <path d="M10 54 Q10 38 30 38 Q50 38 50 54" fill={color} opacity="0.6"/>
      {/* Hair / style */}
      <path d="M16 16 Q18 8 30 9 Q42 8 44 16" fill={color} opacity="0.5" stroke="rgba(255,255,255,0.2)" strokeWidth="1"/>
    </svg>
  ),
  // Bot 3 - Blaze (balanced)
  (color) => (
    <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
      <circle cx="30" cy="22" r="13" fill={color} opacity="0.9"/>
      <rect x="23" y="18" width="5" height="7" rx="2" fill="#27ae60"/>
      <rect x="32" y="18" width="5" height="7" rx="2" fill="#27ae60"/>
      <path d="M23 31 Q30 36 37 31" stroke="rgba(255,255,255,0.5)" strokeWidth="2" fill="none"/>
      <path d="M10 54 Q10 37 30 37 Q50 37 50 54" fill={color} opacity="0.6"/>
      {/* Hat */}
      <rect x="18" y="9" width="24" height="4" rx="2" fill="rgba(255,255,255,0.2)"/>
      <rect x="22" y="3" width="16" height="8" rx="2" fill={color} opacity="0.7"/>
    </svg>
  ),
];

const AVATAR_COLORS = ['#b8860b', '#8b2635', '#6b3fa0', '#1a6b3a'];
const STYLE_BADGES = [null, 'Aggressive', 'Conservative', 'Balanced'];

export default function PlayerSeat({ player, isActive, showCards, position }) {
  const AvatarFn = AVATARS[player.id];
  const color = AVATAR_COLORS[player.id];

  return (
    <div className={`player-seat position-${position} ${isActive ? 'active' : ''} ${player.folded ? 'folded' : ''}`}>
      <div className="seat-inner">
        <div className={`avatar-wrap ${isActive ? 'avatar-glow' : ''}`}>
          <AvatarFn color={color} />
        </div>

        <div className="player-info">
          <div className="player-name">{player.name}</div>
          {STYLE_BADGES[player.id] && (
            <div className="player-style">{STYLE_BADGES[player.id]}</div>
          )}
          <div className="player-chips">${player.chips}</div>
        </div>

        {player.action && (
          <div className={`action-bubble action-${player.action.split(' ')[0].toLowerCase()}`}>
            {player.action}
          </div>
        )}

        <div className="player-cards">
          {player.cards.map((card, i) => (
            <PlayingCard
              key={i}
              card={card}
              faceDown={!showCards && !player.isHuman}
              small
            />
          ))}
        </div>

        {player.folded && <div className="folded-overlay">FOLD</div>}
        {player.isDealer && <div className="dealer-chip">D</div>}
        {isActive && <div className="turn-indicator" />}
      </div>
    </div>
  );
}
