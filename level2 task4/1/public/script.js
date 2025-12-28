// public/script.js

// --- PART 1: Client-Side Routing ---
const router = () => {
    const app = document.getElementById('app');
    const path = window.location.pathname;

    let templateId;
    switch(path) {
        case '/':
            templateId = 'home-template';
            break;
        case '/about':
            templateId = 'about-template';
            break;
        case '/register':
            templateId = 'register-template';
            break;
        default:
            templateId = 'home-template';
    }

    // Clear current content and clone the new template
    app.innerHTML = '';
    const template = document.getElementById(templateId);
    const clone = template.content.cloneNode(true);
    app.appendChild(clone);

    // Re-attach event listeners if we loaded the register page
    if (path === '/register') {
        attachFormListeners();
    }
};

// Handle navigation links (prevent page reload)
document.addEventListener('DOMContentLoaded', () => {
    document.body.addEventListener('click', e => {
        if (e.target.matches('[data-link]')) {
            e.preventDefault();
            history.pushState(null, null, e.target.href);
            router();
        }
    });

    router(); // Load correct view on initial load
});

// Handle browser Back/Forward buttons
window.addEventListener('popstate', router);


// --- PART 2: Complex Validation & Dynamic DOM ---
// public/script.js

function attachFormListeners() {
    const form = document.getElementById('complex-form'); // Select the form
    const passwordInput = document.getElementById('password');
    const strengthBar = document.getElementById('strength-bar');
    const strengthText = document.getElementById('strength-text');
    const submitBtn = document.getElementById('submit-btn');

    // Requirements List Items
    const reqLength = document.getElementById('req-length');
    const reqNumber = document.getElementById('req-number');
    const reqSymbol = document.getElementById('req-symbol');
    const reqUpper = document.getElementById('req-upper');

    // --- FIX: Prevent Page Reload on Submit ---
    form.addEventListener('submit', (e) => {
        e.preventDefault(); // STOP the page from reloading
        
        // Show success message
        alert("Registration Successful! (Client-Side Logic)");
        
        // Optional: Redirect to Home page
        history.pushState(null, null, '/');
        router(); 
    });

    passwordInput.addEventListener('input', () => {
        const val = passwordInput.value;
        let score = 0;

        // 1. Length Check
        if (val.length >= 8) {
            reqLength.className = 'valid';
            reqLength.innerHTML = '✔ At least 8 characters';
            score++;
        } else {
            reqLength.className = 'invalid';
            reqLength.innerHTML = '✖ At least 8 characters';
        }

        // 2. Number Check
        if (/\d/.test(val)) {
            reqNumber.className = 'valid';
            reqNumber.innerHTML = '✔ Contains a number';
            score++;
        } else {
            reqNumber.className = 'invalid';
            reqNumber.innerHTML = '✖ Contains a number';
        }

        // 3. Symbol Check
        if (/[!@#$%^&*]/.test(val)) {
            reqSymbol.className = 'valid';
            reqSymbol.innerHTML = '✔ Contains a symbol';
            score++;
        } else {
            reqSymbol.className = 'invalid';
            reqSymbol.innerHTML = '✖ Contains a symbol';
        }

        // 4. Uppercase Check
        if (/[A-Z]/.test(val)) {
            reqUpper.className = 'valid';
            reqUpper.innerHTML = '✔ Contains uppercase letter';
            score++;
        } else {
            reqUpper.className = 'invalid';
            reqUpper.innerHTML = '✖ Contains uppercase letter';
        }

        // Update DOM (Meter & Text)
        const width = (score / 4) * 100;
        strengthBar.style.width = width + '%';

        if (score <= 1) {
            strengthBar.style.backgroundColor = 'red';
            strengthText.innerText = 'Password Strength: Weak';
        } else if (score <= 3) {
            strengthBar.style.backgroundColor = 'orange';
            strengthText.innerText = 'Password Strength: Medium';
        } else {
            strengthBar.style.backgroundColor = 'green';
            strengthText.innerText = 'Password Strength: Strong';
        }

        // Enable button only if password is strong
        submitBtn.disabled = score < 4;
    });
}