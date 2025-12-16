# Deployment Guide

This guide covers the deployment of both the backend Strands agent to AgentCore and the frontend React application to AWS CloudFront.

## Prerequisites

### General Requirements
- Node.js 18.x or higher
- npm 9.x or higher
- AWS CLI configured with appropriate credentials
- Git

### Backend Requirements
- AgentCore account and API key
- AgentCore CLI installed

### Frontend Requirements
- AWS S3 bucket (will be created if doesn't exist)
- AWS CloudFront distribution (optional)

## Backend Deployment

### Step 1: Environment Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Copy the environment template:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```bash
# AgentCore Configuration
AGENTCORE_ENDPOINT=https://your-agentcore-instance.example.com
AGENTCORE_API_KEY=your-api-key-here
AGENTCORE_AGENT_ID=returns-refunds-agent

# Server Configuration
PORT=3000
NODE_ENV=production

# API Configuration
API_RATE_LIMIT=100
API_RATE_WINDOW=900000

# Cache Configuration
CACHE_TTL=3600
ENABLE_CACHE=true
```

### Step 2: Run Tests (Optional)

```bash
npm test
```

### Step 3: Deploy to AgentCore

```bash
npm run deploy
```

This will:
1. Validate environment configuration
2. Run tests (if not skipped)
3. Build the deployment package
4. Upload to AgentCore
5. Register the agent
6. Start agent instances
7. Verify deployment

To skip tests during deployment:
```bash
npm run deploy -- --skip-tests
```

### Step 4: Verify Backend Deployment

Test the health endpoint:
```bash
curl https://your-agentcore-endpoint/agents/returns-refunds-agent/health
```

Expected response:
```json
{
  "status": "healthy",
  "service": "returns-refunds-agent",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "agentcore": {
    "connected": true,
    "endpoint": "https://your-agentcore-endpoint"
  }
}
```

Test the info endpoint:
```bash
curl https://your-agentcore-endpoint/agents/returns-refunds-agent/api/info
```

### Step 5: Test the Agent

Send a test query:
```bash
curl -X POST https://your-agentcore-endpoint/agents/returns-refunds-agent/api/chat \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key" \
  -d '{
    "message": "How long do I have to return an item?",
    "region": "US",
    "sessionId": "test-session-123"
  }'
```

## Frontend Deployment

### Step 1: Environment Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Copy the environment template:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```bash
# Backend API Configuration
REACT_APP_API_ENDPOINT=https://your-agentcore-endpoint/agents/returns-refunds-agent/api
REACT_APP_API_KEY=your-api-key-here

# Application Configuration
REACT_APP_NAME=Returns & Refunds Assistant
REACT_APP_VERSION=1.0.0

# Feature Flags
REACT_APP_ENABLE_REGION_SELECTOR=true
REACT_APP_ENABLE_HISTORY=true
REACT_APP_MAX_HISTORY_ITEMS=50
```

### Step 2: Build the Application

```bash
npm run build
```

This creates an optimized production build in the `build/` directory.

### Step 3: Deploy to AWS

#### Option A: Automated Deployment Script

Set environment variables:
```bash
export S3_BUCKET=returns-refunds-chatbot-ui
export CLOUDFRONT_DISTRIBUTION_ID=your-distribution-id  # Optional
```

Run the deployment script:
```bash
npm run deploy
```

This will:
1. Validate AWS credentials
2. Create S3 bucket (if doesn't exist)
3. Upload build files to S3
4. Invalidate CloudFront cache (if distribution ID provided)
5. Display deployment URLs

#### Option B: Manual Deployment

1. Create S3 bucket (if doesn't exist):
```bash
aws s3 mb s3://returns-refunds-chatbot-ui
```

2. Configure bucket for static website hosting:
```bash
aws s3 website s3://returns-refunds-chatbot-ui \
  --index-document index.html \
  --error-document index.html
```

3. Upload files to S3:
```bash
# Upload static assets with long cache
aws s3 sync build/ s3://returns-refunds-chatbot-ui \
  --delete \
  --cache-control "max-age=31536000" \
  --exclude "index.html" \
  --exclude "*.json"

# Upload index.html with no-cache
aws s3 cp build/index.html s3://returns-refunds-chatbot-ui/index.html \
  --cache-control "no-cache"
```

4. (Optional) Create CloudFront distribution:
```bash
aws cloudfront create-distribution \
  --distribution-config file://cloudfront-config.json
```

5. (Optional) Invalidate CloudFront cache:
```bash
aws cloudfront create-invalidation \
  --distribution-id YOUR_DISTRIBUTION_ID \
  --paths "/*"
```

### Step 4: Verify Frontend Deployment

Access your application:
- S3 Website URL: `http://returns-refunds-chatbot-ui.s3-website-us-east-1.amazonaws.com`
- CloudFront URL: `https://your-distribution-id.cloudfront.net`

