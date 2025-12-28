// server.js
const express = require('express');
const app = express();
const port = 3000;

app.set('view engine', 'ejs');

// Requirement: Serve static files (JS and CSS)
app.use(express.static('public'));

// Serve the single page for all routes so client-side routing can take over
app.get(/(.*)/, (req, res) => {
    res.render('index');
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});