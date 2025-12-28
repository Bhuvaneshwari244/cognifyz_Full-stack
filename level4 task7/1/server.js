// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors'); // Optional, good for security
const rateLimit = require('express-rate-limit'); // NEW: For Rate Limiting
const axios = require('axios'); // NEW: For External API calls

const app = express();
const port = 3000;

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.json());

// --- 1. Implement Rate Limiting ---
// Rule: Allow only 100 requests every 15 minutes per IP address
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: { error: "Too many requests, please try again later." }
});

// Apply rate limiting to all requests starting with /api/
app.use('/api/', apiLimiter);

// --- 2. External API Integration (The Proxy) ---
// We fetch data from a 3rd party (RandomUser.me) and send it to our client
app.get('/api/external/users', async (req, res, next) => {
    try {
        // Fetching 5 random users
        const response = await axios.get('https://randomuser.me/api/?results=5');
        
        // Send only the necessary data to frontend
        const externalUsers = response.data.results.map(user => ({
            name: `${user.name.first} ${user.name.last}`,
            email: user.email,
            country: user.location.country,
            picture: user.picture.medium
        }));

        res.json(externalUsers);
    } catch (error) {
        // Pass error to our custom error handler
        next(error); 
    }
});

// --- Frontend Route ---
app.get(/(.*)/, (req, res) => {
    res.render('index');
});

// --- 3. Advanced Error Handling Middleware ---
// This must be placed at the END of all routes
app.use((err, req, res, next) => {
    console.error("Server Error Stack:", err.stack);
    
    // Distinguish between Axios errors (external) and our errors
    if (err.response) {
        return res.status(err.response.status).json({ 
            error: "External API Error", 
            details: err.message 
        });
    }
    
    res.status(500).json({ 
        error: "Internal Server Error", 
        message: "Something went wrong on our end." 
    });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});