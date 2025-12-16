# Architecture Documentation

## Overview

The Returns & Refunds Agentic Chatbot is a full-stack serverless application consisting of two main components:

1. **Backend**: Strands agent deployed to AgentCore
2. **Frontend**: React.js application deployed to AWS CloudFront

## System Architecture

```
┌─────────────┐
│   User      │
└──────┬──────┘
       │
       ▼
┌─────────────────────────┐
│   CloudFront (CDN)      │
│   - React.js App        │
│   - Static Assets       │
└──────────┬──────────────┘
           │
           │ HTTPS
           ▼
    ┌──────────────┐
    │  AgentCore   │
    │              │
    │ ┌──────────┐ │
    │ │  Strands │ │
    │ │  Agent   │ │
    │ └──────────┘ │
    └──────┬───────┘
           │
           ▼
┌─────────────────────────┐
│  Amazon.com Websites    │
│  - Policy Retrieval     │
│  - Multi-region Data    │
└─────────────────────────┘
```

## Backend Architecture

### Strands Agent Components

```
┌────────────────────────────────────────────┐
│            Agent Core (agent.js)           │
│  - Query Processing                        │
│  - Response Generation                     │
│  - Session Management                      │
└─────────┬──────────────────────────────────┘
          │
    ┌─────┼─────┬──────────┬──────────────┐
    │     │     │          │              │
    ▼     ▼     ▼          ▼              ▼
┌──────┐ ┌────┐ ┌────────┐ ┌───────────┐ ┌───────┐
│ NLP  │ │Pol-│ │Session │ │  Cache    │ │Middle-│
│Proc. │ │icy │ │Manager │ │           │ │ware   │
│      │ │Ret.│ │        │ │           │ │       │
└──────┘ └────┘ └────────┘ └───────────┘ └───────┘
```

### Key Modules

#### 1. Agent Core (`agent.js`)
- Main orchestrator
- Processes user queries
- Coordinates with other modules
- Generates responses

#### 2. NLP Processor (`nlpProcessor.js`)
- Intent detection
- Entity extraction
- Context analysis
- Sentiment detection

#### 3. Policy Retriever (`policyRetriever.js`)
- Fetches policy data from Amazon websites
- Multi-region support
- Data normalization
- Mock data for development

#### 4. Session Manager (`sessionManager.js`)
- User session tracking
- Conversation history
- Context management
- Session cleanup

#### 5. Cache (`cache.js`)
- Response caching
- TTL management
- Performance optimization

#### 6. Middleware (`middleware.js`)
- Request validation
- Error handling
- Rate limiting (via rate-limiter-flexible)

## Frontend Architecture

### React Component Hierarchy

```
App
├── Header
│   └── New Chat Button
├── Sidebar
│   ├── RegionSelector
│   └── InfoSection
└── ChatInterface
    ├── MessageList
    │   ├── Message (multiple)
    │   └── LoadingIndicator
    └── MessageInput
```

### Component Responsibilities

#### 1. App Component
- Root component
- Session initialization
- State management for region selection
- Layout structure

#### 2. Header Component
- Application branding
- New chat functionality
- User actions

#### 3. RegionSelector Component
- Region selection UI
- Visual feedback for selected region
- Region metadata display

#### 4. ChatInterface Component
- Main chat container
- Message state management
- API communication
- Error handling

#### 5. MessageList Component
- Message rendering
- Auto-scrolling
- Loading state display

#### 6. Message Component
- Individual message rendering
- Role-based styling
- Metadata display (confidence, sources, regions)

#### 7. MessageInput Component
- User input handling
- Suggested questions
- Character counter
- Submit handling

#### 8. LoadingIndicator Component
- Typing animation
- Loading state visualization

## Data Flow

### User Query Flow

```
1. User types message
   ↓
2. MessageInput captures input
   ↓
3. ChatInterface sends to API
   ↓
4. Backend API receives request
   ↓
5. Middleware validates request
   ↓
6. Agent processes query
   ├── NLP analyzes intent
   ├── Policy Retriever fetches data
   └── Cache checks for existing response
   ↓
7. Response generated
   ↓
8. Session updated
   ↓
9. Response sent to frontend
   ↓
10. ChatInterface updates messages
    ↓
11. MessageList renders new message
```

