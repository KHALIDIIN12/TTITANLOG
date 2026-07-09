import clientPromise from '../../lib/mongodb';
import jwt from 'jsonwebtoken';

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }
    
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ error: 'No token provided' });
        }
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'titanlog-secret-key');
        
        const client = await clientPromise;
        const db = client.db('titanlog');
        const users = db.collection('users');
        
        const user = await users.findOne({ id: decoded.userId });
        if (!user) {
            return res.status(401).json({ error: 'User not found' });
        }
        
        res.json({
            valid: true,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                subscription: user.subscription
            }
        });
        
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
}
