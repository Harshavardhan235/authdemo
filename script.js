/* script.js
   Shared JS to handle:
   - Signup: saves a single account in localStorage (demo)
   - Login: validates entered credentials against stored signup details
   - Welcome page: displays username and supports logout
*/

/* Storage keys used in localStorage */
const STORAGE_KEY_ACCOUNT = 'demo_auth_account';   // stores an object { username, password }
const STORAGE_KEY_SESSION = 'demo_auth_session';   // stores logged-in username for session

/* Helper: read saved account from localStorage (returns object or null) */
function readSavedAccount() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ACCOUNT);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error('Failed to parse saved account', e);
    return null;
  }
}

/* Helper: save account {username, password} to localStorage */
function saveAccount(account) {
  localStorage.setItem(STORAGE_KEY_ACCOUNT, JSON.stringify(account));
}

/* Helper: set session (simple flag) */
function setSession(username) {
  localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify({ username, loggedAt: Date.now() }));
}

/* Helper: clear session */
function clearSession() {
  localStorage.removeItem(STORAGE_KEY_SESSION);
}

/* Helper: get current session (returns object or null) */
function getSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SESSION);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

/* When DOM is ready, detect which page we're on and wire up handlers */
document.addEventListener('DOMContentLoaded', function () {
  // We use a data attribute on .wrap to decide which page logic to run.
  const wrap = document.querySelector('.wrap');
  if (!wrap) return;
  const page = wrap.getAttribute('data-page');

  if (page === 'signup') {
    initSignupPage();
  } else if (page === 'login') {
    initLoginPage();
  } else if (page === 'welcome') {
    initWelcomePage();
  }
});

/* ------------------ SIGNUP PAGE ------------------ */
function initSignupPage() {
  const form = document.getElementById('signupForm');
  const usernameEl = document.getElementById('su-username');
  const passwordEl = document.getElementById('su-password');
  const passConfirmEl = document.getElementById('su-password-confirm');
  const msgEl = document.getElementById('signupMessage');

  // Ensure any existing message starts hidden
  hideElement(msgEl);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    hideElement(msgEl);

    const username = (usernameEl.value || '').trim();
    const password = (passwordEl.value || '').trim();
    const confirm = (passConfirmEl.value || '').trim();

    // Basic validation
    if (!username || !password || !confirm) {
      showMessage(msgEl, 'Please fill all fields.');
      return;
    }
    if (password !== confirm) {
      showMessage(msgEl, 'Passwords do not match.');
      passwordEl.value = '';
      passConfirmEl.value = '';
      passwordEl.focus();
      return;
    }

    // Optionally, you could check minimal password length
    if (password.length < 4) {
      showMessage(msgEl, 'Password must be at least 4 characters (demo rule).');
      passwordEl.value = '';
      passConfirmEl.value = '';
      passwordEl.focus();
      return;
    }

    // Save account to localStorage (demo only; insecure for real use)
    const account = { username, password };
    saveAccount(account);

    // Optionally set session immediately and redirect to welcome
    setSession(username);

    // Redirect to welcome page
    window.location.href = 'welcome.html';
  });
}

/* ------------------ LOGIN PAGE ------------------ */
function initLoginPage() {
  const form = document.getElementById('loginForm');
  const usernameEl = document.getElementById('username');
  const passwordEl = document.getElementById('password');
  const errorEl = document.getElementById('errorMessage');

  hideElement(errorEl);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    hideElement(errorEl);

    const username = (usernameEl.value || '').trim();
    const password = (passwordEl.value || '').trim();

    // Empty checks
    if (!username || !password) {
      if (!username && !password) {
        alert('Please enter your username and password.');
      } else if (!username) {
        alert('Please enter your username.');
        usernameEl.focus();
      } else {
        alert('Please enter your password.');
        passwordEl.focus();
      }
      return;
    }

    // Read saved account
    const saved = readSavedAccount();
    if (!saved) {
      // No account exists yet -> prompt to sign up
      showMessage(errorEl, 'No account found. Please create an account first.');
      return;
    }

    // Check credentials
    if (username === saved.username && password === saved.password) {
      // success -> create session and redirect
      setSession(username);
      window.location.href = 'welcome.html';
    } else {
      // incorrect credentials
      showMessage(errorEl, 'Username or password is incorrect. Please try again.');
      passwordEl.value = '';
      passwordEl.focus();
    }
  });
}

/* ------------------ WELCOME PAGE ------------------ */
function initWelcomePage() {
  const session = getSession();
  const welcomeText = document.getElementById('welcomeText');
  const logoutBtn = document.getElementById('logoutBtn');

  // If no active session, redirect back to login
  if (!session || !session.username) {
    // No session — send back to login
    window.location.href = 'index.html';
    return;
  }

  // Show personalized text
  welcomeText.textContent = `Welcome, ${session.username}! You are logged in.`;

  // Wire logout: clear session and go back to login
  logoutBtn.addEventListener('click', function (e) {
    e.preventDefault();
    clearSession();
    // Optionally keep user data in localStorage; we only clear session
    window.location.href = 'index.html';
  });
}

/* ------------------ UI helpers ------------------ */

/* showMessage: shows text inside element (for errors or small messages) */
function showMessage(el, text) {
  if (!el) return;
  el.textContent = text;
  el.hidden = false;
}

/* hideElement: hide and clear */
function hideElement(el) {
  if (!el) return;
  el.textContent = '';
  el.hidden = true;
}
