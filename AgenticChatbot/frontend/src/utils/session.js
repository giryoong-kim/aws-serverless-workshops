import { v4 as uuidv4 } from 'uuid';

/**
 * Generate a unique session ID
 */
export function generateSessionId() {
  return uuidv4();
}

/**
 * Get session ID from localStorage
 */
export function getStoredSessionId() {
  return localStorage.getItem('chatSessionId');
}

/**
 * Store session ID in localStorage
 */
export function storeSessionId(sessionId) {
  localStorage.setItem('chatSessionId', sessionId);
}

/**
 * Clear session ID from localStorage
 */
export function clearStoredSessionId() {
  localStorage.removeItem('chatSessionId');
}

/**
 * Get or create session ID
 */
export function getOrCreateSessionId() {
  let sessionId = getStoredSessionId();
  
  if (!sessionId) {
    sessionId = generateSessionId();
    storeSessionId(sessionId);
  }
  
  return sessionId;
}

export default {
  generateSessionId,
  getStoredSessionId,
  storeSessionId,
  clearStoredSessionId,
  getOrCreateSessionId,
};
