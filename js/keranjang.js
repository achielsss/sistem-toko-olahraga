
requireLogin(["pelanggan"]);
initializeStorage();

renderNavbar("cart");
renderFooter();

const cartItems = document.getElementById("cartItems");
const cartSummary = document.getElementById("cartSummary");

// Menampilkan isi keranjang
function renderCart() {
    const cart = getData("keranjang");

    const validItems = cart
        .map((item, index) => ({
            ...item,
            index,
            product: getProduct(item.id_produk)
        }))
        .filter(item => item.product);

    if (validItems.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <h2>Your bag is empty</h2>
                <p>You haven't added any products yet.</p>
                <a href="katalog.html">CONTINUE SHOPPING</a>
            </div>
        `;

        cartSummary.innerHTML = "";
        return;
    }

    let subtotal = 0;

    cartItems.innerHTML = validItems.map(item => {
        const product = item.product;

        const price = product.harga_promo > 0
            ? product.harga_promo
            : product.harga;

        const total = price * item.jumlah;

        subtotal += total;

        return `
            <div class="cart-item">

                <div class="cart-item-image">
                    ${
                        product.foto
                        ? `<img src="${escapeHTML(product.foto)}"
                            alt="${escapeHTML(product.nama_produk)}">`
                        : "🏅"
                    }
                </div>

                <div class="cart-item-info">

                    <h3>${escapeHTML(product.nama_produk)}</h3>

                    <p>${formatRupiah(price)}</p>

                    ${
                        item.ukuran
                        ? `<p>Size: ${escapeHTML(String(item.ukuran))}</p>`
                        : ""
                    }

                    <p>Stock: ${product.stok}</p>

                    <div class="cart-quantity">

                        <button
                            data-action="minus"
                            data-index="${item.index}"
                        >-</button>

                        <span>${item.jumlah}</span>

                        <button
                            data-action="plus"
                            data-index="${item.index}"
                        >+</button>

                    </div>

                </div>

                <div class="cart-item-right">

                    <strong>${formatRupiah(total)}</strong>

                    <br>

                    <button
                        class="remove-cart"
                        data-action="remove"
                        data-index="${item.index}"
                    >
                        Remove
                    </button>

                </div>

            </div>
        `;
    }).join("");

    cartSummary.innerHTML = `
        <div class="cart-summary">

            <h2>Order Summary</h2>

            <div class="summary-row">
                <span>Subtotal</span>
                <span>${formatRupiah(subtotal)}</span>
            </div>

            <div class="summary-row">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
            </div>

            <div class="summary-row summary-total">
                <span>Total</span>
                <span>${formatRupiah(subtotal)}</span>
            </div>

            <a href="checkout.html" class="checkout-button">
                PROCEED TO CHECKOUT
            </a>

        </div>
    `;
}

// Mengelola tombol keranjang
cartItems.addEventListener("click", event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const index = Number(button.dataset.index);

    const cart = getData("keranjang");
    const item = cart[index];

    if (!item) return;

    const product = getProduct(item.id_produk);

    if (!product) return;

    if (action === "plus") {

        if (item.jumlah >= product.stok) {
            showToast("Stock limit reached.");
            return;
        }

        item.jumlah++;

    } else if (action === "minus") {

        if (item.jumlah > 1) {
            item.jumlah--;
        } else {
            cart.splice(index, 1);
        }

    } else if (action === "remove") {

        cart.splice(index, 1);

    }

    saveData("keranjang", cart);

    renderCart();

});

renderCart();
