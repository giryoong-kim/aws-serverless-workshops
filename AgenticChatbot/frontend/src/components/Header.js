import React from 'react';
import '../styles/Header.css';

function Header({ onNewSession }) {
  return (
    <header className="header">
      <div className="header-content">
        <div className="header-left">
          <h1 className="header-title">
            <span className="icon">💬</span>
            Returns & Refunds Assistant
          </h1>
          <p className="header-subtitle">
            Get help with your Amazon returns and refunds across different regions
          </p>
        </div>
        <div className="header-right">
          <button className="new-session-btn" onClick={onNewSession}>
            <span className="btn-icon">🔄</span>
            New Chat
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
