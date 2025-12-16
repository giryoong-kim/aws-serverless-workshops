import React from 'react';
import '../styles/Message.css';

function Message({ message }) {
  const { role, content, timestamp, sources, confidence, regions, cached, isError } = message;

  const formatTimestamp = (ts) => {
    const date = new Date(ts);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getConfidenceColor = (conf) => {
    if (conf >= 0.8) return '#28a745';
    if (conf >= 0.6) return '#ffc107';
    return '#dc3545';
  };

  return (
    <div className={`message ${role} ${isError ? 'error' : ''}`}>
      <div className="message-header">
        <span className="message-role">
          {role === 'user' ? '👤 You' : '🤖 Assistant'}
        </span>
        <span className="message-timestamp">{formatTimestamp(timestamp)}</span>
      </div>
      
      <div className="message-content">
        {content.split('\n').map((line, index) => (
          <p key={index}>{line}</p>
        ))}
      </div>

      {role === 'assistant' && !isError && (
        <div className="message-metadata">
          {confidence !== undefined && (
            <div className="confidence-badge" title={`Confidence: ${(confidence * 100).toFixed(0)}%`}>
              <span 
                className="confidence-indicator" 
                style={{ 
                  width: `${confidence * 100}%`,
                  backgroundColor: getConfidenceColor(confidence)
                }}
              />
              <span className="confidence-text">
                {(confidence * 100).toFixed(0)}% confident
              </span>
            </div>
          )}

          {regions && regions.length > 0 && (
            <div className="regions-badge">
              <span className="badge-icon">🌍</span>
              {regions.join(', ')}
            </div>
          )}

          {cached && (
            <div className="cached-badge" title="Response from cache">
              <span className="badge-icon">⚡</span>
              Cached
            </div>
          )}

          {sources && sources.length > 0 && (
            <div className="sources">
              <span className="sources-label">Sources:</span>
              {sources.map((source, index) => (
                <a
                  key={index}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="source-link"
                  title={`${source.region} - Last updated: ${new Date(source.lastUpdated).toLocaleDateString()}`}
                >
                  {source.region}
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Message;
