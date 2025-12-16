/**
 * Session Manager Module
 * Handles user session management and conversation history
 */

const { v4: uuidv4 } = require('uuid');

class Session {
  constructor(sessionId) {
    this.sessionId = sessionId;
    this.createdAt = new Date().toISOString();
    this.lastAccessedAt = new Date().toISOString();
    this.messages = [];
    this.context = {};
  }

  addMessage(message) {
    this.messages.push(message);
    this.lastAccessedAt = new Date().toISOString();
  }

  updateContext(newContext) {
    this.context = {
      ...this.context,
      ...newContext,
    };
    this.lastAccessedAt = new Date().toISOString();
  }

  getMessages() {
    return this.messages;
  }

  getContext() {
    return this.context;
  }

  toJSON() {
    return {
      sessionId: this.sessionId,
      createdAt: this.createdAt,
      lastAccessedAt: this.lastAccessedAt,
      messageCount: this.messages.length,
      messages: this.messages,
      context: this.context,
    };
  }
}

class SessionManager {
  constructor() {
    // In-memory storage for workshop purposes
    // In production, use Redis, DynamoDB, or another persistent store
    this.sessions = new Map();
    this.sessionTimeout = 30 * 60 * 1000; // 30 minutes

    // Clean up expired sessions periodically
    setInterval(() => this.cleanupExpiredSessions(), 5 * 60 * 1000); // Every 5 minutes
  }

  /**
   * Get or create a session
   */
  async getOrCreateSession(sessionId) {
    if (!sessionId) {
      sessionId = this.generateSessionId();
    }

    let session = this.sessions.get(sessionId);

    if (!session) {
      session = new Session(sessionId);
      this.sessions.set(sessionId, session);
      console.log(`Created new session: ${sessionId}`);
    } else {
      console.log(`Retrieved existing session: ${sessionId}`);
    }

    return session;
  }

  /**
   * Get a session by ID
   */
  async getSession(sessionId) {
    const session = this.sessions.get(sessionId);
    
    if (session) {
      session.lastAccessedAt = new Date().toISOString();
    }

    return session ? session.toJSON() : null;
  }

  /**
   * Save session (no-op for in-memory, but useful for persistent storage)
   */
  async saveSession(session) {
    this.sessions.set(session.sessionId, session);
    return true;
  }

  /**
   * Clear a session
   */
  async clearSession(sessionId) {
    const deleted = this.sessions.delete(sessionId);
    
    if (deleted) {
      console.log(`Cleared session: ${sessionId}`);
    }

    return deleted;
  }

  /**
   * Generate a unique session ID
   */
  generateSessionId() {
    return uuidv4();
  }

  /**
   * Clean up expired sessions
   */
  cleanupExpiredSessions() {
    const now = Date.now();
    let cleanedCount = 0;

    for (const [sessionId, session] of this.sessions.entries()) {
      const lastAccessed = new Date(session.lastAccessedAt).getTime();
      
      if (now - lastAccessed > this.sessionTimeout) {
        this.sessions.delete(sessionId);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      console.log(`Cleaned up ${cleanedCount} expired sessions`);
    }
  }

  /**
   * Get all active sessions (for monitoring/debugging)
   */
  getActiveSessions() {
    return {
      count: this.sessions.size,
      sessions: Array.from(this.sessions.values()).map(s => ({
        sessionId: s.sessionId,
        createdAt: s.createdAt,
        lastAccessedAt: s.lastAccessedAt,
        messageCount: s.messages.length,
      })),
    };
  }

  /**
   * Get session statistics
   */
  getStatistics() {
    const sessions = Array.from(this.sessions.values());
    
    return {
      totalSessions: sessions.length,
      totalMessages: sessions.reduce((sum, s) => sum + s.messages.length, 0),
      averageMessagesPerSession: sessions.length > 0 
        ? sessions.reduce((sum, s) => sum + s.messages.length, 0) / sessions.length 
        : 0,
      oldestSession: sessions.length > 0 
        ? sessions.reduce((oldest, s) => 
            new Date(s.createdAt) < new Date(oldest.createdAt) ? s : oldest
          ).createdAt 
        : null,
    };
  }
}

module.exports = new SessionManager();
