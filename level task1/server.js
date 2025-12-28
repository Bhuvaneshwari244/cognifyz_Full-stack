// server.js
const express = require('express');
const bodyParser = require('body-parser');
const app = express();
const port = 3000;

// Requirement: Use server-side rendering (EJS) 
app.set('view engine', 'ejs');

// Middleware to parse form data from the request body
app.use(bodyParser.urlencoded({ extended: true }));

// Endpoint 1: GET Request to render the form
// This serves the HTML structure to the user.
app.get('/', (req, res) => {
    // Render the 'index.ejs' file. Passing 'null' because no data is submitted yet.
    res.render('index', { user: null });
});

// Endpoint 2: POST Request to handle form submissions 
app.post('/submit', (req, res) => {
    const userData = req.body;
    
    // Requirement: Dynamically generate HTML using server-side rendering
    // We render the same page but pass the 'userData' object to display it.
    res.render('index', { user: userData });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});