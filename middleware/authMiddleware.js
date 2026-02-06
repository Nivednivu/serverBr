const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    console.log('Auth middleware triggered');
    
    // Check for token
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        console.log('No Bearer token found');
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
    
    const token = authHeader.split(' ')[1];
    console.log('Token found:', token.substring(0, 20) + '...');
    
    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('Token decoded:', decoded);
        
        // Get user
        req.user = await User.findById(decoded.id).select('-password');
        
        if (!req.user) {
            console.log('User not found for decoded ID:', decoded.id);
            return res.status(401).json({ message: 'User not found' });
        }
        
        console.log('User authenticated:', req.user.email);
        next(); // Proceed to next middleware/controller
    } catch (error) {
        console.error('JWT verification error:', error.message);
        return res.status(401).json({ message: 'Not authorized, token failed' });
    }
};

module.exports = { protect };