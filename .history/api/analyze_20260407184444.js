import clientPromise from '../lib/mongodb.js';

export default async function handler(req, res) {
    // Only allow POST requests (This prevents the 405 error)
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    try {
        const { trades } = req.body;
        const client = await clientPromise;
        const db = client.db("titanlog"); // Your MongoDB database name

        // 1. Save trades to MongoDB so you never lose them
        await db.collection("analysis_history").insertOne({
            timestamp: new Date(),
            tradeCount: trades.length,
            trades: trades
        });

        // 2. Simple AI Logic (Replace with your API Key logic later)
        const analysis = `TitanLog AI analyzed ${trades.length} trades. Your performance is stable. Check your Risk/Reward ratio on losing days.`;

        return res.status(200).json({ analysis });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ message: "Server Error" });
    }
}