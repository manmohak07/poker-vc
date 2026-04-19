import React from 'react';
import PokerTable from './components/PokerTable';
import HandRankings from './components/HandRankings';
import './App.css';

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">
          <span className="logo-icon">♠</span>
          <span className="logo-text">ROYAL FELT</span>
          <span className="logo-icon">♥</span>
        </div>
      </header>

      <main className="app-main">
        <div className="rankings-left">
          <HandRankings half="top" />
        </div>
        <div className="table-area">
          <PokerTable />
        </div>
        <div className="rankings-right">
          <HandRankings half="bottom" />
        </div>
      </main>
    </div>
  );
}
