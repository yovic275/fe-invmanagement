// API Base URL - adjust this to match your backend server
const API_BASE_URL = "http://localhost:5000/api";

// Global variables
let currentItems = [];
let editingItemId = null;

document.addEventListener("DOMContentLoaded", function () {
  // Check authentication
  if (!isAuthenticated()) {
    window.location.href = "login.html";
    return;
  }

  // Initialize dashboard
  initializeDashboard();

  // Load user data and items
  loadUserData();
  loadItems();

  // Set up event listeners
  setupEventListeners();
});

// Initialize dashboard elements
function initializeDashboard() {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "login.html";
    return;
  }
}

// Setup all event listeners
function setupEventListeners() {
  // Logout button
  document.getElementById("logoutBtn").addEventListener("click", logout);

  // Add item button
  document.getElementById("addItemBtn").addEventListener("click", showAddModal);

  // Modal close buttons
  document.getElementById("closeModal").addEventListener("click", closeModal);

  // Item form submission
  document.getElementById("itemForm").addEventListener("submit", handleItemSubmit);

  // Search functionality
  document.getElementById("searchInput").addEventListener("input", handleSearch);

  // Modal overlay click to close
  document.getElementById("itemModal").addEventListener("click", function (e) {
    if (e.target === this) {
      closeModal();
    }
  });

  document.getElementById("deleteModal").addEventListener("click", function (e) {
    if (e.target === this) {
      closeDeleteModal();
    }
  });
}

// Load user data
async function loadUserData() {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/users/me`, {
      headers: {
        "x-auth-token": token,
      },
    });

    if (response.ok) {
      const user = await response.json();
      document.getElementById("welcomeUser").textContent = `Welcome, ${user.username}!`;
    }
  } catch (error) {
    console.error("Error loading user data:", error);
  }
}

// Load all items
async function loadItems() {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/items`, {
      headers: {
        "x-auth-token": token,
      },
    });

    if (response.ok) {
      currentItems = await response.json();
      displayItems(currentItems);
      updateStats(currentItems);
    } else {
      throw new Error("Failed to load items");
    }
  } catch (error) {
    console.error("Error loading items:", error);
    showError("Failed to load items. Please try again.");
  }
}

// Display items in the grid
function displayItems(items) {
  const itemsContainer = document.getElementById("itemsContainer");
  const noItems = document.getElementById("noItems");

  if (items.length === 0) {
    itemsContainer.style.display = "none";
    noItems.style.display = "block";
    return;
  }

  itemsContainer.style.display = "grid";
  noItems.style.display = "none";

  itemsContainer.innerHTML = items
    .map(
      (item) => `
        <div class="item-card" data-item-id="${item._id}">
            <div class="item-header">
                <h3>${escapeHtml(item.name)}</h3>
                <div class="item-actions">
                    <button class="item-btn edit-btn" onclick="editItem('${item._id}')" title="Edit">✏️</button>
                    <button class="item-btn delete-btn" onclick="showDeleteModal('${item._id}')" title="Delete">🗑️</button>
                </div>
            </div>
            <div class="item-info">
                <p>${escapeHtml(item.description || "No description")}</p>
            </div>
            <div class="item-meta">
                <span class="item-price">$${parseFloat(item.price).toFixed(2)}</span>
                <span class="item-quantity">Qty: ${item.quantity}</span>
            </div>
        </div>
    `
    )
    .join("");
}

// Update dashboard statistics
function updateStats(items) {
  const totalItems = items.length;
  const totalValue = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const lowStock = items.filter((item) => item.quantity < 10).length;

  document.getElementById("totalItems").textContent = totalItems;
  document.getElementById("totalValue").textContent = `$${totalValue.toFixed(2)}`;
  document.getElementById("lowStock").textContent = lowStock;
}

// Handle search functionality
function handleSearch(e) {
  const searchTerm = e.target.value.toLowerCase();
  const filteredItems = currentItems.filter((item) => item.name.toLowerCase().includes(searchTerm) || (item.description && item.description.toLowerCase().includes(searchTerm)));
  displayItems(filteredItems);
}

// Show add item modal
function showAddModal() {
  editingItemId = null;
  document.getElementById("modalTitle").textContent = "Add New Item";
  document.getElementById("submitBtn").textContent = "Add Item";
  clearForm();
  document.getElementById("itemModal").style.display = "flex";
}

