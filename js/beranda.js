
requireLogin(["pelanggan"]);

initializeStorage();

renderNavbar("home");
renderFooter();

// ==============================
// PRODUK TERBARU
// ==============================

const products = getData("produk");
const productContainer = document.getElementById("newProducts");

if (productContainer) {
    productContainer.innerHTML = products
        .slice(0, 4)
        .map(product => renderProductCard(product))
        .join("");
}

// ==============================
// PROMO AKTIF
// ==============================

function tampilkanPromoBeranda() {
    const promoContainer = document.getElementById("promoContainer");

    if (!promoContainer) return;

    const daftarPromo = JSON.parse(
        localStorage.getItem("promo") || "[]"
    );

    const sekarang = new Date();
    sekarang.setHours(0, 0, 0, 0);

    const promoAktif = daftarPromo.filter(promo => {
        if (promo.status !== "aktif") return false;
        if (!promo.mulai || !promo.selesai) return false;

        const mulai = new Date(`${promo.mulai}T00:00:00`);
        const selesai = new Date(`${promo.selesai}T23:59:59`);

        return sekarang >= mulai && sekarang <= selesai;
    });

    if (promoAktif.length === 0) {
        promoContainer.innerHTML = `
            <p class="empty-promo">
                Belum ada promo yang tersedia.
            </p>
        `;
        return;
    }

    promoContainer.innerHTML = promoAktif.map(promo => `
        <div class="promo-card">
            <span class="promo-discount">
                ${Number(promo.diskon)}% OFF
            </span>

            <h3>${escapeHTML(promo.nama)}</h3>

            <p>${escapeHTML(promo.target)}</p>

            <small>
                Berlaku sampai ${formatTanggalPromo(promo.selesai)}
            </small>
        </div>
    `).join("");
}

// ==============================
// FORMAT TANGGAL
// ==============================

function formatTanggalPromo(tanggal) {
    const bagian = tanggal.split("-");
    return `${bagian[2]}/${bagian[1]}/${bagian[0]}`;
}

// ==============================
// JALANKAN PROMO
// ==============================

tampilkanPromoBeranda();
