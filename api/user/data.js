import clientPromise from '../../lib/mongodb';
import jwt from 'jsonwebtoken';

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'titanlog-secret-key');
        
        const client = await clientPromise;
        const db = client.db('titanlog');
        const users = db.collection('users');
        
        if (req.method === 'GET') {
            const user = await users.findOne({ id: decoded.userId });
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }
            res.json({ data: user.tradeData });
        } else if (req.method === 'POST') {
            const { tradeData } = req.body;
            await users.updateOne(
                { id: decoded.userId },
                { $set: { tradeData, updatedAt: new Date().toISOString() } }
            );
            res.json({ success: true });
        }
        
    } catch (error) {
        console.error('User data error:', error);
        res.status(500).json({ error: 'Server error' });
    }
}
