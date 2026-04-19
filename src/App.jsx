import React, { useState } from 'react';
import PokerTable from './components/PokerTable';
import HandRankings from './components/HandRankings';
import './App.css';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">
          <span className="logo-icon">♠</span>
          <span className="logo-text">ROYAL FELT</span>
          <span className="logo-icon">♥</span>
        </div>
        <button className="rankings-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? '✕ Close' : '📖 Hand Rankings'}
        </button>
      </header>

      <main className="app-main">
        <div className="table-area">
          <PokerTable />
        </div>
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <HandRankings />
        </aside>
      </main>
    </div>
  );
}
