// API Base URL - adjust this to match your backend server
const API_BASE_URL = "http://localhost:5000/api";

// Check if user is already logged in
document.addEventListener("DOMContentLoaded", function () {
  const token = localStorage.getItem("token");
  const loginBtn = document.getElementById("loginBtn");
  const getStartedBtn = document.getElementById("getStartedBtn");

  if (token) {
    // User is logged in, redirect to dashboard
    window.location.href = "dashboard.html";
  }

  // Login button click handler
  if (loginBtn) {
    loginBtn.addEventListener("click", function () {
      window.location.href = "login.html";
    });
  }

  // Get Started button click handler
  if (getStartedBtn) {
    getStartedBtn.addEventListener("click", function () {
      window.location.href = "login.html";
    });
  }

  // Smooth scrolling for navigation links
  const navLinks = document.querySelectorAll('a[href^="#"]');
  navLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = this.getAttribute("href");
      const targetElement = document.querySelector(targetId);

      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: "smooth",
        });
      }
    });
  });
});

// Utility functions
function showMessage(message, type = "success") {
  const messageEl = document.createElement("div");
  messageEl.className = `${type}-message`;
  messageEl.textContent = message;
  messageEl.style.display = "block";

  document.body.appendChild(messageEl);

  // Auto remove after 3 seconds
  setTimeout(() => {
    messageEl.remove();
  }, 3000);
}

function hideMessage(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.style.display = "none";
  }
}

// Check authentication status
function isAuthenticated() {
  return localStorage.getItem("token") !== null;
}

// Redirect to login if not authenticated
function requireAuth() {
  if (!isAuthenticated()) {
    window.location.href = "login.html";
    return false;
  }
  return true;
}
