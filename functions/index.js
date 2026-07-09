const { onRequest } = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");

// This is the "Cloud version" of your server.js
exports.analyzeTrades = onRequest({ cors: true }, async (req, res) => {
    // 1. Check if the user sent data
    const trades = req.body.trades;
    if (!trades) {
        return res.status(400).send("No trade data provided.");
    }

    try {
        // 2. This is where your AI logic lives. 
        // For now, we return a success message to test the connection.
        // We will plug in your specific AI API Key in the next step.
        const summary = `TitanLog AI has analyzed ${trades.length} trades. Your edge is consistent.`;
        
        res.json({ analysis: summary });
    } catch (error) {
        logger.error("AI Error:", error);
        res.status(500).send("AI Analysis failed.");
    }
});