## Integration Points

### Frontend ↔ Backend

#### API Endpoints

1. **POST /api/chat**
   - Sends user messages
   - Receives agent responses

2. **GET /api/info**
   - Retrieves agent capabilities
   - Gets supported regions

3. **GET /api/session/:sessionId**
   - Fetches session data
   - Retrieves conversation history

4. **DELETE /api/session/:sessionId**
   - Clears session
   - Resets conversation

5. **GET /health**
   - Health check
   - Service status

### Backend ↔ AgentCore

- Deployment through AgentCore CLI
- Configuration via `agentcore.yaml`
- Health monitoring
- Metrics collection

### Frontend ↔ CloudFront

- Static asset delivery
- Global CDN distribution
- SSL/TLS termination
- Caching strategy

## Security Architecture

### Backend Security

1. **API Key Authentication**
   - X-API-Key header
   - Environment variable configuration

2. **Rate Limiting**
   - 100 requests per 15 minutes per IP
   - Configurable limits

3. **Input Validation**
   - Message length limits (1000 chars)
   - Region validation
   - XSS prevention

4. **CORS Configuration**
   - Whitelist origins
   - Secure headers

5. **Helmet.js**
   - Security headers
   - XSS protection
   - Content Security Policy

### Frontend Security

1. **HTTPS Only**
   - CloudFront enforces HTTPS
   - Secure communication

2. **Environment Variables**
   - No hardcoded secrets
   - Build-time injection

3. **Input Sanitization**
   - Client-side validation
   - XSS prevention

## Scalability Considerations

### Backend Scalability

1. **Horizontal Scaling**
   - AgentCore auto-scaling
   - Multiple instances
   - Load balancing

2. **Caching Strategy**
   - Response caching
   - Reduced API calls
   - Faster response times

3. **Session Management**
   - In-memory for development
   - Redis/DynamoDB for production
   - Session cleanup

### Frontend Scalability

1. **CloudFront CDN**
   - Global distribution
   - Edge caching
   - Low latency

2. **Code Splitting**
   - Lazy loading
   - Optimized bundles

3. **Asset Optimization**
   - Minification
   - Compression
   - Cache headers

## Monitoring and Observability

### Backend Monitoring

- Health check endpoint
- Request/response logging
- Error tracking
- Performance metrics (response time, cache hit rate)

### Frontend Monitoring

- Error boundaries
- Client-side logging
- Performance metrics
- User analytics (optional)

## Deployment Architecture

### Backend Deployment

```
Local Development
    ↓
npm run deploy
    ↓
Build Package
    ↓
Upload to AgentCore
    ↓
Agent Registration
    ↓
Start Instances
    ↓
Health Check
```

### Frontend Deployment

```
Local Development
    ↓
npm run build
    ↓
Create Production Build
    ↓
Upload to S3
    ↓
Configure CloudFront
    ↓
Cache Invalidation
    ↓
Live Application
```

## Performance Optimization

### Backend

1. **Response Caching**: Reduces redundant processing
2. **Session Pooling**: Efficient memory usage
3. **Async Operations**: Non-blocking I/O
4. **Connection Pooling**: Reuse HTTP connections

### Frontend

1. **Code Splitting**: Smaller initial bundle
2. **Lazy Loading**: Load components on demand
3. **Memoization**: Cache component renders
4. **Debouncing**: Optimize input handling

## Disaster Recovery

### Backend

- Multi-instance deployment
- Automatic failover
- Health-based routing
- Session persistence (production)

### Frontend

- Multi-region CloudFront
- S3 versioning
- Backup distributions
- Quick rollback capability

## Future Enhancements

1. **WebSocket Support**: Real-time communication
2. **Voice Input**: Speech-to-text integration
3. **Multi-language Support**: Localization
4. **Advanced Analytics**: User behavior tracking
5. **A/B Testing**: Feature experimentation
6. **Personalization**: User preference learning
