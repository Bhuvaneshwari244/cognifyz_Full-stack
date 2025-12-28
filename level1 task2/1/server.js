// server.js
const express = require('express');
const bodyParser = require('body-parser');
const app = express();
const port = 3000;

app.set('view engine', 'ejs');
app.use(bodyParser.urlencoded({ extended: true }));

// Requirement: Temporary server-side storage
// We use a simple array to store data while the server is running.
const temporaryStorage = [];

app.get('/', (req, res) => {
    // Render the form. Pass an empty 'errors' object initially.
    res.render('index', { errors: null, success: null, storedUsers: temporaryStorage });
});

app.post('/submit', (req, res) => {
    const { username, email, password, age } = req.body;
    const errors = [];

    // Requirement: Server-side validation
    // Even if client-side validation passes, we must check again here for security.
    
    // 1. Check if fields are empty
    if (!username || !email || !password || !age) {
        errors.push("All fields are required.");
    }

    // 2. Validate Password Length
    if (password && password.length < 6) {
        errors.push("Password must be at least 6 characters long.");
    }

    // 3. Validate Age
    if (age && parseInt(age) < 18) {
        errors.push("You must be at least 18 years old.");
    }

    // If there are errors, re-render the form with error messages
    if (errors.length > 0) {
        return res.render('index', { 
            errors: errors, 
            success: null, 
            storedUsers: temporaryStorage 
        });
    }

    // Requirement: Store validated data
    // If validation passes, save to our temporary array.
    const newUser = {
        username,
        email,
        age,
        // In a real app, never store passwords as plain text! 
        // But for this specific task scope, we store it simply.
        password: '****' // Masking for display purposes
    };

    temporaryStorage.push(newUser);

    // Render page with success message and updated list
    res.render('index', { 
        errors: null, 
        success: "Registration successful!", 
        storedUsers: temporaryStorage 
    });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});