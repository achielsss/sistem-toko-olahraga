
requireLogin(["pelanggan"]);
initializeStorage();

renderNavbar("wishlist");
renderFooter();

const wishlistProducts = document.getElementById("wishlistProducts");

function renderWishlist() {
    const favorites = getData("favorit");

    const products = favorites
        .map(id => getProduct(id))
        .filter(product => product !== null);

    if (products.length === 0) {
        wishlistProducts.innerHTML = `
            <div class="wishlist-empty">
                <h2>Your wishlist is empty</h2>
                <p>You haven't added any favorite products yet.</p>
                <a href="katalog.html">EXPLORE PRODUCTS</a>
            </div>
        `;
        return;
    }

    wishlistProducts.innerHTML = products.map(product => {
        const price = product.harga_promo > 0
            ? product.harga_promo
            : product.harga;

        return `
            <article class="wishlist-card">

                <div class="wishlist-image">
                    ${
                        product.foto
                        ? `<img src="${escapeHTML(product.foto)}" alt="${escapeHTML(product.nama_produk)}">`
                        : "🏅"
                    }
                </div>

                <div class="wishlist-info">
                    <h3>${escapeHTML(product.nama_produk)}</h3>

                    <div class="wishlist-price">
                        ${formatRupiah(price)}
                    </div>

                    <div class="wishlist-actions">

                        <a
                            href="detail-produk.html?id=${encodeURIComponent(product.id_produk)}"
                            class="wishlist-detail"
                        >
                            VIEW DETAILS
                        </a>

                        <button
                            class="wishlist-cart"
                            data-action="cart"
                            data-id="${product.id_produk}"
                        >
                            ADD TO CART
                        </button>

                    </div>

                    <button
                        class="wishlist-remove"
                        data-action="remove"
                        data-id="${product.id_produk}"
                    >
                        REMOVE FROM WISHLIST
                    </button>
                </div>

            </article>
        `;
    }).join("");
}

wishlistProducts.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const productId = button.dataset.id;

    const product = getProduct(productId);

    if (!product) return;

    if (action === "remove") {
        const favorites = getData("favorit").filter(
            id => id !== productId
        );

        saveData("favorit", favorites);

        showToast("Removed from wishlist.");
        renderWishlist();
    }

    if (action === "cart") {
        if (product.stok < 1) {
            showToast("Product is out of stock.");
            return;
        }

        const cart = getData("keranjang");

        const existing = cart.find(
            item => item.id_produk === productId
        );

        if (existing) {
            if (existing.jumlah >= product.stok) {
                showToast("Stock limit reached.");
                return;
            }

            existing.jumlah++;
        } else {
            cart.push({
                id_produk: productId,
                jumlah: 1
            });
        }

        saveData("keranjang", cart);
        showToast("Product added to cart.");
    }
});

renderWishlist();
