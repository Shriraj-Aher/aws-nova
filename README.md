# AWS Nova Studio MVP

**"Your AI-Powered AWS Command Center"**

Built for the **AWS Nova AI Hackathon**. A simple, secure SaaS dashboard to visualize AWS costs/resources and chat with Nova AI for architecture insights.

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, AWS Amplify
- **Backend**: AWS Lambda (Node.js), API Gateway, DynamoDB
- **AI**: Amazon Bedrock (Nova Pro, Nova Canvas)
- **Security**: AWS STS (AssumeRole)

## Project Structure
```
/novastudio-mvp
  /frontend          # Vite React Application
  /backend           # Lambda Functions
  /deploy_backend.sh # Helper script to zip lambdas
```

## 🚀 Deployment Guide

### Prerequisites
1. AWS Account with Admin access
2. Node.js 20.x installed
3. AWS CLI configured (`aws configure`)
4. **Bedrock Model Access**: Ensure `amazon.nova-pro-v1:0` and `amazon.nova-canvas-v1:0` are enabled in `us-east-1` (or your region).

### Step 1: Backend Setup
1. Navigate to backend:
   ```bash
   cd backend
   npm install
   ```
2. **Run Locally** (New!):
   ```bash
   npm run dev
   ```
   This starts a local server on `http://localhost:3000`.

### Step 2: Frontend Setup
1. Navigate to frontend:
   ```bash
   cd frontend
   npm install
   ```
2. Run Locally:
   ```bash
   npm run dev
   ```
   This starts Vite on `http://localhost:5173`.

## 🛠 Usage (Demo Flow)
1. **Ensure Backend is Running**: Open a terminal and run `npm run dev` in `backend/`.
2. **Ensure Frontend is Running**: Open a terminal and run `npm run dev` in `frontend/`.
3. **Open App**: Go to `http://localhost:5173`.
4. **Login/Connect**:
   - Use the demo role ARN or just click Connect (Mock data will be used if no role provided).

## License
MIT