Test the application:
1. Open the URL in a browser
2. Select a region
3. Send a test query
4. Verify the response

## CloudFront Configuration

### Distribution Settings

Edit `cloudfront-config.json` with your settings:

```json
{
  "Origins": {
    "Items": [
      {
        "DomainName": "your-bucket-name.s3.amazonaws.com",
        "S3OriginConfig": {
          "OriginAccessIdentity": "origin-access-identity/cloudfront/YOUR_OAI_ID"
        }
      }
    ]
  }
}
```

### Custom Domain Setup

1. Request SSL certificate in ACM:
```bash
aws acm request-certificate \
  --domain-name chatbot.yourdomain.com \
  --validation-method DNS \
  --region us-east-1
```

2. Add domain to CloudFront aliases:
```json
{
  "Aliases": {
    "Quantity": 1,
    "Items": ["chatbot.yourdomain.com"]
  }
}
```

3. Update Route 53:
```bash
aws route53 change-resource-record-sets \
  --hosted-zone-id YOUR_ZONE_ID \
  --change-batch file://route53-changes.json
```

## CI/CD Integration

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: cd backend && npm ci
      - run: cd backend && npm test
      - run: cd backend && npm run deploy
        env:
          AGENTCORE_ENDPOINT: ${{ secrets.AGENTCORE_ENDPOINT }}
          AGENTCORE_API_KEY: ${{ secrets.AGENTCORE_API_KEY }}

  deploy-frontend:
    runs-on: ubuntu-latest
    needs: deploy-backend
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: cd frontend && npm ci
      - run: cd frontend && npm run build
      - run: cd frontend && npm run deploy
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          S3_BUCKET: ${{ secrets.S3_BUCKET }}
          CLOUDFRONT_DISTRIBUTION_ID: ${{ secrets.CLOUDFRONT_DISTRIBUTION_ID }}
```

## Rollback Procedures

### Backend Rollback

1. Access AgentCore dashboard
2. Navigate to agent deployments
3. Select previous version
4. Click "Rollback"

Or via CLI:
```bash
agentcore rollback returns-refunds-agent --version previous
```

### Frontend Rollback

1. Restore previous S3 version:
```bash
aws s3 sync s3://returns-refunds-chatbot-ui-backup/ s3://returns-refunds-chatbot-ui/
```

2. Invalidate CloudFront cache:
```bash
aws cloudfront create-invalidation \
  --distribution-id YOUR_DISTRIBUTION_ID \
  --paths "/*"
```

## Monitoring Deployment

### Backend Monitoring

Check agent logs:
```bash
agentcore logs returns-refunds-agent --follow
```

View metrics:
```bash
agentcore metrics returns-refunds-agent
```

### Frontend Monitoring

Check CloudFront statistics:
```bash
aws cloudfront get-distribution-statistics \
  --distribution-id YOUR_DISTRIBUTION_ID
```

View S3 bucket metrics:
```bash
aws cloudwatch get-metric-statistics \
  --namespace AWS/S3 \
  --metric-name NumberOfObjects \
  --dimensions Name=BucketName,Value=returns-refunds-chatbot-ui
```

## Troubleshooting

### Backend Issues

1. **Deployment fails with authentication error**
   - Verify AGENTCORE_API_KEY is correct
   - Check AgentCore endpoint URL

2. **Health check fails**
   - Check agent logs for errors
   - Verify port configuration
   - Ensure dependencies are installed

3. **Agent not responding**
   - Check AgentCore dashboard
   - Verify instance count > 0
   - Review error logs

### Frontend Issues

1. **Build fails**
   - Check Node.js version
   - Clear node_modules and reinstall
   - Verify all dependencies are installed

2. **API connection fails**
   - Verify REACT_APP_API_ENDPOINT is correct
   - Check CORS configuration
   - Ensure API key is valid

3. **CloudFront not serving latest version**
   - Create cache invalidation
   - Check TTL settings
   - Verify S3 upload completed

## Security Checklist

- [ ] Environment variables configured securely
- [ ] API keys rotated regularly
- [ ] HTTPS enforced on all endpoints
- [ ] CORS configured with specific origins (not wildcard in production)
- [ ] Rate limiting enabled
- [ ] Input validation implemented
- [ ] S3 bucket not publicly accessible
- [ ] CloudFront using signed URLs (if needed)
- [ ] Logs monitored for suspicious activity

## Post-Deployment Validation

1. Test all API endpoints
2. Verify region selection works
3. Check message sending and receiving
4. Test error handling
5. Validate session management
6. Check responsive design on mobile
7. Verify performance metrics
8. Test with different browsers
9. Check CloudWatch logs
10. Monitor initial traffic

## Support

For deployment issues:
- Backend: Check AgentCore documentation
- Frontend: Review AWS CloudFront documentation
- General: See project README.md
