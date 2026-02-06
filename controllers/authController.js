const bcrypt = require('bcryptjs'); // ADD THIS AT THE TOP
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Register user
// @route   POST /api/auth/register
const registerUser = async (req, res) => {
    console.log('=== REGISTER ===');
    console.log('Request body:', req.body);
    
    try {
        const { name, email, password } = req.body;

        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            console.log('User already exists');
            return res.status(400).json({ message: 'User already exists' });
        }

        // ✅ HASH THE PASSWORD HERE
        console.log('Hashing password...');
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        console.log('Original password:', password);
        console.log('Hashed password:', hashedPassword);

        // Create user WITH HASHED PASSWORD
        const user = await User.create({
            name,
            email,
            password: hashedPassword  // ✅ Store the hashed password
        });

        console.log('✅ User created with hashed password');
        
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            token: generateToken(user._id)
        });
        
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ 
            error: "Internal server error", 
            message: error.message 
        });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
    console.log('=== LOGIN ATTEMPT ===');
    console.log('Email:', req.body.email);
    console.log('Password provided:', req.body.password);
    
    try {
        const { email, password } = req.body;

        // Check for user email
        console.log('Searching for user with email:', email);
        const user = await User.findOne({ email });
        
        if (!user) {
            console.log('User not found in database');
            return res.status(401).json({ message: 'Invalid email or password' });
        }
        
        console.log('✅ User found:', user.email);
        console.log('Stored password in DB:', user.password);
        console.log('Is password hashed?', user.password.length > 20 ? 'Yes' : 'No');

        // ✅ Compare with bcrypt
        console.log('Comparing password...');
        const isMatch = await bcrypt.compare(password, user.password);
        console.log('Password match result:', isMatch);
        
        if (isMatch) {
            console.log('✅ Login successful');
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                token: generateToken(user._id)
            });
        } else {
            console.log('❌ Password comparison failed');
            console.log('Reason: Either wrong password OR password not hashed in DB');
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { registerUser, loginUser, getUserProfile }; 