import clientPromise from '../lib/mongodb';

export default async function handler(req, res) {
    try {
        const client = await clientPromise;
        const db = client.db('titanlog');
        await db.command({ ping: 1 });
        
        res.json({
            status: 'OK',
            message: 'TITANLOG API is running!',
            database: 'connected',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({
            status: 'ERROR',
            message: 'Database connection failed',
            error: error.message
        });
    }
}
