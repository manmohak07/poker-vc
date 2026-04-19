import React from 'react';
import './HandRankings.css';

const RANKINGS = [
  {
    name: 'Royal Flush',
    rank: 9,
    description: 'A, K, Q, J, 10 of the same suit. The ultimate hand.',
    cards: [
      { rank: 'A', suit: '♠', red: false },
      { rank: 'K', suit: '♠', red: false },
      { rank: 'Q', suit: '♠', red: false },
      { rank: 'J', suit: '♠', red: false },
      { rank: '10', suit: '♠', red: false },
    ],
  },
  {
    name: 'Straight Flush',
    rank: 8,
    description: 'Five sequential cards of the same suit.',
    cards: [
      { rank: '9', suit: '♥', red: true },
      { rank: '8', suit: '♥', red: true },
      { rank: '7', suit: '♥', red: true },
      { rank: '6', suit: '♥', red: true },
      { rank: '5', suit: '♥', red: true },
    ],
  },
  {
    name: 'Four of a Kind',
    rank: 7,
    description: 'Four cards of the same rank.',
    cards: [
      { rank: 'K', suit: '♠', red: false },
      { rank: 'K', suit: '♥', red: true },
      { rank: 'K', suit: '♦', red: true },
      { rank: 'K', suit: '♣', red: false },
      { rank: '3', suit: '♠', red: false },
    ],
  },
  {
    name: 'Full House',
    rank: 6,
    description: 'Three of a kind plus a pair.',
    cards: [
      { rank: 'Q', suit: '♠', red: false },
      { rank: 'Q', suit: '♥', red: true },
      { rank: 'Q', suit: '♦', red: true },
      { rank: 'J', suit: '♣', red: false },
      { rank: 'J', suit: '♠', red: false },
    ],
  },
  {
    name: 'Flush',
    rank: 5,
    description: 'Any five cards of the same suit.',
    cards: [
      { rank: 'A', suit: '♦', red: true },
      { rank: 'J', suit: '♦', red: true },
      { rank: '8', suit: '♦', red: true },
      { rank: '5', suit: '♦', red: true },
      { rank: '2', suit: '♦', red: true },
    ],
  },
  {
    name: 'Straight',
    rank: 4,
    description: 'Five sequential cards of any suit.',
    cards: [
      { rank: '8', suit: '♠', red: false },
      { rank: '7', suit: '♥', red: true },
      { rank: '6', suit: '♠', red: false },
      { rank: '5', suit: '♦', red: true },
      { rank: '4', suit: '♣', red: false },
    ],
  },
  {
    name: 'Three of a Kind',
    rank: 3,
    description: 'Three cards of the same rank.',
    cards: [
      { rank: '7', suit: '♠', red: false },
      { rank: '7', suit: '♥', red: true },
      { rank: '7', suit: '♦', red: true },
      { rank: 'K', suit: '♣', red: false },
      { rank: '3', suit: '♠', red: false },
    ],
  },
  {
    name: 'Two Pair',
    rank: 2,
    description: 'Two separate pairs.',
    cards: [
      { rank: 'A', suit: '♠', red: false },
      { rank: 'A', suit: '♥', red: true },
      { rank: '9', suit: '♣', red: false },
      { rank: '9', suit: '♦', red: true },
      { rank: '5', suit: '♠', red: false },
    ],
  },
  {
    name: 'One Pair',
    rank: 1,
    description: 'Two cards of the same rank.',
    cards: [
      { rank: 'J', suit: '♠', red: false },
      { rank: 'J', suit: '♥', red: true },
      { rank: 'A', suit: '♣', red: false },
      { rank: '8', suit: '♦', red: true },
      { rank: '4', suit: '♠', red: false },
    ],
  },
  {
    name: 'High Card',
    rank: 0,
    description: 'No combination — highest card wins.',
    cards: [
      { rank: 'A', suit: '♠', red: false },
      { rank: 'K', suit: '♥', red: true },
      { rank: '9', suit: '♣', red: false },
      { rank: '6', suit: '♦', red: true },
      { rank: '2', suit: '♠', red: false },
    ],
  },
];

function MiniCard({ rank, suit, red }) {
  return (
    <div className={`mini-card ${red ? 'red' : 'black'}`}>
      <span className="mini-rank">{rank}</span>
      <span className="mini-suit">{suit}</span>
    </div>
  );
}

export default function HandRankings({ half }) {
  const displayRankings = half === 'top' 
    ? RANKINGS.slice(0, 5) 
    : RANKINGS.slice(5, 10);

  return (
    <div className="hand-rankings">
      <div className="rankings-header">
        <span>♠</span>
        <h2>Hand Rankings</h2>
        <span>♠</span>
      </div>
      {half === 'top' && <p className="rankings-subtitle">Strongest hands</p>}
      {half === 'bottom' && <p className="rankings-subtitle">Weaker hands</p>}

      <div className="rankings-list">
        {displayRankings.map((hand) => (
          <div key={hand.rank} className="ranking-item">
            <div className="ranking-header">
              <div className="ranking-badge">{hand.rank + 1}</div>
              <div className="ranking-name">{hand.name}</div>
            </div>
            <div className="ranking-cards">
              {hand.cards.map((c, i) => (
                <MiniCard key={i} {...c} />
              ))}
            </div>
            <div className="ranking-desc">{hand.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
