# AWS Nova Studio - Deployment Guide

## Prerequisites
- AWS CLI installed and configured
- Node.js 18+ installed
- AWS SAM CLI installed (`brew install aws-sam-cli`)
- Amazon Bedrock Model Access enabled for:
  - `amazon.nova-pro-v1:0`
  - `amazon.nova-canvas-v1:0`

## 1. Backend Deployment

1. **Navigate to project root:**
   ```bash
   cd novastudio-mvp
   ```

2. **Install Lambda Dependencies:**
   ```bash
   cd backend/lambdas/dashboard-data && npm install
   cd ../chat-agent && npm install
   cd ../../.. 
   ```

3. **Build with SAM:**
   ```bash
   sam build
   ```

4. **Deploy:**
   ```bash
   sam deploy --guided
   ```
   - **Stack Name**: `novastudio-mvp`
   - **Region**: `us-east-1` (or your preferred region with Bedrock support)
   - **Confirm changes**: `y`
   - **Allow SAM CLI IAM role creation**: `y`
   - **DashboardFunction has no authentication**: `y` (for MVP)
   - **ChatFunction has no authentication**: `y` (for MVP)

5. **Note the Output:**
   After deployment, copy the `ApiUrl` from the outputs. It will look like:
   `https://xyz123.execute-api.us-east-1.amazonaws.com`

## 2. Frontend Configuration

1. **Navigate to frontend:**
   ```bash
   cd frontend
   ```

2. **Create/Update `.env.local`:**
   ```bash
   echo "VITE_API_URL=https://xyz123.execute-api.us-east-1.amazonaws.com" > .env.local
   ```
   (Replace the URL with your actual API Gateway URL)

3. **Install Dependencies:**
   ```bash
   npm install
   ```

4. **Run Locally:**
   ```bash
   npm run dev
   ```

## 3. Usage

1. Open the local frontend URL (e.g., `http://localhost:5173`).
2. Enter a **Read-Only IAM Role ARN** from your AWS account to see real data.
   - *Tip: Create a role with `ReadOnlyAccess` policy and trust the AWS account user you are running locally, or keys used by Lambda.* 
   - *Since Lambda uses its own role, for this MVP demo, simply grant the Lambda's role (created by SAM) permission to assume the target role, OR ensure the target role trusts the Lambda role ARN.*
   - **Simplest Demo Setup**: Give the Lambda execution role `AdministratorAccess` (NOT recommended for prod) or `ReadOnlyAccess` directly attached, and modify the code to use default credentials if no role ARN is passed, OR pass the role ARN of a role that trusts the Lambda role.

3. **Chat**:
   - Ask: "How much did I spend on EC2?"
   - Ask: "Generate a diagram for a high availability web app" -> See the Nova Canvas image.
