#!/usr/bin/env node

/**
 * CloudFront Deployment Script
 * Deploys the React application to S3 and CloudFront
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const S3_BUCKET = process.env.S3_BUCKET || 'returns-refunds-chatbot-ui';
const CLOUDFRONT_DISTRIBUTION_ID = process.env.CLOUDFRONT_DISTRIBUTION_ID;
const BUILD_DIR = path.join(__dirname, '..', 'build');

console.log('🚀 Starting CloudFront deployment...\n');

// Check if build directory exists
function checkBuildDirectory() {
  console.log('✓ Checking build directory...');
  
  if (!fs.existsSync(BUILD_DIR)) {
    console.error('❌ Build directory not found. Run "npm run build" first.');
    process.exit(1);
  }
  
  console.log('  ✓ Build directory found\n');
}

// Validate AWS credentials
function validateAWSCredentials() {
  console.log('✓ Validating AWS credentials...');
  
  try {
    execSync('aws sts get-caller-identity', { stdio: 'ignore' });
    console.log('  ✓ AWS credentials validated\n');
  } catch (error) {
    console.error('❌ AWS credentials not configured. Run "aws configure" first.');
    process.exit(1);
  }
}

// Create S3 bucket if it doesn't exist
function ensureS3Bucket() {
  console.log('✓ Ensuring S3 bucket exists...');
  
  try {
    // Check if bucket exists
    execSync(`aws s3 ls s3://${S3_BUCKET}`, { stdio: 'ignore' });
    console.log(`  ✓ Bucket s3://${S3_BUCKET} exists\n`);
  } catch (error) {
    // Create bucket
    console.log(`  → Creating bucket s3://${S3_BUCKET}...`);
    try {
      execSync(`aws s3 mb s3://${S3_BUCKET}`, { stdio: 'inherit' });
      
      // Configure bucket for static website hosting
      execSync(`aws s3 website s3://${S3_BUCKET} --index-document index.html --error-document index.html`, { stdio: 'inherit' });
      
      console.log('  ✓ Bucket created and configured\n');
    } catch (createError) {
      console.error('❌ Failed to create S3 bucket:', createError.message);
      process.exit(1);
    }
  }
}

// Upload files to S3
function uploadToS3() {
  console.log('✓ Uploading files to S3...');
  
  try {
    execSync(
      `aws s3 sync ${BUILD_DIR} s3://${S3_BUCKET} --delete --cache-control "max-age=31536000" --exclude "index.html" --exclude "*.json"`,
      { stdio: 'inherit' }
    );
    
    // Upload index.html with no-cache
    execSync(
      `aws s3 cp ${path.join(BUILD_DIR, 'index.html')} s3://${S3_BUCKET}/index.html --cache-control "no-cache"`,
      { stdio: 'inherit' }
    );
    
    console.log('  ✓ Files uploaded successfully\n');
  } catch (error) {
    console.error('❌ Failed to upload files to S3:', error.message);
    process.exit(1);
  }
}

// Invalidate CloudFront cache
function invalidateCloudFront() {
  if (!CLOUDFRONT_DISTRIBUTION_ID) {
    console.log('⚠️  CloudFront distribution ID not set. Skipping cache invalidation.\n');
    return;
  }
  
  console.log('✓ Invalidating CloudFront cache...');
  
  try {
    const result = execSync(
      `aws cloudfront create-invalidation --distribution-id ${CLOUDFRONT_DISTRIBUTION_ID} --paths "/*"`,
      { encoding: 'utf-8' }
    );
    
    const invalidation = JSON.parse(result);
    console.log(`  ✓ Invalidation created: ${invalidation.Invalidation.Id}\n`);
  } catch (error) {
    console.error('❌ Failed to invalidate CloudFront cache:', error.message);
    process.exit(1);
  }
}

// Get deployment URLs
function getDeploymentURLs() {
  console.log('📋 Deployment Information:\n');
  
  console.log(`  S3 Bucket: s3://${S3_BUCKET}`);
  console.log(`  S3 Website URL: http://${S3_BUCKET}.s3-website-us-east-1.amazonaws.com`);
  
  if (CLOUDFRONT_DISTRIBUTION_ID) {
    try {
      const result = execSync(
        `aws cloudfront get-distribution --id ${CLOUDFRONT_DISTRIBUTION_ID} --query 'Distribution.DomainName' --output text`,
        { encoding: 'utf-8' }
      );
      console.log(`  CloudFront URL: https://${result.trim()}`);
    } catch (error) {
      console.log('  CloudFront URL: Not available');
    }
  }
  
  console.log();
}

// Main deployment flow
async function main() {
  try {
    checkBuildDirectory();
    validateAWSCredentials();
    ensureS3Bucket();
    uploadToS3();
    invalidateCloudFront();
    getDeploymentURLs();
    
    console.log('✅ Deployment completed successfully!\n');
    console.log('Next steps:');
    console.log('  1. Access your application using the URLs above');
    console.log('  2. Configure your custom domain (if applicable)');
    console.log('  3. Update REACT_APP_API_ENDPOINT to point to your backend\n');
  } catch (error) {
    console.error('❌ Deployment failed:', error.message);
    process.exit(1);
  }
}

// Run deployment
main();
