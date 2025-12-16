/**
 * Returns & Refunds Agent - Main Entry Point
 * Strands agent deployed to AgentCore
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { RateLimiterMemory } = require('rate-limiter-flexible');
const agent = require('./agent');
const { validateRequest, handleError } = require('./middleware');

const app = express();
const PORT = process.env.PORT || 3000;

// Rate limiter configuration
const rateLimiter = new RateLimiterMemory({
  points: parseInt(process.env.API_RATE_LIMIT) || 100,
  duration: parseInt(process.env.API_RATE_WINDOW) / 1000 || 900,
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting middleware
app.use(async (req, res, next) => {
  try {
    const key = req.ip || req.connection.remoteAddress;
    await rateLimiter.consume(key);
    next();
  } catch (error) {
    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Rate limit exceeded. Please try again later.',
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'returns-refunds-agent',
    timestamp: new Date().toISOString(),
    agentcore: {
      connected: true,
      endpoint: process.env.AGENTCORE_ENDPOINT,
    },
  });
});

// Agent info endpoint
app.get('/api/info', (req, res) => {
  res.json({
    name: 'Returns & Refunds Assistant',
    version: '1.0.0',
    description: 'Intelligent agent for answering questions about Returns & Refunds across different Amazon regions',
    supportedRegions: agent.getSupportedRegions(),
    capabilities: [
      'Multi-region policy retrieval',
      'Natural language understanding',
      'Context-aware responses',
      'Source attribution',
    ],
  });
});

// Main chat endpoint
app.post('/api/chat', validateRequest, async (req, res) => {
  try {
    const { message, region, sessionId } = req.body;
    
    console.log(`Processing query: "${message}" for region: ${region || 'ALL'}`);
    
    const response = await agent.processQuery({
      message,
      region,
      sessionId,
      timestamp: new Date().toISOString(),
    });
    
    res.json(response);
  } catch (error) {
    console.error('Error processing chat request:', error);
    handleError(error, req, res);
  }
});

// Session management endpoint
app.get('/api/session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = await agent.getSession(sessionId);
    
    if (!session) {
      return res.status(404).json({
        error: 'Session not found',
        sessionId,
      });
    }
    
    res.json(session);
  } catch (error) {
    console.error('Error retrieving session:', error);
    handleError(error, req, res);
  }
});

// Clear session endpoint
app.delete('/api/session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    await agent.clearSession(sessionId);
    
    res.json({
      message: 'Session cleared successfully',
      sessionId,
    });
  } catch (error) {
    console.error('Error clearing session:', error);
    handleError(error, req, res);
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested endpoint does not exist',
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'An unexpected error occurred',
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`Returns & Refunds Agent running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
  console.log(`AgentCore Endpoint: ${process.env.AGENTCORE_ENDPOINT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

module.exports = app;
