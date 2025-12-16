# Agentic Chatbot - Returns & Refunds Assistant

This project implements an intelligent chatbot that answers questions about Returns & Refunds policies on Amazon.com across different global regions.

## Architecture Overview

The solution consists of two main components:

### Backend - Strands Agent
- Deployed to AgentCore
- Capable of accessing and processing Returns & Refunds policies from localized Amazon.com websites
- Processes user queries and provides accurate responses based on collected policy data
- Built using the Strands agent framework

### Frontend - React.js Chat Interface
- Modern, responsive chat interface
- Deployed to AWS CloudFront
- Connects to the Strands agent backend via API
- Displays region-specific Returns & Refunds information

## Project Structure

```
AgenticChatbot/
├── backend/                 # Strands Agent Implementation
│   ├── src/                # Agent source code
│   ├── config/             # AgentCore configuration
│   └── tests/              # Backend tests
├── frontend/               # React.js Application
│   ├── src/                # React application source
│   ├── public/             # Static assets
│   └── build/              # Production build (generated)
└── docs/                   # Documentation
```

## Getting Started

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure AgentCore credentials:
   ```bash
   # Set your AgentCore configuration
   export AGENTCORE_ENDPOINT=<your-agentcore-endpoint>
   export AGENTCORE_API_KEY=<your-api-key>
   ```

4. Deploy to AgentCore:
   ```bash
   npm run deploy
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure backend endpoint:
   ```bash
   # Update .env with your backend API endpoint
   echo "REACT_APP_API_ENDPOINT=<your-backend-endpoint>" > .env
   ```

4. Run locally:
   ```bash
   npm start
   ```

5. Build for production:
   ```bash
   npm run build
   ```

6. Deploy to CloudFront:
   ```bash
   aws s3 sync build/ s3://<your-bucket>/
   aws cloudfront create-invalidation --distribution-id <your-distribution-id> --paths "/*"
   ```

## Features

### Backend Capabilities
- Multi-region Returns & Refunds policy retrieval
- Natural language query processing
- Context-aware responses
- Caching for improved performance
- Error handling and fallback mechanisms

### Frontend Features
- Real-time chat interface
- Message history
- Loading indicators
- Error handling
- Responsive design
- Region selector for targeted queries

## API Integration

The frontend communicates with the backend through a REST API:

- **Endpoint**: `/api/chat`
- **Method**: POST
- **Request Body**:
  ```json
  {
    "message": "How do I return a product purchased in the EU?",
    "region": "EU",
    "sessionId": "unique-session-id"
  }
  ```
- **Response**:
  ```json
  {
    "response": "To return a product in the EU...",
    "sources": ["https://amazon.de/returns", "https://amazon.fr/returns"],
    "confidence": 0.95
  }
  ```

## Development

### Backend Development
```bash
cd backend
npm run dev        # Start in development mode
npm test          # Run tests
npm run lint      # Lint code
```

### Frontend Development
```bash
cd frontend
npm start         # Start development server
npm test          # Run tests
npm run build     # Create production build
```

## Deployment

### Backend Deployment to AgentCore
The backend uses AgentCore-specific deployment configuration:
- See `backend/config/agentcore.yaml` for deployment settings
- Use `backend/scripts/deploy.sh` for automated deployment

### Frontend Deployment to CloudFront
The frontend is deployed as a static site:
- Build artifacts are stored in S3
- CloudFront serves the content globally
- See `frontend/cloudfront-config.json` for CDN settings

## Testing

### Backend Testing
- Unit tests for agent logic
- Integration tests for policy retrieval
- Mock responses for development

### Frontend Testing
- Component unit tests
- Integration tests for API communication
- End-to-end tests for user flows

## Security Considerations

- API keys are stored securely in environment variables
- CORS is properly configured
- Input validation on both frontend and backend
- Rate limiting implemented
- No sensitive data cached on client-side

## Monitoring and Logging

- Backend logs are sent to AgentCore monitoring
- Frontend errors tracked via CloudWatch
- Performance metrics collected

## Support

For questions or issues, please refer to the documentation in the `docs/` directory or contact the development team.
