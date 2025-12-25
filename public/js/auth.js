// Auth module for handling user authentication
const Auth = {
    token: localStorage.getItem('roadeo_token'),
    user: JSON.parse(localStorage.getItem('roadeo_user') || 'null'),

    isLoggedIn() {
        return !!this.token && !!this.user;
    },

    getHeaders() {
        const headers = { 'Content-Type': 'application/json' };
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }
        return headers;
    },

    async register(data) {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Registration failed');
        }

        this.setAuth(result.token, result.user);
        return result;
    },

    async login(data) {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Login failed');
        }

        this.setAuth(result.token, result.user);
        return result;
    },

    setAuth(token, user) {
        this.token = token;
        this.user = user;
        localStorage.setItem('roadeo_token', token);
        localStorage.setItem('roadeo_user', JSON.stringify(user));
        this.updateUI();
    },

    logout() {
        this.token = null;
        this.user = null;
        localStorage.removeItem('roadeo_token');
        localStorage.removeItem('roadeo_user');
        this.updateUI();
    },

    updateUI() {
        const userSection = document.getElementById('userSection');
        const userInfo = document.getElementById('userInfo');
        const userName = document.getElementById('userName');

        if (this.isLoggedIn()) {
            userSection.classList.add('hidden');
            userInfo.classList.remove('hidden');
            userName.textContent = this.user.name || this.user.email || this.user.phone;
        } else {
            userSection.classList.remove('hidden');
            userInfo.classList.add('hidden');
        }
    }
};

// DOM Elements
const authModal = document.getElementById('authModal');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const closeModal = document.getElementById('closeModal');
const modalOverlay = authModal.querySelector('.modal-overlay');
const loginTab = document.getElementById('loginTab');
const signupTab = document.getElementById('signupTab');
const authForm = document.getElementById('authForm');
const nameField = document.getElementById('nameField');
const emailField = document.getElementById('emailField');
const phoneField = document.getElementById('phoneField');
const emailToggle = document.getElementById('emailToggle');
const phoneToggle = document.getElementById('phoneToggle');
const modalTitle = document.getElementById('modalTitle');
const submitText = document.getElementById('submitText');
const authError = document.getElementById('authError');

let isLoginMode = true;
let useEmail = true;

// Event Listeners
loginBtn.addEventListener('click', () => {
    authModal.classList.remove('hidden');
});

closeModal.addEventListener('click', () => {
    authModal.classList.add('hidden');
    resetForm();
});

modalOverlay.addEventListener('click', () => {
    authModal.classList.add('hidden');
    resetForm();
});

logoutBtn.addEventListener('click', () => {
    Auth.logout();
});

loginTab.addEventListener('click', () => {
    isLoginMode = true;
    updateAuthMode();
});

signupTab.addEventListener('click', () => {
    isLoginMode = false;
    updateAuthMode();
});

emailToggle.addEventListener('click', () => {
    useEmail = true;
    updateInputMode();
});

phoneToggle.addEventListener('click', () => {
    useEmail = false;
    updateInputMode();
});

authForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = {
        password: document.getElementById('password').value
    };

    if (useEmail) {
        formData.email = document.getElementById('email').value;
    } else {
        formData.phone = document.getElementById('phone').value;
    }

    if (!isLoginMode) {
        formData.name = document.getElementById('name').value;
    }

    try {
        authError.classList.add('hidden');

        if (isLoginMode) {
            await Auth.login(formData);
        } else {
            await Auth.register(formData);
        }

        authModal.classList.add('hidden');
        resetForm();

        // Refresh road details if sidebar is open
        if (window.currentRoadId) {
            window.showRoadDetails(window.currentRoadId);
        }
    } catch (error) {
        authError.textContent = error.message;
        authError.classList.remove('hidden');
    }
});

function updateAuthMode() {
    loginTab.classList.toggle('active', isLoginMode);
    signupTab.classList.toggle('active', !isLoginMode);
    nameField.classList.toggle('hidden', isLoginMode);
    modalTitle.textContent = isLoginMode ? 'Login to Roadeo' : 'Create Account';
    submitText.textContent = isLoginMode ? 'Login' : 'Sign Up';
    authError.classList.add('hidden');
}

function updateInputMode() {
    emailToggle.classList.toggle('active', useEmail);
    phoneToggle.classList.toggle('active', !useEmail);
    emailField.classList.toggle('hidden', !useEmail);
    phoneField.classList.toggle('hidden', useEmail);
}

function resetForm() {
    authForm.reset();
    isLoginMode = true;
    useEmail = true;
    updateAuthMode();
    updateInputMode();
    authError.classList.add('hidden');
}

// Initialize UI on load
Auth.updateUI();