// Edit item
function editItem(itemId) {
  const item = currentItems.find((i) => i._id === itemId);
  if (!item) return;

  editingItemId = itemId;
  document.getElementById("modalTitle").textContent = "Edit Item";
  document.getElementById("submitBtn").textContent = "Update Item";

  // Populate form with item data
  document.getElementById("itemName").value = item.name;
  document.getElementById("itemDescription").value = item.description || "";
  document.getElementById("itemQuantity").value = item.quantity;
  document.getElementById("itemPrice").value = item.price;

  document.getElementById("itemModal").style.display = "flex";
}

// Show delete confirmation modal
function showDeleteModal(itemId) {
  editingItemId = itemId;
  document.getElementById("deleteModal").style.display = "flex";

  // Set up confirm delete button
  document.getElementById("confirmDeleteBtn").onclick = function () {
    deleteItem(itemId);
  };
}

// Close item modal
function closeModal() {
  document.getElementById("itemModal").style.display = "none";
  clearForm();
  editingItemId = null;
}

// Close delete modal
function closeDeleteModal() {
  document.getElementById("deleteModal").style.display = "none";
  editingItemId = null;
}

// Clear form fields
function clearForm() {
  document.getElementById("itemForm").reset();
}

// Handle item form submission
async function handleItemSubmit(e) {
  e.preventDefault();

  const formData = new FormData(e.target);
  const itemData = {
    name: formData.get("name").trim(),
    description: formData.get("description").trim(),
    quantity: parseInt(formData.get("quantity")),
    price: parseFloat(formData.get("price")),
  };

  // Validation
  if (!itemData.name) {
    showError("Item name is required");
    return;
  }

  if (itemData.quantity < 0) {
    showError("Quantity cannot be negative");
    return;
  }

  if (itemData.price < 0) {
    showError("Price cannot be negative");
    return;
  }

  // Disable submit button
  const submitBtn = document.getElementById("submitBtn");
  submitBtn.disabled = true;
  submitBtn.textContent = editingItemId ? "Updating..." : "Adding...";

  try {
    if (editingItemId) {
      await updateItem(editingItemId, itemData);
    } else {
      await createItem(itemData);
    }

    closeModal();
    await loadItems(); // Reload items to update display

    showSuccess(editingItemId ? "Item updated successfully!" : "Item added successfully!");
  } catch (error) {
    showError(error.message || "Failed to save item");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = editingItemId ? "Update Item" : "Add Item";
  }
}

// Create new item
async function createItem(itemData) {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_BASE_URL}/items`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-auth-token": token,
    },
    body: JSON.stringify(itemData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.msg || "Failed to create item");
  }

  return response.json();
}

// Update existing item
async function updateItem(itemId, itemData) {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_BASE_URL}/items/${itemId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "x-auth-token": token,
    },
    body: JSON.stringify(itemData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.msg || "Failed to update item");
  }

  return response.json();
}

// Delete item
async function deleteItem(itemId) {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/items/${itemId}`, {
      method: "DELETE",
      headers: {
        "x-auth-token": token,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.msg || "Failed to delete item");
    }

    closeDeleteModal();
    await loadItems(); // Reload items to update display
    showSuccess("Item deleted successfully!");
  } catch (error) {
    showError(error.message || "Failed to delete item");
    closeDeleteModal();
  }
}

// Logout function
function logout() {
  localStorage.removeItem("token");
  showSuccess("Logged out successfully!");
  setTimeout(() => {
    window.location.href = "index.html";
  }, 1000);
}

// Utility functions
function isAuthenticated() {
  return localStorage.getItem("token") !== null;
}

function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, function (m) {
    return map[m];
  });
}

function showError(message) {
  const errorMessage = document.getElementById("errorMessage");
  const successMessage = document.getElementById("successMessage");

  successMessage.style.display = "none";
  errorMessage.textContent = message;
  errorMessage.style.display = "block";

  setTimeout(() => {
    errorMessage.style.display = "none";
  }, 5000);
}

function showSuccess(message) {
  const errorMessage = document.getElementById("errorMessage");
  const successMessage = document.getElementById("successMessage");

  errorMessage.style.display = "none";
  successMessage.textContent = message;
  successMessage.style.display = "block";

  setTimeout(() => {
    successMessage.style.display = "none";
  }, 3000);
}
