#!/bin/bash
# Simple deployment script for AWS Nova Studio MVP Backend

set -e

echo "Deploying AWS Nova Studio Backend..."

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null
then
    echo "AWS CLI could not be found. Please install it."
    exit 1
fi

# Ensure checking backend directory
cd backend

# Install dependencies
echo "Installing Lambda dependencies..."
npm install --production

# Zip functions
echo "Zipping functions..."
mkdir -p dist

# 1. Chat Agent
zip -r dist/chat-agent.zip lambdas/chat-agent/index.js node_modules package.json
# 2. Dashboard Data
zip -r dist/dashboard-data.zip lambdas/dashboard-data/index.js node_modules package.json
# 3. User Connection
zip -r dist/user-connection.zip lambdas/user-connection/index.js node_modules package.json

echo "Functions zipped in backend/dist/"
echo "Please upload these zips to AWS Lambda manually or use the AWS CLI create-function commands below (customization required):"

echo "Example Create Function:"
echo "aws lambda create-function --function-name NovaChatAgent --runtime nodejs20.x --role YOUR_LAMBDA_ROLE_ARN --handler lambdas/chat-agent/index.handler --zip-file fileb://dist/chat-agent.zip"

cd ..
