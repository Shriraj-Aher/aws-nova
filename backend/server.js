require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// Import Lambda Handlers
const connectHandler = require('./lambdas/user-connection/index').handler;
const dashboardHandler = require('./lambdas/dashboard-data/index').handler;
const chatHandler = require('./lambdas/chat-agent/index').handler;

// Helper to wrap Lambda handler
const wrapLambda = (handler) => async (req, res) => {
    try {
        const event = {
            body: JSON.stringify(req.body),
            headers: req.headers,
            httpMethod: req.method,
            path: req.path,
        };

        const context = {}; // Mock context if needed

        const result = await handler(event, context);

        // Handle Lambda Proxy Integration response
        if (result.statusCode) {
            res.status(result.statusCode);
        }

        if (result.headers) {
            Object.keys(result.headers).forEach(key => {
                res.setHeader(key, result.headers[key]);
            });
        }

        // Parse body if it's stringified JSON (common in Lambda proxy)
        let body = result.body;
        try {
            if (typeof body === 'string') {
                // check if looks like json
                if (body.trim().startsWith('{') || body.trim().startsWith('[')) {
                    // body = JSON.parse(body); // Express res.send handles objects, or res.send string. 
                    // Actually res.send(body) is fine if content-type is set or express handles it.
                    // But usually lambda returns stringified body.
                }
            }
        } catch (e) { }

        res.send(body);

    } catch (error) {
        console.error("Lambda Wrapper Error:", error);
        res.status(500).json({ error: error.message });
    }
};

// Routes
app.post('/connect', wrapLambda(connectHandler));
app.post('/dashboard', wrapLambda(dashboardHandler));
app.post('/chat', wrapLambda(chatHandler));

app.listen(PORT, () => {
    console.log(`Local Backend running on http://localhost:${PORT}`);
    console.log("Ready to handle requests from Frontend");
});
