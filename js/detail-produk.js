
requireLogin(["pelanggan"]);
initializeStorage();

renderNavbar("shop");
renderFooter();

const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

const product = getProduct(productId);
const container = document.getElementById("productDetail");

if (!product) {
    container.innerHTML = `
        <div class="product-not-found">
            <h2>Product Not Found</h2>
            <p>Produk yang kamu cari tidak tersedia.</p>
            <a href="katalog.html">Back to Shop</a>
        </div>
    `;
} else {
    const categories = getData("kategori");

    const category = categories.find(
        item => item.id_kategori === product.id_kategori
    );

    const price = product.harga_promo > 0
        ? product.harga_promo
        : product.harga;

    let selectedSize = "";

    // EKSTENSI (tidak di SRS): Galeri foto produk
    const productGallery = [
        ...(product.galeri || [])
    ];

    if (product.foto && !productGallery.includes(product.foto)) {
        productGallery.unshift(product.foto);
    }

    let activeImage = productGallery[0] || "";

    function renderGallery() {
        return `
            <div class="product-gallery">

                <div class="main-product-image">
                    ${
                        activeImage
                        ? `<img src="${escapeHTML(activeImage)}"
                            alt="${escapeHTML(product.nama_produk)}">`
                        : `<div class="image-placeholder">🏅</div>`
                    }
                </div>

                ${
                    productGallery.length > 1
                    ? `
                        <div class="product-thumbnails">
                            ${productGallery.map((image, index) => `
                                <button
                                    type="button"
                                    class="thumbnail-button ${image === activeImage ? "active" : ""}"
                                    data-image-index="${index}"
                                >
                                    <img
                                        src="${escapeHTML(image)}"
                                        alt="Product image ${index + 1}"
                                    >
                                </button>
                            `).join("")}
                        </div>
                    `
                    : ""
                }

            </div>
        `;
    }

    function renderProduct() {
        container.innerHTML = `
            <div class="product-detail">

                <div id="productGallery">
                    ${renderGallery()}
                </div>

                <div class="product-info">

                    <p class="product-category">
                        ${category ? escapeHTML(category.nama_kategori) : "SPORTS"}
                    </p>

                    <h1>${escapeHTML(product.nama_produk)}</h1>

                    <div class="product-price">
                        ${formatRupiah(price)}
                    </div>

                    <p class="product-description">
                        ${escapeHTML(product.deskripsi || "High quality sports product designed for your performance.")}
                    </p>

                    <p class="product-stock">
                        Stock: ${product.stok}
                    </p>

                    ${
                        product.ukuran && product.ukuran.length > 0
                        ? `
                            <div class="product-options">
                                <label>SELECT SIZE</label>

                                <div class="size-options">
                                    ${product.ukuran.map(size => `
                                        <button
                                            type="button"
                                            class="size-button"
                                            data-size="${escapeHTML(size)}"
                                        >
                                            ${escapeHTML(size)}
                                        </button>
                                    `).join("")}
                                </div>
                            </div>
                        `
                        : ""
                    }

                    <div class="quantity-section">
                        <label for="productQuantity">QUANTITY</label>

                        <input
                            type="number"
                            id="productQuantity"
                            value="1"
                            min="1"
                            max="${product.stok}"
                        >
                    </div>

                    <div class="product-actions">
                        <button
                            type="button"
                            id="addToCart"
                            class="btn-primary"
                        >
                            ADD TO CART
                        </button>

                        <button
                            type="button"
                            id="addToFavorite"
                            class="btn-secondary"
                        >
                            ♡
                        </button>
                    </div>

                </div>
            </div>
        `;

        // Ganti foto utama melalui thumbnail
        const gallery = document.getElementById("productGallery");

        gallery.addEventListener("click", event => {
            const button = event.target.closest("[data-image-index]");

            if (!button) return;

            const index = Number(button.dataset.imageIndex);

            activeImage = productGallery[index];

            gallery.innerHTML = renderGallery();
        });

        // Pilih ukuran
        document.querySelectorAll(".size-button").forEach(button => {
            button.addEventListener("click", () => {
                document.querySelectorAll(".size-button").forEach(item => {
                    item.classList.remove("active");
                });

                button.classList.add("active");
                selectedSize = button.dataset.size;
            });
        });

        // Tambah ke keranjang
        document.getElementById("addToCart").addEventListener("click", () => {
            const quantity = Number(
                document.getElementById("productQuantity").value
            );

            if (!Number.isInteger(quantity) || quantity < 1) {
                showToast("Please enter a valid quantity.");
                return;
            }

            if (quantity > product.stok) {
                showToast("Insufficient stock.");
                return;
            }

            if (product.ukuran && product.ukuran.length > 0 && !selectedSize) {
                showToast("Please select a size.");
                return;
            }

            const cart = getData("keranjang");

            const existing = cart.find(item =>
                item.id_produk === product.id_produk &&
                (item.ukuran || "") === selectedSize
            );

            if (existing) {
                if (existing.jumlah + quantity > product.stok) {
                    showToast("Insufficient stock.");
                    return;
                }

                existing.jumlah += quantity;
            } else {
                cart.push({
                    id_produk: product.id_produk,
                    jumlah: quantity,
                    ukuran: selectedSize
                });
            }

            saveData("keranjang", cart);

            showToast("Product added to cart.");
        });

        // Tambah ke favorit
        document.getElementById("addToFavorite").addEventListener("click", () => {
            const favorites = getData("favorit");

            if (favorites.includes(product.id_produk)) {
                showToast("Product already in favorites.");
                return;
            }

            favorites.push(product.id_produk);

            saveData("favorit", favorites);

            showToast("Product added to favorites.");
        });
    }

    renderProduct();
}
