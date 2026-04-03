// 🔐 Auth System

// Get all registered users
function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

// Save users
function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

// Switch between login and signup tabs
function switchTab(tab) {
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const tabs = document.querySelectorAll('.auth-tab');

  if (tab === 'login') {
    loginForm.classList.add('active');
    signupForm.classList.remove('active');
    tabs[0].classList.add('active');
    tabs[1].classList.remove('active');
  } else {
    signupForm.classList.add('active');
    loginForm.classList.remove('active');
    tabs[1].classList.add('active');
    tabs[0].classList.remove('active');
  }

  // Clear messages
  document.getElementById('loginMessage').innerHTML = '';
  document.getElementById('signupMessage').innerHTML = '';
}

// Show message
function showMessage(elementId, message, type) {
  const el = document.getElementById(elementId);
  el.innerHTML = `<div class="${type}-message">${message}</div>`;
  setTimeout(() => {
    el.innerHTML = '';
  }, 5000);
}

// Validate email
function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

// Handle Login
function handleLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value.trim();

  if (!email || !password) {
    showMessage('loginMessage', '❌ Please fill all fields', 'error');
    return;
  }

  if (!isValidEmail(email)) {
    showMessage('loginMessage', '❌ Invalid email format', 'error');
    return;
  }

  // Check if user exists
  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    showMessage('loginMessage', '❌ Invalid email or password', 'error');
    return;
  }

  // Login successful
  localStorage.setItem("user", email);
  localStorage.setItem("userName", user.name);
  showMessage('loginMessage', '✅ Login successful! Redirecting...', 'success');
  
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 1500);
}

// Handle Signup
function handleSignup() {
  const name = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value.trim();
  const confirmPassword = document.getElementById('signupConfirmPassword').value.trim();
  const agreeTerms = document.getElementById('agreeTerms').checked;

  // Validation
  if (!name || !email || !password || !confirmPassword) {
    showMessage('signupMessage', '❌ Please fill all fields', 'error');
    return;
  }

  if (name.length < 3) {
    showMessage('signupMessage', '❌ Name must be at least 3 characters', 'error');
    return;
  }

  if (!isValidEmail(email)) {
    showMessage('signupMessage', '❌ Invalid email format', 'error');
    return;
  }

  if (password.length < 6) {
    showMessage('signupMessage', '❌ Password must be at least 6 characters', 'error');
    return;
  }

  if (password !== confirmPassword) {
    showMessage('signupMessage', '❌ Passwords do not match', 'error');
    return;
  }

  if (!agreeTerms) {
    showMessage('signupMessage', '❌ Please agree to terms and conditions', 'error');
    return;
  }

  // Check if email already exists
  const users = getUsers();
  if (users.find(u => u.email === email)) {
    showMessage('signupMessage', '❌ Email already registered', 'error');
    return;
  }

  // Create new user
  const newUser = {
    id: Date.now(),
    name,
    email,
    password,
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  saveUsers(users);

  // Auto login
  localStorage.setItem("user", email);
  localStorage.setItem("userName", name);
  showMessage('signupMessage', '✅ Account created! Redirecting...', 'success');

  setTimeout(() => {
    window.location.href = 'index.html';
  }, 1500);
}

// Handle Social Login
function handleSocialLogin(provider) {
  const providers = {
    'google': 'Google',
    'facebook': 'Facebook',
    'twitter': 'Twitter'
  };

  // For demo, create a test account
  const testEmail = `${provider}@expensetracker.com`;
  const testUser = {
    id: Date.now(),
    name: `${providers[provider]} User`,
    email: testEmail,
    password: 'social_login',
    provider: provider,
    createdAt: new Date().toISOString()
  };

  let users = getUsers();
  
  // Check if user exists
  if (!users.find(u => u.email === testEmail)) {
    users.push(testUser);
    saveUsers(users);
  }

  // Auto login
  localStorage.setItem("user", testEmail);
  localStorage.setItem("userName", `${providers[provider]} User`);
  
  alert(`✅ Logged in with ${providers[provider]}!`);
  window.location.href = 'index.html';
}

// Demo: Pre-fill with test account on page load
window.addEventListener('load', () => {
  // Create demo user if not exists
  const users = getUsers();
  if (!users.find(u => u.email === 'demo@test.com')) {
    users.push({
      id: 1,
      name: 'Demo User',
      email: 'demo@test.com',
      password: '123456',
      createdAt: new Date().toISOString()
    });
    saveUsers(users);
  }

  // Pre-fill with demo credentials
  document.getElementById('loginEmail').value = 'demo@test.com';
  document.getElementById('loginPassword').value = '123456';
});