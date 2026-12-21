requireLogin(["pelanggan"]);

initializeStorage();

renderNavbar("shop");
renderFooter();

const productGrid = document.getElementById("productGrid");
const categoryFilters = document.getElementById("categoryFilters");
const productCount = document.getElementById("productCount");
const sortProducts = document.getElementById("sortProducts");
const pagination = document.getElementById("pagination");

const params = new URLSearchParams(window.location.search);

const searchKeyword = (params.get("search") || "").toLowerCase();
const selectedCategory = params.get("category");

const pageSize = 6;
let currentPage = 1;
let activeCategory = selectedCategory || "all";

function renderCategoryFilters() {
    const categories = getData("kategori");

    const options = [
        { id_kategori: "all", nama_kategori: "All Products" },
        ...categories
    ];

    categoryFilters.innerHTML = options.map(category => `
        <label class="filter-option">

            <input
                type="radio"
                name="category"
                value="${escapeHTML(category.id_kategori)}"
                ${activeCategory === category.id_kategori ? "checked" : ""}
            >

            ${escapeHTML(category.nama_kategori)}

        </label>
    `).join("");

    categoryFilters.querySelectorAll("input").forEach(input => {
        input.addEventListener("change", () => {
            activeCategory = input.value;
            currentPage = 1;
            renderProducts();
        });
    });
}

function getFilteredProducts() {
    let products = getData("produk");

    if (activeCategory !== "all") {
        products = products.filter(product => {
            const category = getData("kategori").find(
                item => item.id_kategori === product.id_kategori
            );

            return product.id_kategori === activeCategory ||
                category?.nama_kategori.toLowerCase() ===
                activeCategory.toLowerCase();
        });
    }

    if (searchKeyword) {
        products = products.filter(product =>
            product.nama_produk.toLowerCase().includes(searchKeyword)
        );
    }

    const sortValue = sortProducts.value;

    if (sortValue === "low") {
        products.sort((a, b) =>
            (a.harga_promo || a.harga) -
            (b.harga_promo || b.harga)
        );
    }

    if (sortValue === "high") {
        products.sort((a, b) =>
            (b.harga_promo || b.harga) -
            (a.harga_promo || a.harga)
        );
    }

    if (sortValue === "name") {
        products.sort((a, b) =>
            a.nama_produk.localeCompare(b.nama_produk)
        );
    }

    return products;
}

function renderProducts() {
    const products = getFilteredProducts();

    const totalPages = Math.ceil(products.length / pageSize);

    if (currentPage > totalPages && totalPages > 0) {
        currentPage = totalPages;
    }

    const startIndex = (currentPage - 1) * pageSize;

    const visibleProducts = products.slice(
        startIndex,
        startIndex + pageSize
    );

    productCount.textContent =
        `${products.length} products found`;

    if (visibleProducts.length === 0) {
        productGrid.innerHTML = `
            <p class="empty-products">
                No products found.
            </p>
        `;
    } else {
        productGrid.innerHTML = visibleProducts
            .map(product => renderProductCard(product))
            .join("");
    }

    renderPagination(totalPages);
}

function renderPagination(totalPages) {
    if (totalPages <= 1) {
        pagination.innerHTML = "";
        return;
    }

    let html = "";

    for (let i = 1; i <= totalPages; i++) {
        html += `
            <button
                class="${currentPage === i ? "active" : ""}"
                data-page="${i}"
                aria-label="Page ${i}"
                ${currentPage === i ? 'aria-current="page"' : ""}
            >
                ${i}
            </button>
        `;
    }

    pagination.innerHTML = html;

    pagination.querySelectorAll("button").forEach(button => {
        button.addEventListener("click", () => {
            currentPage = Number(button.dataset.page);
            renderProducts();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    });
}

sortProducts.addEventListener("change", () => {
    currentPage = 1;
    renderProducts();
});

renderCategoryFilters();
renderProducts();