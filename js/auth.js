// API Base URL
const API_BASE_URL = "http://localhost:5000/api";

// Auth mode state
let isLoginMode = true;

// Wait for DOM to load
document.addEventListener("DOMContentLoaded", function () {
  console.log("🌐 DOM loaded, initializing auth page...");

  // Check if user is already logged in
  const token = localStorage.getItem("token");
  if (token) {
    console.log("🔄 User already logged in, redirecting...");
    window.location.href = "dashboard.html";
    return;
  }

  // Test API connection
  testAPIConnection();

  // Initialize form elements with safety checks
  initializeFormElements();
});

// Safely get DOM elements
function getElement(id) {
  const element = document.getElementById(id);
  if (!element) {
    console.error(`❌ Element not found: ${id}`);
  }
  return element;
}

// Initialize all form elements
function initializeFormElements() {
  const authForm = getElement("authForm");
  const switchLink = getElement("switchLink");

  if (!authForm) {
    console.error("❌ Auth form not found!");
    return;
  }

  // Form submission handler
  authForm.addEventListener("submit", handleFormSubmit);

  // Switch link handler
  if (switchLink) {
    switchLink.addEventListener("click", function (e) {
      e.preventDefault();
      toggleAuthMode();
    });
  }

  // Initialize UI
  updateUI();
}

// Handle form submission
async function handleFormSubmit(e) {
  e.preventDefault();
  console.log("📝 Form submitted");

  const usernameEl = getElement("username");
  const passwordEl = getElement("password");
  const submitBtn = getElement("authSubmitBtn");

  if (!usernameEl || !passwordEl) {
    showError("Form elements not found");
    return;
  }

  const username = usernameEl.value.trim();
  const password = passwordEl.value;

  // Validation
  if (!username || !password) {
    showError("Please fill in all fields");
    return;
  }

  if (username.length < 3) {
    showError("Username must be at least 3 characters long");
    return;
  }

  if (password.length < 6) {
    showError("Password must be at least 6 characters long");
    return;
  }

  // Disable submit button
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = isLoginMode ? "Logging in..." : "Creating account...";
  }

  hideMessages();

  try {
    if (isLoginMode) {
      await loginUser(username, password);
    } else {
      await registerUser(username, password);
    }
  } catch (error) {
    console.error("❌ Auth error:", error);
    showError(error.message || "An error occurred. Please try again.");
  } finally {
    // Re-enable submit button
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = isLoginMode ? "Login" : "Sign Up";
    }
  }
}

// Toggle between login and register modes
function toggleAuthMode() {
  isLoginMode = !isLoginMode;
  updateUI();
  clearForm();
  hideMessages();
}

// Update UI based on current auth mode
function updateUI() {
  const authTitle = getElement("authTitle");
  const authSubtitle = getElement("authSubtitle");
  const authSubmitBtn = getElement("authSubmitBtn");
  const switchText = getElement("switchText");

  if (authTitle) {
    authTitle.textContent = isLoginMode ? "Login to Your Account" : "Create New Account";
  }

  if (authSubtitle) {
    authSubtitle.textContent = isLoginMode ? "Welcome back! Please enter your credentials." : "Join us today! Please fill in your details.";
  }

  if (authSubmitBtn) {
    authSubmitBtn.textContent = isLoginMode ? "Login" : "Sign Up";
  }

  if (switchText) {
    switchText.innerHTML = isLoginMode ? 'Don\'t have an account? <a href="#" id="switchLink">Sign up here</a>' : 'Already have an account? <a href="#" id="switchLink">Login here</a>';

    // Re-attach event listener to new switch link
    const newSwitchLink = getElement("switchLink");
    if (newSwitchLink) {
      newSwitchLink.addEventListener("click", function (e) {
        e.preventDefault();
        toggleAuthMode();
      });
    }
  }
}

// Test API connection
async function testAPIConnection() {
  console.log("🌐 Testing API connection...");
  try {
    const response = await fetch("http://localhost:5000");
    const data = await response.json();
    console.log("✅ API connection successful:", data);
    return true;
  } catch (error) {
    console.error("❌ API connection failed:", error);
    showError("Cannot connect to server. Please ensure backend is running on port 5000.");
    return false;
  }
}

// Register user
async function registerUser(username, password) {
  console.log("🔥 Attempting registration...");

  try {
    const response = await fetch(`${API_BASE_URL}/users/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();
    console.log("📥 Register response:", data);

    if (!response.ok) {
      throw new Error(data.msg || "Registration failed");
    }

    showSuccess("Account created successfully! Please login with your credentials.");

    // Switch to login mode
    setTimeout(() => {
      isLoginMode = true;
      updateUI();
      clearForm();
      hideMessages();
    }, 2000);
  } catch (error) {
    console.error("❌ Registration error:", error);
    throw error;
  }
}

// Login user
async function loginUser(username, password) {
  console.log("🔥 Attempting login...");

  try {
    const response = await fetch(`${API_BASE_URL}/users/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();
    console.log("📥 Login response:", data);

    if (!response.ok) {
      throw new Error(data.msg || "Login failed");
    }

    // Store token
    localStorage.setItem("token", data.token);

    showSuccess("Login successful! Redirecting...");

    // Redirect to dashboard
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 1500);
  } catch (error) {
    console.error("❌ Login error:", error);
    throw error;
  }
}

// Clear form inputs
function clearForm() {
  const usernameEl = getElement("username");
  const passwordEl = getElement("password");

  if (usernameEl) usernameEl.value = "";
  if (passwordEl) passwordEl.value = "";
}

// Show error message
function showError(message) {
  const errorMessage = getElement("errorMessage");
  const successMessage = getElement("successMessage");

  if (successMessage) successMessage.style.display = "none";
  if (errorMessage) {
    errorMessage.textContent = message;
    errorMessage.style.display = "block";

    setTimeout(() => {
      errorMessage.style.display = "none";
    }, 5000);
  }
}

// Show success message
function showSuccess(message) {
  const errorMessage = getElement("errorMessage");
  const successMessage = getElement("successMessage");

  if (errorMessage) errorMessage.style.display = "none";
  if (successMessage) {
    successMessage.textContent = message;
    successMessage.style.display = "block";

    setTimeout(() => {
      successMessage.style.display = "none";
    }, 5000);
  }
}

// Hide all messages
function hideMessages() {
  const errorMessage = getElement("errorMessage");
  const successMessage = getElement("successMessage");

  if (errorMessage) errorMessage.style.display = "none";
  if (successMessage) successMessage.style.display = "none";
}
