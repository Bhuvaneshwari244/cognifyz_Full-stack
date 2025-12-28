// public/script.js
const router = () => {
    const app = document.getElementById('app');
    const path = window.location.pathname;

    let templateId = 'home-template';
    if (path === '/register') templateId = 'register-template';
    if (path === '/login') templateId = 'login-template';
    if (path === '/users') templateId = 'users-template';

    app.innerHTML = '';
    const template = document.getElementById(templateId);
    app.appendChild(template.content.cloneNode(true));

    if (path === '/register') handleRegister();
    if (path === '/login') handleLogin();
    if (path === '/users') loadSecureUsers();
    
    updateNav();
};

// --- Authentication Logic ---

function handleRegister() {
    document.getElementById('register-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('reg-user').value;
        const password = document.getElementById('reg-pass').value;

        const res = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        if (res.ok) {
            alert("Registration Successful! Please Login.");
            navigateTo('/login');
        } else {
            alert("Registration Failed");
        }
    });
}

function handleLogin() {
    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('login-user').value;
        const password = document.getElementById('login-pass').value;

        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await res.json();
        
        if (res.ok) {
            // STEP 2: Store Token in LocalStorage
            localStorage.setItem('token', data.token);
            alert("Login Successful!");
            navigateTo('/users');
        } else {
            alert(data.error);
        }
    });
}

// --- Protected Data Fetching ---

async function loadSecureUsers() {
    const token = localStorage.getItem('token');
    
    // Check if token exists before even asking server
    if (!token) {
        alert("You must be logged in!");
        navigateTo('/login');
        return;
    }

    // STEP 3: Send Token in Header
    const res = await fetch('/api/users', {
        headers: { 
            'Authorization': `Bearer ${token}` 
        }
    });

    if (res.status === 401 || res.status === 403) {
        alert("Session expired or invalid token.");
        logout();
        return;
    }

    const users = await res.json();
    const list = document.getElementById('user-list');
    users.forEach(u => {
        const li = document.createElement('li');
        li.textContent = `User: ${u.username} (ID: ${u._id})`;
        li.style.padding = "10px";
        li.style.borderBottom = "1px solid #eee";
        list.appendChild(li);
    });
}

// --- Navigation Utilities ---
function navigateTo(url) {
    history.pushState(null, null, url);
    router();
}

function logout() {
    localStorage.removeItem('token');
    navigateTo('/login');
}

function updateNav() {
    const token = localStorage.getItem('token');
    if (token) {
        document.getElementById('nav-login').style.display = 'none';
        document.getElementById('nav-users').style.display = 'inline';
        document.getElementById('nav-logout').style.display = 'inline';
    } else {
        document.getElementById('nav-login').style.display = 'inline';
        document.getElementById('nav-users').style.display = 'none';
        document.getElementById('nav-logout').style.display = 'none';
    }
}

document.getElementById('nav-logout').addEventListener('click', (e) => {
    e.preventDefault();
    logout();
});

document.body.addEventListener('click', e => {
    if (e.target.matches('[data-link]')) {
        e.preventDefault();
        navigateTo(e.target.getAttribute('href'));
    }
});

window.addEventListener('popstate', router);
document.addEventListener('DOMContentLoaded', router);