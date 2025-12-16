# Quick Start Guide

Get the Returns & Refunds Agentic Chatbot up and running in minutes!

## Prerequisites

- Node.js 18.x or higher
- npm 9.x or higher
- AWS CLI configured (for frontend deployment)
- AgentCore account (for backend deployment)

## Backend Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your AgentCore credentials
```

### 3. Run Locally

```bash
npm start
```

The backend will start on `http://localhost:3000`

### 4. Test the API

```bash
# Health check
curl http://localhost:3000/health

# Send a test message
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "How long do I have to return an item?",
    "region": "US",
    "sessionId": "test-123"
  }'
```

### 5. Deploy to AgentCore

```bash
npm run deploy
```

## Frontend Quick Start

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your backend API endpoint
```

Example `.env`:
```
REACT_APP_API_ENDPOINT=http://localhost:3000/api
```

### 3. Run Locally

```bash
npm start
```

The application will open at `http://localhost:3001`

### 4. Build for Production

```bash
npm run build
```

### 5. Deploy to CloudFront

```bash
export S3_BUCKET=your-bucket-name
export CLOUDFRONT_DISTRIBUTION_ID=your-distribution-id  # Optional
npm run deploy
```

## Testing the Complete System

### 1. Start Backend

Terminal 1:
```bash
cd backend
npm start
```

### 2. Start Frontend

Terminal 2:
```bash
cd frontend
npm start
```

### 3. Open Browser

Navigate to `http://localhost:3001`

### 4. Try These Queries

- "How long do I have to return an item?"
- "What is the return process in the UK?"
- "Do I have to pay for return shipping?"
- "What condition must the item be in?"
- "How do I get a refund?"

## Project Structure

```
AgenticChatbot/
├── backend/              # Strands Agent
│   ├── src/             # Source code
│   ├── config/          # Configuration
│   ├── tests/           # Tests
│   └── scripts/         # Deployment scripts
├── frontend/            # React Application
│   ├── src/            # Source code
│   │   ├── components/ # React components
│   │   ├── services/   # API services
│   │   ├── styles/     # CSS styles
│   │   └── utils/      # Utilities
│   └── public/         # Static assets
└── docs/               # Documentation
    ├── ARCHITECTURE.md # Architecture guide
    ├── DEPLOYMENT.md   # Deployment guide
    └── API.md          # API documentation
```

## Common Commands

### Backend

```bash
npm start           # Start development server
npm run dev         # Start with auto-reload
npm test           # Run tests
npm run lint       # Lint code
npm run deploy     # Deploy to AgentCore
```

### Frontend

```bash
npm start          # Start development server
npm run build      # Build for production
npm test          # Run tests
npm run deploy    # Deploy to CloudFront
```

## Troubleshooting

### Backend Issues

**Port already in use:**
```bash
# Change PORT in .env
PORT=3001
```

**AgentCore connection fails:**
- Verify AGENTCORE_ENDPOINT in .env
- Check AGENTCORE_API_KEY is correct

### Frontend Issues

**Cannot connect to backend:**
- Ensure backend is running
- Check REACT_APP_API_ENDPOINT in .env
- Verify CORS is configured

**Build fails:**
```bash
# Clear cache and rebuild
rm -rf node_modules build
npm install
npm run build
```

## Next Steps

1. **Customize the Agent**: Modify intent detection in `backend/src/nlpProcessor.js`
2. **Add New Regions**: Update region configurations in `backend/src/policyRetriever.js`
3. **Style the UI**: Customize CSS files in `frontend/src/styles/`
4. **Add Features**: Extend functionality with new components
5. **Deploy to Production**: Follow the [Deployment Guide](docs/DEPLOYMENT.md)

## Development Tips

### Hot Reload

Backend:
```bash
npm install -g nodemon
nodemon src/index.js
```

Frontend:
```bash
# Automatically enabled with npm start
```

### Debug Mode

Backend:
```bash
NODE_ENV=development npm start
```

Frontend:
```bash
# Set in .env
REACT_APP_DEBUG=true
```

### View Logs

Backend console will show:
- Request logs
- Query processing
- Cache hits/misses
- Errors

Frontend console will show:
- API calls
- Component renders
- Errors

## Quick Architecture Overview

```
User Browser
    ↓
React Frontend (Port 3001)
    ↓ API Calls
Strands Agent (Port 3000)
    ↓
Policy Retrieval & Processing
```

## Key Features

✅ Multi-region support (US, UK, DE, FR, JP, CA, AU)  
✅ Natural language understanding  
✅ Context-aware conversations  
✅ Response caching for performance  
✅ Session management  
✅ Source attribution  
✅ Confidence scoring  
✅ Responsive UI  
✅ Real-time chat interface  

## Support

- 📖 [Full Documentation](README.md)
- 🏗️ [Architecture Guide](docs/ARCHITECTURE.md)
- 🚀 [Deployment Guide](docs/DEPLOYMENT.md)
- 📡 [API Reference](docs/API.md)

## Happy Building! 🎉

You now have a fully functional agentic chatbot for Returns & Refunds queries!
