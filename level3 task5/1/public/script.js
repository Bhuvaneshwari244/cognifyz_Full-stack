// public/script.js

const router = () => {
    const app = document.getElementById('app');
    const path = window.location.pathname;

    let templateId;
    switch(path) {
        case '/': templateId = 'home-template'; break;
        case '/register': templateId = 'register-template'; break;
        case '/users': templateId = 'users-template'; break;
        default: templateId = 'home-template';
    }

    app.innerHTML = '';
    const template = document.getElementById(templateId);
    const clone = template.content.cloneNode(true);
    app.appendChild(clone);

    // Initialize specific page logic
    if (path === '/register') attachRegisterListener();
    if (path === '/users') loadUsers(); // Fetch data when on Users page
};

// --- 1. POST Data to API (Create) ---
function attachRegisterListener() {
    const form = document.getElementById('complex-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;

        // Send JSON data to server
        const response = await fetch('/api/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email })
        });

        if (response.ok) {
            alert("User Registered via API!");
            history.pushState(null, null, '/users'); // Redirect to list
            router();
        }
    });
}

// --- 2. GET Data from API (Read) ---
async function loadUsers() {
    const listContainer = document.getElementById('user-list');
    listContainer.innerHTML = '<li>Loading data...</li>';

    try {
        const response = await fetch('/api/users');
        const users = await response.json();

        listContainer.innerHTML = ''; // Clear loading text

        if (users.length === 0) {
            listContainer.innerHTML = '<li>No users found.</li>';
            return;
        }

        users.forEach(user => {
            const item = document.createElement('li');
            item.style.padding = "10px";
            item.style.borderBottom = "1px solid #ccc";
            item.style.display = "flex";
            item.style.justifyContent = "space-between";
            
            item.innerHTML = `
                <span><strong>${user.username}</strong> (${user.email})</span>
                <button onclick="deleteUser(${user.id})" style="background: red; color: white; border: none; cursor: pointer;">Delete</button>
            `;
            listContainer.appendChild(item);
        });
    } catch (error) {
        listContainer.innerHTML = '<li style="color: red">Error fetching data</li>';
    }
}

// --- 3. DELETE Data (Extra CRUD) ---
async function deleteUser(id) {
    if(!confirm("Delete this user?")) return;

    await fetch(`/api/users/${id}`, { method: 'DELETE' });
    loadUsers(); // Refresh list
}

// Router Setup
document.addEventListener('DOMContentLoaded', () => {
    document.body.addEventListener('click', e => {
        if (e.target.matches('[data-link]')) {
            e.preventDefault();
            history.pushState(null, null, e.target.href);
            router();
        }
    });
    router();
});
window.addEventListener('popstate', router);