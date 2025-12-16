# API Documentation

This document describes the REST API endpoints provided by the Returns & Refunds Strands Agent.

## Base URL

```
https://your-agentcore-endpoint/agents/returns-refunds-agent
```

## Authentication

All API endpoints (except `/health` and `/api/info`) require authentication using an API key.

### Header Format

```
X-API-Key: your-api-key-here
```

## Endpoints

### 1. Health Check

Check if the agent is running and healthy.

**Endpoint:** `GET /health`

**Authentication:** Not required

**Request:**
```bash
curl https://your-agentcore-endpoint/agents/returns-refunds-agent/health
```

**Response:**
```json
{
  "status": "healthy",
  "service": "returns-refunds-agent",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "agentcore": {
    "connected": true,
    "endpoint": "https://your-agentcore-endpoint"
  }
}
```

**Status Codes:**
- `200 OK` - Agent is healthy
- `503 Service Unavailable` - Agent is unhealthy

---

### 2. Agent Information

Get information about the agent's capabilities.

**Endpoint:** `GET /api/info`

**Authentication:** Not required

**Request:**
```bash
curl https://your-agentcore-endpoint/agents/returns-refunds-agent/api/info
```

**Response:**
```json
{
  "name": "Returns & Refunds Assistant",
  "version": "1.0.0",
  "description": "Intelligent agent for answering questions about Returns & Refunds across different Amazon regions",
  "supportedRegions": ["US", "UK", "DE", "FR", "JP", "CA", "AU"],
  "capabilities": [
    "Multi-region policy retrieval",
    "Natural language understanding",
    "Context-aware responses",
    "Source attribution"
  ]
}
```

**Status Codes:**
- `200 OK` - Success

---

### 3. Send Chat Message

Send a user message and receive an agent response.

**Endpoint:** `POST /api/chat`

**Authentication:** Required

**Headers:**
```
Content-Type: application/json
X-API-Key: your-api-key-here
```

**Request Body:**
```json
{
  "message": "How long do I have to return an item?",
  "region": "US",
  "sessionId": "unique-session-id"
}
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| message | string | Yes | User's question (max 1000 characters) |
| region | string | No | Target region code (US, UK, DE, FR, JP, CA, AU) |
| sessionId | string | No | Session identifier for conversation context |

**Request Example:**
```bash
curl -X POST https://your-agentcore-endpoint/agents/returns-refunds-agent/api/chat \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key" \
  -d '{
    "message": "How long do I have to return an item in Germany?",
    "region": "DE",
    "sessionId": "session-123"
  }'
