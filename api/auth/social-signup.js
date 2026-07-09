import clientPromise from '../../lib/mongodb';
import jwt from 'jsonwebtoken';

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    
    try {
        const { provider, email, name } = req.body;
        
        const client = await clientPromise;
        const db = client.db('titanlog');
        const users = db.collection('users');
        
        // Check if user exists
        let user = await users.findOne({ email });
        
        if (!user) {
            // Create new user
            const newUser = {
                id: Date.now().toString(),
                email,
                name: name || `${provider} User`,
                provider: provider,
                subscription: 'free',
                subscriptionEnds: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days free trial
                createdAt: new Date().toISOString(),
                lastLogin: new Date().toISOString(),
                tradeData: {
                    accounts: { "My Account": { trades: {}, start: 10000 } },
                    active: "My Account",
                    goals: {}
                },
                usage: {
                    analysesThisMonth: 0,
                    totalAnalyses: 0,
                    lastResetDate: new Date().toISOString()
                }
            };
            
            await users.insertOne(newUser);
            user = newUser;
        }
        
        // Update last login
        await users.updateOne(
            { email },
            { $set: { lastLogin: new Date().toISOString() } }
        );
        
        const token = jwt.sign(
            { userId: user.id, email: user.email, subscription: user.subscription },
            process.env.JWT_SECRET || 'titanlog-secret-key',
            { expiresIn: '30d' }
        );
        
        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                subscription: user.subscription,
                subscriptionEnds: user.subscriptionEnds
            }
        });
        
    } catch (error) {
        console.error('Social signup error:', error);
        res.status(500).json({ error: 'Server error' });
    }
}
