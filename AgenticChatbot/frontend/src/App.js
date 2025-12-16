import React, { useState, useEffect } from 'react';
import ChatInterface from './components/ChatInterface';
import Header from './components/Header';
import RegionSelector from './components/RegionSelector';
import { generateSessionId } from './utils/session';
import './styles/App.css';

function App() {
  const [sessionId, setSessionId] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState('US');

  useEffect(() => {
    // Initialize session on component mount
    const existingSessionId = localStorage.getItem('chatSessionId');
    if (existingSessionId) {
      setSessionId(existingSessionId);
    } else {
      const newSessionId = generateSessionId();
      localStorage.setItem('chatSessionId', newSessionId);
      setSessionId(newSessionId);
    }
  }, []);

  const handleNewSession = () => {
    const newSessionId = generateSessionId();
    localStorage.setItem('chatSessionId', newSessionId);
    setSessionId(newSessionId);
    // Force re-render of chat interface
    window.location.reload();
  };

  const handleRegionChange = (region) => {
    setSelectedRegion(region);
  };

  return (
    <div className="App">
      <Header onNewSession={handleNewSession} />
      <div className="app-container">
        <div className="sidebar">
          <RegionSelector 
            selectedRegion={selectedRegion} 
            onRegionChange={handleRegionChange} 
          />
          <div className="info-section">
            <h3>How can I help?</h3>
            <ul>
              <li>Return timeframes and deadlines</li>
              <li>Step-by-step return process</li>
              <li>Refund methods and timing</li>
              <li>Return conditions and requirements</li>
              <li>Shipping costs and labels</li>
            </ul>
          </div>
        </div>
        <div className="main-content">
          {sessionId && (
            <ChatInterface 
              sessionId={sessionId} 
              selectedRegion={selectedRegion}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
