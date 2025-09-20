const addItemBtn = document.getElementById("add-item-btn");
const addItemFormContainer = document.getElementById("add-item-form-container");
const editItemFormContainer = document.getElementById("edit-item-form-container");
const addItemForm = document.getElementById("add-item-form");
const editItemForm = document.getElementById("edit-item-form");
const cancelAddBtn = document.getElementById("cancel-add");
const cancelEditBtn = document.getElementById("cancel-edit");
const itemsList = document.getElementById("items-list");
const noItemsMessage = document.getElementById("no-items-message");

function loadItems() {
    const token = localStorage.getItem("token");

    fetch(`${API_URL}/items`, {
        method: "GET",
        headers: {
            "x-auth-token": token,
        },
    })
        .then((response) => {
            if (!response.ok) {
                throw new Error("Failed to load items");
            }
            return response.json();
        })
        .then((items) => {
            displayItems(items);
        })
        .catch((error) => {
            console.log("error loading items:", error);
        });
}

function displayItems(items) {
    itemsList.innerHTML = "";

    if (items.length === 0){
        noItemsMessage.style.display = "block";
        document.getElementById("items-table").style.display = "none";
    } else {
        noItemsMessage.style.display = "none";
        document.getElementById("items-table").style.display = "table";

        items.forEach((item) => {
            const row = document.createElement("tr");
            row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.description || "-"}</td>
            <td>${item.quantity}</td>
            <td>${item.price.toFixed(2)}</td>
            <td class="action-buttons">
                <button class="btn btn-primary edit-btn" data-id="${item._id || item.id}">Edit</button>
                <button class="btn btn-danger delete-btn" data-id="${item._id || item.id}">Delete</button>
            </td>
            `;
        itemsList.appendChild(row);
        });

        document.querySelectorAll(".edit-btn").forEach((button) => {
            button.addEventListener("click",  () => {
                const itemId = button.getAttribute("data-id");
                getItemForEdit(itemId);
            });
        });

        document.querySelectorAll(".delete-btn").forEach((button) => {
            button.addEventListener("click", () => {
                const itemId = button.getAttribute("data-id"); 
                if (confirm("Are you sure you want to delete this item?")) {
                    deleteItem(itemId);
                }
            });
        });
    }
}

function addItem(itemData) {
    const token = localStorage.getItem("token");

    fetch(`${API_URL}/items`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
        },
        body: JSON.stringify(itemData),
    })
        .then((response) => {
            if(!response.ok) {
                return response.json().then((data) => {
                    throw new Error(data.msg || "Failed to add item")
                })
            }
            return response.json()
        })
        .then(() => {
            addItemForm.reset();
            addItemFormContainer.style.display = "none";

            loadItems();
        })
        .catch((error) => {
            alert(error.message);
        });
}

function getItemForEdit(itemId) {
    const token = localStorage.getItem("token")

    fetch(`${API_URL}/items/${itemId}`, {
        method: "GET",
        headers: {
            "x-auth-token": token,
        },
    })
        .then((response) => {
            if(!response.ok) {
                throw new Error("Failed to get item")
            }
            return response.json()
        })
        .then((item) => {
            document.getElementById("edit-item-id").value = item._id || item.id;
            document.getElementById("edit-item-name").value = item.name;
            document.getElementById("edit-item-description").value = item.description || "";
            document.getElementById("edit-item-quantity").value = item.quantity;
            document.getElementById("edit-item-price").value = item.price;

            editItemFormContainer.style.display = "block";

            editItemFormContainer.scrollIntoView({behavior: "smooth"});
        })
        .catch((error) => {
            console.error("Error getting item:", error);
            alert("Failed to get item details");
        });
}

function updateItem(itemId, itemData) {
    const token = localStorage.getItem("token")

    fetch(`${API_URL}/items/${itemId}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
        },
        body: JSON.stringify(itemData),
    })
        .then((response) => {
            if (!response.ok) {
                return response.json().then((data) => {
                    throw new Error(data.msg || "Failed to update item");
                });
            }
            return response.json();
        })
        .then(() => {
            editItemForm.reset();
            editItemFormContainer.style.display = "none";

            loadItems();
        })
        .catch((error) => {
            alert(error.message);
        });
}

function deleteItem(itemId) {
    const token = localStorage.getItem("token")

    fetch(`${API_URL}/items/${itemId}`, {
        method: "DELETE",
        headers: {
            "x-auth-token": token
        },
    })
        .then((response) => {
            if (!response.ok) {
                return response.text().then((text) => {
                    try {
                        const data = JSON.parse(text);
                        throw new Error(data.msg || "Failed to delete item");
                    } catch (e) {
                        throw new Error(text || "Failed to delete item");
                    }
                });
            }
            return response.json();
        })
        .then(() => {
            loadItems();
        })
        .catch((error) => {
            console.error("Delete error:", error);
            alert(error.message || "An error occured while deleting the item");
        });
} 

addItemBtn.addEventListener("click", () => {
    addItemFormContainer.style.display = "block";
    addItemFormContainer.scrollIntoView({behavior: "smooth"})
})

cancelAddBtn.addEventListener("click", () => {
    addItemForm.reset();
    addItemFormContainer.style.display = "none"
})

cancelEditBtn.addEventListener("click", () => {
    editItemForm.reset();
    editItemFormContainer.style.display = "none";
});

addItemForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const itemData = {
        name: document.getElementById("item-name").value,
        description: document.getElementById("item-description").value,
        quantity: parseInt(document.getElementById("item-quantity").value),
        price: parseFloat(document.getElementById("item-price").value),
    };

    addItem(itemData);
});

editItemForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const itemId = document.getElementById("edit-item-id").value;
    const itemData = {
        name: document.getElementById("edit-item-name").value,
        description: document.getElementById("edit-item-description").value,
        quantity: parseInt(document.getElementById("edit-item-quantity").value),
        price: parseFloat(document.getElementById("edit-item-price").value),
    };

    updateItem(itemId, itemData);
});