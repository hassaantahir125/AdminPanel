function showPage(pageId) {
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    document.getElementById(pageId).classList.add("active");

    // Remove 'active' from all sidebar buttons
    document.querySelectorAll(".sidebar button").forEach(btn => btn.classList.remove("active"));

    // Add 'active' to the clicked button (matching pageId)
    const activeBtn = document.querySelector(`[onclick="showPage('${pageId}')"], #${pageId}Btn`);
    if (activeBtn) activeBtn.classList.add("active");

    if (pageId === "users") loadUsers();
    if (pageId === "orders") loadOrders();
    if (pageId === "products") getProducts();
    if (pageId === "dashboard") loadStats();
}

// let dashboardBtn = document.getElementById("dashboardBtn")
// dashboardBtn.addEventListener("click",()=>{
//     dashboardBtn.classList.add("active")
//     return showPage('dashboard')
// })

// Dashboard stats
async function loadStats() {
    let users = await fetch("https://dummyjson.com/users").then(res => res.json());
    let products = await fetch("https://dummyjson.com/products").then(res => res.json());
    let orders = await fetch("https://dummyjson.com/carts").then(res => res.json());

    let statsHTML = `
        <div class="card">Total Users: ${users.total}</div>
        <div class="card">Total Products: ${products.total}</div>
        <div class="card">Total Orders: ${orders.total}</div>
      `;
    document.getElementById("statsContainer").innerHTML = statsHTML;
}

// Users
async function loadUsers() {
    let data = await fetch("https://dummyjson.com/users").then(res => res.json());
    let rows = data.users.map(u => `<tr><td>${u.id}</td><td>${u.firstName} ${u.lastName}</td><td>${u.email}</td></tr>`).join("");
    document.querySelector("#usersTable tbody").innerHTML = rows;
}

// Orders
async function loadOrders() {
    let data = await fetch("https://dummyjson.com/carts?limit=5").then(res => res.json());
    let items = data.carts.map(o => `<li>Order #${o.id} - Total: $${o.total}</li>`).join("");
    document.getElementById("ordersList").innerHTML = items;
}

// Products 
let URL = "https://dummyjson.com/products";
let currentPage = 1;
let limit = 10;
let totalProducts = 0;

async function getProducts() {
    try {
        let loaderTimeout = setTimeout(showLoader, 300);

        const skip = (currentPage - 1) * limit;
        const response = await fetch(`${URL}?limit=${limit}&skip=${skip}`);
        if (!response.ok) throw new Error("Network response was not ok");

        const data = await response.json();
        totalProducts = data.total;
        let products = data.products;

        renderProducts(products);
        renderPagination();

        clearTimeout(loaderTimeout);
        hideLoader();
    } catch (error) {
        console.error("Error:", error);
    }
}

function renderProducts(products) {
    const productsContainer = document.getElementById("productsGrid");
    productsContainer.innerHTML = "";

    products.forEach((item) => {
        const div = document.createElement("div");
        div.classList.add("product-card");
        div.innerHTML = `
          <img src="${item.thumbnail}" alt="${item.title}">
          <div class="info">
            <h4>${item.title}</h4>
            <p>$${item.price}</p>
          </div>
        `;
        productsContainer.appendChild(div);
    });
}

function renderPagination() {
    const paginationContainer = document.getElementById("pagination");
    paginationContainer.innerHTML = "";

    const totalPages = Math.ceil(totalProducts / limit);

    const prevBtn = document.createElement("button");
    prevBtn.textContent = "Prev";
    prevBtn.disabled = currentPage === 1;
    prevBtn.onclick = () => {
        currentPage--;
        getProducts();
    };
    paginationContainer.appendChild(prevBtn);

    for (let i = 1; i <= totalPages; i++) {
        const pageBtn = document.createElement("button");
        pageBtn.textContent = i;
        pageBtn.onclick = () => {
            currentPage = i;
            getProducts();
        };
        if (currentPage === i) pageBtn.classList.add("active");
        paginationContainer.appendChild(pageBtn);
    }

    const nextBtn = document.createElement("button");
    nextBtn.textContent = "Next";
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.onclick = () => {
        currentPage++;
        getProducts();
    };
    paginationContainer.appendChild(nextBtn);
}

function showLoader() {
    document.getElementById("loader").style.display = "flex";
}
function hideLoader() {
    document.getElementById("loader").style.display = "none";
}


loadStats();
