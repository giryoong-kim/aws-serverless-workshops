import React from 'react';
import '../styles/LoadingIndicator.css';

function LoadingIndicator() {
  return (
    <div className="loading-indicator">
      <div className="message assistant loading">
        <div className="message-header">
          <span className="message-role">🤖 Assistant</span>
        </div>
        <div className="message-content">
          <div className="typing-dots">
            <span className="dot"></span>
            <span className="dot"></span>
            <span className="dot"></span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoadingIndicator;
