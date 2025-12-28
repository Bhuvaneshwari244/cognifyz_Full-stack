// server.js
const express = require('express');
const app = express();
const port = 3000;

app.set('view engine', 'ejs');
app.use(express.static('public'));

// IMPORTANT: Middleware to parse JSON bodies (Required for API)
app.use(express.json()); 

// Mock Database (Array)
let users = [
    { id: 1, username: "Admin", email: "admin@cognifyz.com" }
];

// --- RESTful API Endpoints ---

// 1. GET: Fetch all users (Read)
app.get('/api/users', (req, res) => {
    res.json(users);
});

// 2. POST: Create a new user (Create)
app.post('/api/users', (req, res) => {
    const newUser = req.body;
    // Assign a simple random ID
    newUser.id = Date.now();
    users.push(newUser);
    res.status(201).json({ message: "User created successfully", user: newUser });
});

// 3. DELETE: Remove a user (Delete)
app.delete('/api/users/:id', (req, res) => {
    const id = parseInt(req.params.id);
    users = users.filter(user => user.id !== id);
    res.json({ message: "User deleted" });
});

// --- Frontend Route ---
// Matches any path to support Client-Side Routing
app.get(/(.*)/, (req, res) => {
    res.render('index');
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});