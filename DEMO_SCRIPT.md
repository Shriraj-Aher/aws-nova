# Nova Studio - Demo Script

**Intro**: 
"Welcome to AWS Nova Studio, the AI-powered command center for your AWS cloud."

**Step 1: Connection**
- Open the landing page.
- "We start by strictly connecting via a secure, read-only IAM role. No permanent keys are stored."
- Enter Role ARN: `arn:aws:iam::123456789012:role/NovaReadOnly` (or use demo mode).
- Click **Connect**.

**Step 2: Dashboard**
- "Instantly, Nova Studio fetches live cost and resource data."
- Point out:
  - "Total Monthly Spend" (Real data from Cost Explorer).
  - "Top Services" (Visual breakdown).
  - "Resource Counts" (EC2, RDS).

**Step 3: Nova Chat (Reasoning)**
- Click **Nova Chat**.
- Type: *"Why is my EC2 bill so high this month?"*
- **Response**: "Nova Pro analyzes your breakdown. 'I see you have 12 active instances. 4 of them are `m5.xlarge` which serves high traffic...'"
- "Notice how Nova Pro understands the specific context of *my* account, not just generic advice."

**Step 4: Architecture Generation (Nova Canvas)**
- Type: *"Generate a diagram for a serverless microservices architecture."*
- **Wait**: "Nova Canvas is now generating a visual representation..."
- **Result**: Display the generated image.
- "This isn't a pre-baked image. Nova Canvas created this diagram on the fly based on my prompt."

**Closing**:
- "This fully functional MVP demonstrates how Amazon Nova models can transform cloud operations—from text-based reasoning to visual architecture design—all within a simple React interface backed by AWS Serverless."
