
requireLogin(["pelanggan"]);
initializeStorage();

renderNavbar("cart");
renderFooter();

const cart = getData("keranjang");
const orderItems = document.getElementById("orderItems");
const checkoutForm = document.getElementById("checkoutForm");

let subtotal = 0;
let validCart = [];

cart.forEach(item => {
    const product = getProduct(item.id_produk);

    if (!product) return;

    const price = product.harga_promo > 0
        ? product.harga_promo
        : product.harga;

    const total = price * item.jumlah;

    subtotal += total;

    validCart.push({
        id_produk: product.id_produk,
        nama_produk: product.nama_produk,
        harga: price,
        jumlah: item.jumlah,
        ukuran: item.ukuran || "",
        total: total
    });
});

// Menampilkan ringkasan pesanan
if (validCart.length === 0) {

    orderItems.innerHTML = `
        <p>Your shopping bag is empty.</p>
        <a href="katalog.html">Continue Shopping</a>
    `;

    checkoutForm.querySelector(
        "button[type='submit']"
    ).disabled = true;

} else {

    orderItems.innerHTML = validCart.map(item => `
        <div class="order-item">

            <div>
                <strong>${escapeHTML(item.nama_produk)}</strong>

                <p>Quantity: ${item.jumlah}</p>

                ${
                    item.ukuran
                    ? `<p>Size: ${escapeHTML(String(item.ukuran))}</p>`
                    : ""
                }
            </div>

            <strong>${formatRupiah(item.total)}</strong>

        </div>
    `).join("");

}

document.getElementById("subtotal").textContent =
    formatRupiah(subtotal);

document.getElementById("total").textContent =
    formatRupiah(subtotal);

// Menampilkan nama file bukti pembayaran
document.getElementById("buktiPembayaran")
    .addEventListener("change", event => {

        const file = event.target.files[0];

        document.getElementById("namaFile").textContent =
            file ? file.name : "No file selected.";

    });

// Proses checkout simulasi
checkoutForm.addEventListener("submit", event => {

    event.preventDefault();

    if (validCart.length === 0) {
        showToast("Your shopping bag is empty.");
        return;
    }

    const metode = document.querySelector(
        'input[name="metodePembayaran"]:checked'
    );

    if (!metode) {
        showToast("Please select a payment method.");
        return;
    }

    const file = document.getElementById(
        "buktiPembayaran"
    ).files[0];

    // EKSTENSI (tidak di SRS): Draft checkout simulasi
    const checkoutDraft = {

        alamat: {
            nama: document.getElementById("namaPenerima").value.trim(),
            telepon: document.getElementById("telepon").value.trim(),
            alamat: document.getElementById("alamat").value.trim(),
            kota: document.getElementById("kota").value.trim(),
            provinsi: document.getElementById("provinsi").value.trim(),
            kode_pos: document.getElementById("kodePos").value.trim()
        },

        produk: validCart,

        subtotal: subtotal,
        total: subtotal,

        metode_pembayaran: metode.value,

        nama_file_bukti: file ? file.name : "",

        tanggal_checkout: new Date().toISOString()

    };

    saveData("checkout_draft", checkoutDraft);

    document.getElementById("checkoutMessage").innerHTML = `
        <div class="checkout-success">

            <h3>Checkout Data Saved!</h3>

            <p>Your checkout information has been saved successfully.</p>

            <p>Payment Method: ${escapeHTML(metode.value)}</p>

            <p>Total: ${formatRupiah(subtotal)}</p>

            <p>This is a simulation. No real payment has been processed.</p>

        </div>
    `;

    showToast("Checkout saved successfully.");

});
