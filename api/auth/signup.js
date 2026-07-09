import clientPromise from '../../lib/mongodb';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }
    
    try {
        const { email, password, name } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }
        
        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }
        
        const client = await clientPromise;
        const db = client.db('titanlog');
        const users = db.collection('users');
        
        const existingUser = await users.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered' });
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const newUser = {
            id: Date.now().toString(),
            email,
            name: name || email.split('@')[0],
            password: hashedPassword,
            subscription: 'free',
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
        
        const token = jwt.sign(
            { userId: newUser.id, email: newUser.email, subscription: newUser.subscription },
            process.env.JWT_SECRET || 'titanlog-secret-key',
            { expiresIn: '30d' }
        );
        
        res.json({
            success: true,
            token,
            user: {
                id: newUser.id,
                email: newUser.email,
                name: newUser.name,
                subscription: newUser.subscription
            }
        });
        
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ error: 'Server error' });
    }
}
