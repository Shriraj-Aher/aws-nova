
const { BedrockRuntimeClient, ConverseCommand, InvokeModelCommand } = require("@aws-sdk/client-bedrock-runtime");
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, PutCommand } = require("@aws-sdk/lib-dynamodb");
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const bedrock = new BedrockRuntimeClient({ region: process.env.AWS_REGION });
const ddbClient = new DynamoDBClient({ region: process.env.AWS_REGION });
const docClient = DynamoDBDocumentClient.from(ddbClient);
const s3Client = new S3Client({ region: process.env.AWS_REGION });

const TABLE_NAME_CHAT = process.env.TABLE_NAME_CHAT || "NovaStudioChat";
const BUCKET_NAME_DIAGRAMS = process.env.BUCKET_NAME_DIAGRAMS;

exports.handler = async (event) => {
    console.log("Event:", JSON.stringify(event));

    try {
        const body = JSON.parse(event.body || "{}");
        // For MVP, userId is hardcoded or comes from valid session. 
        // We'll use a simple "demo-user" if not provided.
        const userId = body.userId || "demo-user";
        const { message, history = [], context } = body;

        // 1. Detect if user wants a diagram
        const isDiagramRequest = /diagram|architecture|draw|visualize/i.test(message);

        let responseText = "";
        let diagramUrl = null;

        if (isDiagramRequest) {
            // Nova Canvas Flow
            console.log("Generating Diagram with Nova Canvas...");

            // First, get an image description from Nova Pro if needed, but for MVP let's try direct prompt
            const diagramPrompt = `Generate a high-quality software architecture diagram for: ${message}. White background, clear labels.`;

            const canvasInput = {
                taskType: "TEXT_IMAGE",
                textToImageParams: {
                    text: diagramPrompt,
                    negativeText: "blur, low quality, distortion, dark background"
                },
                imageGenerationConfig: {
                    numberOfImages: 1,
                    height: 512,
                    width: 512,
                    cfgScale: 8.0,
                    seed: Math.floor(Math.random() * 2147483647)
                }
            };

            const canvasCommand = new InvokeModelCommand({
                modelId: "amazon.nova-canvas-v1:0", // Verify model ID in your region
                contentType: "application/json",
                accept: "application/json",
                body: JSON.stringify(canvasInput)
            });

            const canvasResponse = await bedrock.send(canvasCommand);
            const canvasBody = JSON.parse(new TextDecoder().decode(canvasResponse.body));

            // Nova Canvas returns base64 image
            if (canvasBody.images && canvasBody.images.length > 0) {
                const base64Image = canvasBody.images[0];
                const buffer = Buffer.from(base64Image, 'base64');
                const key = `diagrams/${userId}/${Date.now()}.png`;

                // Upload to S3
                await s3Client.send(new PutObjectCommand({
                    Bucket: BUCKET_NAME_DIAGRAMS,
                    Key: key,
                    Body: buffer,
                    ContentType: "image/png"
                }));

                // In a real app we'd use CloudFront. For MVP, we can construct a public URL if bucket is public (not recommended)
                // or just return the key and have frontend fetch presigned, OR simply return base64 for immediate display.
                // Let's return base64 for simplest MVP speed (no S3 read needed by frontend).
                // But also save to S3 for history.

                diagramUrl = `data:image/png;base64,${base64Image}`;
                responseText = "I've generated an architecture diagram based on your request. See below.";
            } else {
                responseText = "I tried to generate a diagram but something went wrong.";
            }

        }

        // If not a diagram request OR if diagram generation happened, we might still want text context.
        // If it was purely a diagram request, responseText is set.
        // If normal chat, we use Nova Pro.
        if (!isDiagramRequest) {
            const systemPrompt = `You are Nova Studio Assistant, an expert AWS architect.
             Context: ${JSON.stringify(context || {})}
             
             Answer the user's question about their AWS environment.
             Be concise, professional, and helpful. Use Markdown.
             `;

            const converseCommand = new ConverseCommand({
                modelId: "amazon.nova-pro-v1:0",
                messages: [
                    ...history,
                    { role: "user", content: [{ text: message }] }
                ],
                system: [{ text: systemPrompt }],
                inferenceConfig: { maxTokens: 1000, temperature: 0.7 }
            });

            const novaResponse = await bedrock.send(converseCommand);
            responseText = novaResponse.output.message.content[0].text;
        }

        // 3. Store in DynamoDB
        const timestamp = Date.now();
        await docClient.send(new PutCommand({
            TableName: TABLE_NAME_CHAT,
            Item: {
                userId: userId,
                timestamp: timestamp,
                userMessage: message,
                botResponse: responseText,
                hasDiagram: !!diagramUrl
            }
        }));

        return {
            statusCode: 200,
            headers: {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Headers": "Content-Type",
                "Access-Control-Allow-Methods": "OPTIONS,POST"
            },
            body: JSON.stringify({
                response: responseText,
                diagramUrl: diagramUrl
            })
        };

    } catch (error) {
        console.error("Error:", error);
        return {
            statusCode: 500,
            headers: { "Access-Control-Allow-Origin": "*" },
            body: JSON.stringify({ error: error.message, stack: error.stack })
        };
    }
};
