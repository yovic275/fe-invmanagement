// Homepage JavaScript functionality

// DOM Content Loaded
document.addEventListener("DOMContentLoaded", function () {
  initializeHomepage();
});

// Initialize homepage functionality
function initializeHomepage() {
  setupSmoothScrolling();
  setupNavbarScrollEffect();
  setupAnimations();
  showWelcomeMessage();
}

// Smooth scrolling for anchor links
function setupSmoothScrolling() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const target = document.querySelector(this.getAttribute("href"));
      if (target) {
        e.preventDefault();

        // Account for fixed navbar height
        const navbarHeight = document.querySelector(".navbar").offsetHeight;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navbarHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: "smooth",
        });

        // Close mobile navbar if open
        const navbarCollapse = document.querySelector(".navbar-collapse");
        if (navbarCollapse.classList.contains("show")) {
          bootstrap.Collapse.getInstance(navbarCollapse).hide();
        }
      }
    });
  });
}

// Navbar scroll effect
function setupNavbarScrollEffect() {
  const navbar = document.querySelector(".navbar");

  window.addEventListener("scroll", function () {
    if (window.scrollY > 50) {
      navbar.classList.add("shadow");
    } else {
      navbar.classList.remove("shadow");
    }
  });
}

// Setup scroll animations
function setupAnimations() {
  // Intersection Observer for feature cards animation
  const observerOptions = {
    threshold: 0.2,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("fade-in-up");
        observer.unobserve(entry.target); // Only animate once
      }
    });
  }, observerOptions);

  // Observe feature cards
  document.querySelectorAll(".feature-card").forEach((card, index) => {
    card.style.opacity = "0";
    card.style.transform = "translateY(30px)";
    card.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
    observer.observe(card);
  });
}

// Demo functionality
function showDemo() {
  showNotification('Demo video would play here. Click "Get Started" to try the live demo!', "info");
}

function scheduleDemo() {
  showNotification('Demo scheduling feature coming soon! For now, click "Get Started" to try the application.', "info");
}

// Notification system
function showNotification(message, type = "info") {
  // Remove existing notification
  const existing = document.querySelector(".notification");
  if (existing) {
    existing.remove();
  }

  const notification = createNotificationElement(message, type);
  document.body.appendChild(notification);

  // Show notification
  setTimeout(() => {
    notification.classList.add("show");
  }, 100);

  // Auto remove after 5 seconds
  setTimeout(() => {
    hideNotification(notification);
  }, 5000);
}

function createNotificationElement(message, type) {
  const notification = document.createElement("div");
  notification.className = `notification ${type}`;

  const iconMap = {
    info: "fas fa-info-circle",
    success: "fas fa-check-circle",
    warning: "fas fa-exclamation-circle",
    error: "fas fa-times-circle",
  };

  notification.innerHTML = `
        <i class="${iconMap[type] || iconMap.info}"></i>
        <span>${message}</span>
        <button class="btn-close" onclick="hideNotification(this.parentElement)">
            <i class="fas fa-times"></i>
        </button>
    `;

  return notification;
}

function hideNotification(notification) {
  if (notification && notification.parentElement) {
    notification.classList.remove("show");
    setTimeout(() => {
      if (notification.parentElement) {
        notification.remove();
      }
    }, 300);
  }
}

// Show welcome message
function showWelcomeMessage() {
  setTimeout(() => {
    showNotification('Welcome to InventoryPro! Click "Get Started" to begin your journey.', "success");
  }, 1500);
}

// Handle keyboard shortcuts
document.addEventListener("keydown", function (e) {
  // Escape key closes notifications
  if (e.key === "Escape") {
    const notification = document.querySelector(".notification");
    if (notification) {
      hideNotification(notification);
    }
  }

  // Ctrl/Cmd + K for quick navigation to login
  if ((e.ctrlKey || e.metaKey) && e.key === "k") {
    e.preventDefault();
    window.location.href = "login.html";
  }
});

// Add click handlers for CTA buttons
document.addEventListener("click", function (e) {
  // Handle demo buttons
  if (e.target.classList.contains("demo-btn") || e.target.closest(".demo-btn")) {
    e.preventDefault();
    showDemo();
  }

  // Handle schedule demo buttons
  if (e.target.classList.contains("schedule-btn") || e.target.closest(".schedule-btn")) {
    e.preventDefault();
    scheduleDemo();
  }
});

// Update page title dynamically
function updatePageTitle() {
  let title = "InventoryPro - Smart Inventory Management";

  if (document.hidden) {
    title = "📦 Come back to InventoryPro!";
  }

  document.title = title;
}

// Handle page visibility changes
document.addEventListener("visibilitychange", updatePageTitle);

// Preload important pages
function preloadPages() {
  const pagesToPreload = ["login.html", "dashboard.html"];

  pagesToPreload.forEach((page) => {
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.href = page;
    document.head.appendChild(link);
  });
}

// Initialize preloading after page load
window.addEventListener("load", preloadPages);
