// public/script.js

const router = () => {
    const app = document.getElementById('app');
    const path = window.location.pathname;

    let templateId = 'home-template';
    if (path === '/jobs') templateId = 'jobs-template';
    if (path === '/cache') templateId = 'cache-template';

    app.innerHTML = '';
    const template = document.getElementById(templateId);
    if(template) app.appendChild(template.content.cloneNode(true));

    if (path === '/jobs') setupJobSystem();
    if (path === '/cache') setupCachingDemo();
};

// --- Logic for Background Jobs ---
function setupJobSystem() {
    const btn = document.getElementById('start-job-btn');
    
    btn.addEventListener('click', async () => {
        btn.disabled = true;
        
        // 1. Tell server to start the job
        const res = await fetch('/api/jobs', { method: 'POST' });
        const data = await res.json();
        
        showJobStatus(data.jobId);
    });
}

function showJobStatus(jobId) {
    const card = document.getElementById('job-status-card');
    const idText = document.getElementById('job-id');
    const statusText = document.getElementById('status-text');
    const fill = document.getElementById('progress-fill');

    card.style.display = 'block';
    idText.innerText = jobId;

    // 2. Poll the server every 1 second to check progress
    const interval = setInterval(async () => {
        const res = await fetch(`/api/jobs/${jobId}`);
        const job = await res.json();

        statusText.innerText = job.status;
        fill.style.width = job.progress + '%';

        if (job.status === 'Completed') {
            clearInterval(interval);
            statusText.innerText = "Completed ✅";
            statusText.style.color = "green";
            document.getElementById('start-job-btn').disabled = false;
        }
    }, 1000);
}

// --- Logic for Caching Demo ---
function setupCachingDemo() {
    const btn = document.getElementById('fetch-data-btn');
    const clearBtn = document.getElementById('clear-display-btn');
    const sourceText = document.getElementById('source-indicator');
    const grid = document.getElementById('data-grid');

    clearBtn.addEventListener('click', () => {
        grid.innerHTML = '';
        sourceText.innerText = 'Source: -';
    });

    btn.addEventListener('click', async () => {
        grid.innerHTML = '<p>Loading...</p>';
        
        const startTime = Date.now();
        const res = await fetch('/api/cached-users');
        const json = await res.json();
        const duration = Date.now() - startTime;

        // Display Source (Cache vs API) and Time taken
        sourceText.innerHTML = `Source: <strong>${json.source}</strong> (Took ${duration}ms)`;
        
        // Render Data
        grid.innerHTML = '';
        json.data.forEach(user => {
            const div = document.createElement('div');
            div.className = 'user-card';
            div.innerHTML = `
                <img src="${user.picture}" style="border-radius:50%">
                <p><b>${user.name}</b></p>
                <small>${user.email}</small>
            `;
            grid.appendChild(div);
        });
    });
}

// Navigation Logic
document.body.addEventListener('click', e => {
    if (e.target.matches('[data-link]')) {
        e.preventDefault();
        history.pushState(null, null, e.target.href);
        router();
    }
});
window.addEventListener('popstate', router);
document.addEventListener('DOMContentLoaded', router);