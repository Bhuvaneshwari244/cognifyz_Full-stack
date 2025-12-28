// server.js
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = express();
const port = 3000;

// Middleware
app.use(express.json());
app.use(express.static('public'));
app.set('view engine', 'ejs');

// --- 1. Database Integration (MongoDB) ---
mongoose.connect('mongodb://127.0.0.1:27017/cognifyz_task6')
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Could not connect to MongoDB', err));

// User Schema
const userSchema = new mongoose.Schema({
    username: { type: String, required: true },
    password: { type: String, required: true } // Stores hashed password
});

const User = mongoose.model('User', userSchema);

// Secret key for JWT (In real apps, use environment variables)
const JWT_SECRET = 'super_secret_key_123';

// --- 2. Authentication Routes ---

// REGISTER: Hash password and save to DB
app.post('/api/register', async (req, res) => {
    const { username, password } = req.body;
    try {
        // Hash the password (security best practice)
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const user = new User({ username, password: hashedPassword });
        await user.save();
        
        res.status(201).json({ message: "User created successfully" });
    } catch (error) {
        res.status(500).json({ error: "Error registering user" });
    }
});

// LOGIN: Verify password and issue Token
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ username });
        if (!user) return res.status(400).json({ error: "User not found" });

        // Compare hashed password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

        // Generate JWT Token
        const token = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, { expiresIn: '1h' });
        
        res.json({ message: "Login successful", token });
    } catch (error) {
        res.status(500).json({ error: "Login failed" });
    }
});

// --- 3. Authorization Middleware ---
// This function acts as a guard. It checks if the request has a valid token.
const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer <TOKEN>"

    if (!token) return res.status(401).json({ error: "Access Denied: No Token Provided" });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: "Invalid Token" });
        req.user = user;
        next(); // Proceed to the protected route
    });
};

// --- Protected Routes ---

// GET Users (Protected: Only logged-in users can see this)
app.get('/api/users', verifyToken, async (req, res) => {
    const users = await User.find({}, 'username'); // Return only usernames, not passwords
    res.json(users);
});

// Serve Frontend
app.get(/(.*)/, (req, res) => {
    res.render('index');
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});