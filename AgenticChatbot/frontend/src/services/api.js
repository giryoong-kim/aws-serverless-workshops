import axios from 'axios';

const API_ENDPOINT = process.env.REACT_APP_API_ENDPOINT || 'http://localhost:3000/api';
const API_KEY = process.env.REACT_APP_API_KEY;

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_ENDPOINT,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    ...(API_KEY && { 'X-API-Key': API_KEY }),
  },
});

// Request interceptor for logging
apiClient.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.status, error.message);
    
    if (error.response) {
      // Server responded with error status
      throw new Error(error.response.data.message || 'Server error occurred');
    } else if (error.request) {
      // Request made but no response received
      throw new Error('No response from server. Please check your connection.');
    } else {
      // Error in request setup
      throw new Error('Failed to send request');
    }
  }
);

/**
 * Send a chat message to the backend
 */
export async function sendMessage({ message, sessionId, region }) {
  try {
    const response = await apiClient.post('/chat', {
      message,
      sessionId,
      region,
    });

    return response.data;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
}

/**
 * Get agent information
 */
export async function getAgentInfo() {
  try {
    const response = await apiClient.get('/info');
    return response.data;
  } catch (error) {
    console.error('Error getting agent info:', error);
    throw error;
  }
}

/**
 * Get session information
 */
export async function getSession(sessionId) {
  try {
    const response = await apiClient.get(`/session/${sessionId}`);
    return response.data;
  } catch (error) {
    console.error('Error getting session:', error);
    throw error;
  }
}

/**
 * Clear session
 */
export async function clearSession(sessionId) {
  try {
    const response = await apiClient.delete(`/session/${sessionId}`);
    return response.data;
  } catch (error) {
    console.error('Error clearing session:', error);
    throw error;
  }
}

/**
 * Health check
 */
export async function healthCheck() {
  try {
    const response = await axios.get(`${API_ENDPOINT.replace('/api', '')}/health`);
    return response.data;
  } catch (error) {
    console.error('Health check failed:', error);
    throw error;
  }
}

export default {
  sendMessage,
  getAgentInfo,
  getSession,
  clearSession,
  healthCheck,
};
