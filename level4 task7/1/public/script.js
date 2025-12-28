// public/script.js

const router = () => {
    const app = document.getElementById('app');
    const path = window.location.pathname;

    let templateId = 'home-template';
    if (path === '/external') templateId = 'external-template';

    app.innerHTML = '';
    const template = document.getElementById(templateId);
    if(template) {
        app.appendChild(template.content.cloneNode(true));
    }

    if (path === '/external') setupExternalFetcher();
};

function setupExternalFetcher() {
    const btn = document.getElementById('fetch-btn');
    const grid = document.getElementById('external-grid');
    const loading = document.getElementById('loading');

    // Automatically load on first view
    fetchExternalData(grid, loading);

    btn.addEventListener('click', () => {
        fetchExternalData(grid, loading);
    });
}

async function fetchExternalData(grid, loading) {
    grid.innerHTML = '';
    loading.style.display = 'block';

    try {
        // We call OUR server, which calls the external API
        const response = await fetch('/api/external/users');
        
        // Handle Rate Limiting (HTTP 429)
        if (response.status === 429) {
            loading.style.display = 'none';
            grid.innerHTML = '<p style="color:red; font-weight:bold;">Rate Limit Exceeded! Please wait a moment.</p>';
            return;
        }

        const users = await response.json();
        loading.style.display = 'none';

        if (users.error) {
            throw new Error(users.error);
        }

        // Render Cards
        users.forEach(user => {
            const card = document.createElement('div');
            card.className = 'user-card';
            card.innerHTML = `
                <img src="${user.picture}" alt="User">
                <h3>${user.name}</h3>
                <p>${user.email}</p>
                <small>${user.country}</small>
            `;
            grid.appendChild(card);
        });

    } catch (error) {
        loading.style.display = 'none';
        grid.innerHTML = `<p style="color:red">Error loading data: ${error.message}</p>`;
    }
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