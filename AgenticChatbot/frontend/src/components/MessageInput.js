import React, { useState } from 'react';
import '../styles/MessageInput.css';

function MessageInput({ onSendMessage, disabled }) {
  const [input, setInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !disabled) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const suggestedQuestions = [
    'How long do I have to return an item?',
    'What is the return process?',
    'How do I get a refund?',
    'Do I have to pay for return shipping?',
  ];

  const handleSuggestionClick = (question) => {
    if (!disabled) {
      onSendMessage(question);
    }
  };

  return (
    <div className="message-input-wrapper">
      {input.length === 0 && (
        <div className="suggested-questions">
          <p className="suggestions-label">Suggested questions:</p>
          <div className="suggestions-list">
            {suggestedQuestions.map((question, index) => (
              <button
                key={index}
                className="suggestion-btn"
                onClick={() => handleSuggestionClick(question)}
                disabled={disabled}
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}
      
      <form className="message-input-form" onSubmit={handleSubmit}>
        <textarea
          className="message-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask a question about returns and refunds..."
          disabled={disabled}
          rows="1"
          maxLength="1000"
        />
        <button
          type="submit"
          className="send-button"
          disabled={disabled || !input.trim()}
          title="Send message"
        >
          <span className="send-icon">➤</span>
        </button>
      </form>
      
      {input.length > 0 && (
        <div className="char-counter">
          {input.length} / 1000
        </div>
      )}
    </div>
  );
}

export default MessageInput;
