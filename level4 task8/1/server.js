// server.js
const express = require('express');
const axios = require('axios');
const NodeCache = require('node-cache'); // NEW: Caching Library

const app = express();
const port = 3000;

// Initialize Cache (StdTTL: 60 seconds = Cache stays fresh for 1 minute)
const myCache = new NodeCache({ stdTTL: 60 });

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.json());

// --- STEP 1: Middleware for Request Processing ---
// A custom middleware to log Method, URL, and Timestamp for every request
const requestLogger = (req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} request to ${req.url}`);
    next(); // IMPORTANT: Move to the next function/route
};

// Apply middleware globally
app.use(requestLogger);


// --- STEP 2: Background Job Processing (Simulated Queue) ---
// In a real app, you would use Redis/Bull. Here we use an in-memory object.
const jobQueue = {}; 

app.post('/api/jobs', (req, res) => {
    const jobId = `job_${Date.now()}`;
    
    // 1. Acknowledge the request immediately (Don't wait for the job to finish)
    jobQueue[jobId] = { status: 'Processing', progress: 0 };
    res.json({ message: "Job started", jobId: jobId });

    // 2. Start the heavy task in the "background"
    processBackgroundJob(jobId);
});

// Helper function to simulate a heavy task (e.g., video processing)
function processBackgroundJob(id) {
    let progress = 0;
    const interval = setInterval(() => {
        progress += 20;
        if (jobQueue[id]) {
            jobQueue[id].progress = progress;
            console.log(`Background Task ${id}: ${progress}%`);
        }

        if (progress >= 100) {
            clearInterval(interval);
            jobQueue[id].status = 'Completed';
            jobQueue[id].result = 'Task finished successfully!';
        }
    }, 1000); // Updates every 1 second
}

// Endpoint to check job status (Polling)
app.get('/api/jobs/:id', (req, res) => {
    const job = jobQueue[req.params.id];
    if (!job) return res.status(404).json({ error: "Job not found" });
    res.json(job);
});


// --- STEP 3: Server-Side Caching ---
app.get('/api/cached-users', async (req, res) => {
    try {
        const cacheKey = 'external_users';
        
        // 1. Check if data exists in cache
        const cachedData = myCache.get(cacheKey);
        if (cachedData) {
            console.log('Serving from Cache (Fast)');
            return res.json({ source: 'Cache', data: cachedData });
        }

        // 2. If not in cache, fetch from API (Slow)
        console.log('Fetching from External API (Slow)');
        const response = await axios.get('https://randomuser.me/api/?results=5');
        const users = response.data.results.map(u => ({
            name: `${u.name.first} ${u.name.last}`,
            email: u.email,
            picture: u.picture.medium
        }));

        // 3. Save to cache for next time
        myCache.set(cacheKey, users);

        res.json({ source: 'API (Fresh)', data: users });

    } catch (error) {
        res.status(500).json({ error: "Data fetch failed" });
    }
});

// Serve Frontend
app.get(/(.*)/, (req, res) => {
    res.render('index');
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});