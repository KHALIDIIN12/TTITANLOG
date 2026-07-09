import clientPromise from '../../lib/mongodb';
import jwt from 'jsonwebtoken';

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'titanlog-secret-key');
        const { plan, email } = req.body;
        
        const client = await clientPromise;
        const db = client.db('titanlog');
        const users = db.collection('users');
        
        const subscriptionEnds = new Date();
        subscriptionEnds.setDate(subscriptionEnds.getDate() + 30);
        
        await users.updateOne(
            { email: decoded.email },
            { 
                $set: { 
                    subscription: plan,
                    subscriptionEnds: subscriptionEnds.toISOString(),
                    updatedAt: new Date().toISOString()
                } 
            }
        );
        
        res.json({ 
            success: true, 
            subscription: plan,
            subscriptionEnds: subscriptionEnds.toISOString()
        });
        
    } catch (error) {
        console.error('Subscription update error:', error);
        res.status(500).json({ error: 'Server error' });
    }
}