```

**Response:**
```json
{
  "response": "For Amazon DE:\n\nMost items can be returned within 30 days of receipt.\n\nElectronics and computers typically have a 30-day return window.\n\nSome items may have extended return periods during holiday seasons.",
  "sources": [
    {
      "region": "DE",
      "url": "https://www.amazon.de/gp/help/customer/display.html?nodeId=GKM69DUUYKQWKWX7",
      "lastUpdated": "2024-01-01T12:00:00.000Z"
    }
  ],
  "confidence": 0.87,
  "intent": "return_timeframe",
  "regions": ["DE"],
  "timestamp": "2024-01-01T12:00:00.000Z",
  "sessionId": "session-123",
  "cached": false
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| response | string | Agent's answer to the user's question |
| sources | array | List of sources used to generate the response |
| confidence | number | Confidence score (0.0 - 1.0) |
| intent | string | Detected intent of the user's query |
| regions | array | Regions included in the response |
| timestamp | string | ISO 8601 timestamp of the response |
| sessionId | string | Session identifier |
| cached | boolean | Whether the response came from cache |

**Status Codes:**
- `200 OK` - Success
- `400 Bad Request` - Invalid request parameters
- `401 Unauthorized` - Missing or invalid API key
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error

**Error Response:**
```json
{
  "error": "Bad Request",
  "message": "Message is required and must be a string"
}
```

---

### 4. Get Session

Retrieve session information and conversation history.

**Endpoint:** `GET /api/session/:sessionId`

**Authentication:** Required

**Request:**
```bash
curl -H "X-API-Key: your-api-key" \
  https://your-agentcore-endpoint/agents/returns-refunds-agent/api/session/session-123
```

**Response:**
```json
{
  "sessionId": "session-123",
  "createdAt": "2024-01-01T12:00:00.000Z",
  "lastAccessedAt": "2024-01-01T12:05:00.000Z",
  "messageCount": 4,
  "messages": [
    {
      "role": "user",
      "content": "How long do I have to return an item?",
      "timestamp": "2024-01-01T12:00:00.000Z"
    },
    {
      "role": "assistant",
      "content": "Most items can be returned within 30 days...",
      "timestamp": "2024-01-01T12:00:05.000Z"
    }
  ],
  "context": {
    "lastIntent": "return_timeframe",
    "lastRegions": ["US"],
    "entities": []
  }
}
```

**Status Codes:**
- `200 OK` - Success
- `404 Not Found` - Session not found
- `401 Unauthorized` - Missing or invalid API key

---

### 5. Clear Session

Delete a session and its conversation history.

**Endpoint:** `DELETE /api/session/:sessionId`

**Authentication:** Required

**Request:**
```bash
curl -X DELETE -H "X-API-Key: your-api-key" \
  https://your-agentcore-endpoint/agents/returns-refunds-agent/api/session/session-123
```

**Response:**
```json
{
  "message": "Session cleared successfully",
  "sessionId": "session-123"
}
```

**Status Codes:**
- `200 OK` - Success
- `401 Unauthorized` - Missing or invalid API key

---

## Intent Types

The agent can detect the following intents:

| Intent | Description | Example Queries |
|--------|-------------|-----------------|
| return_timeframe | Questions about return deadlines | "How long do I have to return?", "What's the return window?" |
| return_process | Questions about how to return items | "How do I return an item?", "What are the return steps?" |
| refund_method | Questions about refunds | "How do I get my money back?", "When will I receive my refund?" |
| return_conditions | Questions about return requirements | "What condition must the item be in?", "Can I return used items?" |
| shipping_cost | Questions about shipping fees | "Do I pay for return shipping?", "Is return shipping free?" |
| general_inquiry | General questions about returns | "Tell me about returns", "Return policy" |

## Supported Regions

| Region Code | Country | Amazon Domain |
|-------------|---------|---------------|
| US | United States | amazon.com |
| UK | United Kingdom | amazon.co.uk |
| DE | Germany | amazon.de |
| FR | France | amazon.fr |
| JP | Japan | amazon.co.jp |
| CA | Canada | amazon.ca |
| AU | Australia | amazon.com.au |

## Rate Limiting

The API implements rate limiting to prevent abuse:

- **Limit:** 100 requests per 15 minutes per IP address
- **Header:** `X-RateLimit-Remaining` shows remaining requests
- **Response:** `429 Too Many Requests` when limit exceeded

**Rate Limit Response:**
```json
{
  "error": "Too Many Requests",
  "message": "Rate limit exceeded. Please try again later."
}
```

## Error Codes

| Status Code | Error Type | Description |
|-------------|------------|-------------|
| 400 | Bad Request | Invalid request parameters |
| 401 | Unauthorized | Missing or invalid API key |
| 404 | Not Found | Resource not found |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error occurred |
| 503 | Service Unavailable | Service temporarily unavailable |
| 504 | Gateway Timeout | Request timeout |

## Best Practices

### 1. Session Management

- Generate a unique session ID for each user
- Reuse session IDs for conversation context
- Clear sessions when conversation ends

```javascript
import { v4 as uuidv4 } from 'uuid';

const sessionId = uuidv4();
```

### 2. Error Handling

Always handle API errors gracefully:

```javascript
try {
  const response = await sendMessage({ message, sessionId, region });
  // Handle success
} catch (error) {
  if (error.response?.status === 429) {
    // Handle rate limit
  } else if (error.response?.status === 401) {
    // Handle authentication error
  } else {
    // Handle other errors
  }
}
```

### 3. Caching

The agent caches responses for improved performance. Identical queries with the same region will return cached results (indicated by `cached: true`).

### 4. Input Validation

Validate input before sending:

```javascript
function validateMessage(message) {
  if (!message || typeof message !== 'string') {
    throw new Error('Message must be a string');
  }
  if (message.length === 0) {
    throw new Error('Message cannot be empty');
  }
  if (message.length > 1000) {
    throw new Error('Message too long (max 1000 characters)');
  }
  return true;
}
```

### 5. Region Selection

Specify a region when the query is region-specific:

```javascript
// Region-specific query
sendMessage({
  message: "What's the return policy?",
  region: "DE",  // Specify region
  sessionId
});

// General query (defaults to US)
sendMessage({
  message: "How do returns work?",
  sessionId
});
```

## Code Examples

### JavaScript/Node.js

```javascript
const axios = require('axios');

const API_ENDPOINT = 'https://your-agentcore-endpoint/agents/returns-refunds-agent/api';
const API_KEY = 'your-api-key';

async function sendMessage(message, region, sessionId) {
  try {
    const response = await axios.post(`${API_ENDPOINT}/chat`, {
      message,
      region,
      sessionId
    }, {
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY
      }
    });
    
    return response.data;
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
    throw error;
  }
}

// Usage
const result = await sendMessage(
  'How long do I have to return an item?',
  'US',
  'session-123'
);

console.log(result.response);
```

### Python

```python
import requests

API_ENDPOINT = 'https://your-agentcore-endpoint/agents/returns-refunds-agent/api'
API_KEY = 'your-api-key'

def send_message(message, region=None, session_id=None):
    headers = {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY
    }
    
    data = {
        'message': message,
        'region': region,
        'sessionId': session_id
    }
    
    response = requests.post(f'{API_ENDPOINT}/chat', json=data, headers=headers)
    response.raise_for_status()
    
    return response.json()

# Usage
result = send_message(
    'How long do I have to return an item?',
    region='US',
    session_id='session-123'
)

print(result['response'])
```

### cURL

```bash
# Send a chat message
curl -X POST https://your-agentcore-endpoint/agents/returns-refunds-agent/api/chat \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key" \
  -d '{
    "message": "How long do I have to return an item?",
    "region": "US",
    "sessionId": "session-123"
  }'

# Get session information
curl -H "X-API-Key: your-api-key" \
  https://your-agentcore-endpoint/agents/returns-refunds-agent/api/session/session-123

# Health check
curl https://your-agentcore-endpoint/agents/returns-refunds-agent/health
```

## Webhook Integration (Future)

Future versions may support webhooks for asynchronous responses:

```json
POST /api/chat
{
  "message": "How do I return an item?",
  "webhook": "https://your-app.com/webhook",
  "sessionId": "session-123"
}
```

## GraphQL Support (Future)

Future versions may provide a GraphQL API:

```graphql
query {
  chat(message: "How long to return?", region: "US") {
    response
    confidence
    sources {
      region
      url
    }
  }
}
```

## Support

For API issues or questions:
- Check the [deployment documentation](DEPLOYMENT.md)
- Review the [architecture documentation](ARCHITECTURE.md)
- See the main [README](../README.md)
