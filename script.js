// Capturando elementos do DOM
const form = document.getElementById("productForm");
const nameInput = document.getElementById("name");
const quantityInput = document.getElementById("quantity");
const tableBody = document.getElementById("productTable");
const totalProducts = document.getElementById("totalProducts");
const searchInput = document.getElementById("searchInput");
const toggleTheme = document.getElementById("toggleTheme");
const exportBtn = document.getElementById("exportCSV");

// Inicializando produtos com dados do LocalStorage ou array vazio
let products = JSON.parse(localStorage.getItem("products")) || [];

// Renderização inicial
renderTable();

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = nameInput.value;
    const quantity = parseInt(quantityInput.value);

    products.push({ name, quantity });
    
    form.reset();
    renderTable();
});

function renderTable() {
    tableBody.innerHTML = "";
    
    // Atualiza o texto de total de produtos e salva no LocalStorage
    totalProducts.textContent = `Total de produtos cadastrados: ${products.length}`;
    localStorage.setItem("products", JSON.stringify(products));

    // Atualização de KPIs
    const totalStock = products.reduce((sum, product) => sum + product.quantity, 0);
    const lowStockCount = products.filter(product => product.quantity < 5).length;

    document.getElementById("kpiTotalProducts").textContent = products.length;
    document.getElementById("kpiTotalStock").textContent = totalStock;
    document.getElementById("kpiLowStock").textContent = lowStockCount;

    // Filtra e renderiza os produtos na tabela
    const searchTerm = searchInput.value.toLowerCase();
    
    products.forEach((product, index) => {
        if (!product.name.toLowerCase().includes(searchTerm)) return;

        const row = document.createElement("tr");
        const lowStockClass = product.quantity < 5 ? "low-stock" : "";

        row.innerHTML = `
            <td>${product.name}</td>
            <td class="${lowStockClass}">${product.quantity}</td>
            <td>
                <button class="action-btn add" onclick="increaseQuantity(${index})">+</button>
                <button class="action-btn remove" onclick="decreaseQuantity(${index})">-</button>
                <button class="action-btn remove" onclick="deleteProduct(${index})">🗑</button>
            </td>
        `;

        tableBody.appendChild(row);
    });
}

// Funções de ação dos botões
function increaseQuantity(index) {
    products[index].quantity++;
    renderTable();
}

function decreaseQuantity(index) {
    if (products[index].quantity > 0) {
        products[index].quantity--;
    }
    renderTable();
}

function deleteProduct(index) {
    products.splice(index, 1);
    renderTable();
}

// Eventos extras
searchInput.addEventListener("input", renderTable);

toggleTheme.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
});

exportBtn.addEventListener("click", () => {
    let csv = "Produto,Quantidade\n";
    products.forEach(product => {
        csv += `${product.name},${product.quantity}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "relatorio_estoque.csv";
    a.click();

    window.URL.revokeObjectURL(url);
});