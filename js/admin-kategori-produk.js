
/*
|--------------------------------------------------------------------------
| KELOLA KATEGORI DAN PRODUK
|--------------------------------------------------------------------------
| FR-05: Tambah, ubah, hapus kategori.
| FR-06: Tambah, ubah, hapus produk.
|--------------------------------------------------------------------------
*/

requireLogin(["admin"]);
initializeStorage();

const kategoriKey = "kategori";
const produkKey = "produk";

let daftarKategori = getData(kategoriKey) || [];
let daftarProduk = getData(produkKey) || [];

const categoryList = document.getElementById("categoryList");
const productTableBody = document.getElementById("productTableBody");
const productForm = document.getElementById("productForm");

const productImage = document.getElementById("productImage");

let fotoProduk = "";
let fotoLama = "";

const sesi = getData("sesi");

document.getElementById("adminName").textContent =
    sesi?.nama || "Admin";

// Simpan data
function simpanKategori() {
    saveData(kategoriKey, daftarKategori);
}

function simpanProduk() {
    saveData(produkKey, daftarProduk);
}

// Escape HTML
function aman(value) {
    return escapeHTML(String(value ?? ""));
}

// Cari nama kategori berdasarkan ID
function namaKategori(id) {
    const kategori = daftarKategori.find(item =>
        item.id_kategori === id
    );

    return kategori ? kategori.nama_kategori : "-";
}

// Membuat ID kategori
function buatIdKategori() {
    const angkaTerbesar = daftarKategori.reduce((maks, item) => {
        const angka = Number(
            String(item.id_kategori || "").replace(/\D/g, "")
        );

        return Math.max(maks, angka || 0);
    }, 0);

    return "K" + String(angkaTerbesar + 1).padStart(3, "0");
}

// Membuat ID produk
function buatIdProduk() {
    const angkaTerbesar = daftarProduk.reduce((maks, item) => {
        const angka = Number(
            String(item.id_produk || "").replace(/\D/g, "")
        );

        return Math.max(maks, angka || 0);
    }, 0);

    return "P" + String(angkaTerbesar + 1).padStart(3, "0");
}

// Tampilkan kategori
function tampilkanKategori() {
    if (daftarKategori.length === 0) {
        categoryList.innerHTML = `
            <p class="empty-row">Belum ada kategori.</p>
        `;
    } else {
        categoryList.innerHTML = daftarKategori.map(item => `
            <div class="category-item">
                <span class="category-name">
                    ${aman(item.nama_kategori)}
                </span>

                <div class="category-actions">
                    <button
                        data-action="edit-category"
                        data-id="${aman(item.id_kategori)}"
                    >Ubah</button>

                    <span>•</span>

                    <button
                        data-action="delete-category"
                        data-id="${aman(item.id_kategori)}"
                    >Hapus</button>
                </div>
            </div>
        `).join("");
    }

    tampilkanPilihanKategori();
}

// Tampilkan pilihan kategori di form
function tampilkanPilihanKategori() {
    const select = document.getElementById("productCategory");
    const nilaiLama = select.value;

    select.innerHTML = `
        <option value="">Pilih</option>
        ${daftarKategori.map(item => `
            <option value="${aman(item.id_kategori)}">
                ${aman(item.nama_kategori)}
            </option>
        `).join("")}
    `;

    if (daftarKategori.some(item =>
        item.id_kategori === nilaiLama
    )) {
        select.value = nilaiLama;
    }
}

// Tampilkan produk
function tampilkanProduk() {
    if (daftarProduk.length === 0) {
        productTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-row">
                    Belum ada produk.
                </td>
            </tr>
        `;
        return;
    }

    productTableBody.innerHTML = daftarProduk.map(item => `
        <tr>
            <td>${aman(item.id_produk)}</td>
            <td>${aman(item.nama_produk)}</td>
            <td>${aman(namaKategori(item.id_kategori))}</td>
            <td>${formatRupiah(Number(item.harga || 0))}</td>
            <td>
                ${
                    Number(item.harga_promo || 0) > 0
                    ? formatRupiah(Number(item.harga_promo))
                    : "-"
                }
            </td>
            <td>${Number(item.stok || 0)}</td>

            <td class="product-actions">
                <button
                    data-action="edit-product"
                    data-id="${aman(item.id_produk)}"
                >Ubah</button>

                <span>•</span>

                <button
                    data-action="delete-product"
                    data-id="${aman(item.id_produk)}"
                >Hapus</button>
            </td>
        </tr>
    `).join("");
}

// Tambah kategori
document.getElementById("addCategoryBtn").addEventListener("click", () => {
    const nama = prompt("Masukkan nama kategori:");

    if (nama === null) return;

    const namaBersih = nama.trim();

    if (!namaBersih) {
        showToast("Nama kategori tidak boleh kosong.");
        return;
    }

    const sudahAda = daftarKategori.some(item =>
        item.nama_kategori.toLowerCase() === namaBersih.toLowerCase()
    );

    if (sudahAda) {
        showToast("Kategori sudah tersedia.");
        return;
    }

    daftarKategori.push({
        id_kategori: buatIdKategori(),
        nama_kategori: namaBersih
    });

    simpanKategori();
    tampilkanKategori();

    showToast("Kategori berhasil ditambahkan.");
});

// Aksi kategori
categoryList.addEventListener("click", event => {
    const tombol = event.target.closest("button[data-action]");

    if (!tombol) return;

    const id = tombol.dataset.id;
    const aksi = tombol.dataset.action;

    const kategori = daftarKategori.find(item =>
        item.id_kategori === id
    );

    if (!kategori) return;

    if (aksi === "edit-category") {
        const namaBaru = prompt(
            "Ubah nama kategori:",
            kategori.nama_kategori
        );

        if (namaBaru === null) return;

        const namaBersih = namaBaru.trim();

        if (!namaBersih) {
            showToast("Nama kategori tidak boleh kosong.");
            return;
        }

        const duplikat = daftarKategori.some(item =>
            item.id_kategori !== id &&
            item.nama_kategori.toLowerCase() === namaBersih.toLowerCase()
        );

        if (duplikat) {
            showToast("Nama kategori sudah digunakan.");
            return;
        }

        kategori.nama_kategori = namaBersih;

        simpanKategori();
        tampilkanKategori();
        tampilkanProduk();

        showToast("Kategori berhasil diubah.");
        return;
    }

    if (aksi === "delete-category") {
        const masihDipakai = daftarProduk.some(item =>
            item.id_kategori === id
        );

        if (masihDipakai) {
            showToast("Kategori masih digunakan oleh produk.");
            return;
        }

        if (!confirm(`Hapus kategori ${kategori.nama_kategori}?`)) {
            return;
        }

        daftarKategori = daftarKategori.filter(item =>
            item.id_kategori !== id
        );

        simpanKategori();
        tampilkanKategori();

        showToast("Kategori berhasil dihapus.");
    }
});

// Pilih foto produk
productImage.addEventListener("change", function() {
    const file = this.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        showToast("File harus berupa gambar.");
        this.value = "";
        return;
    }

    // Batas 1 MB agar localStorage tidak cepat penuh.
    if (file.size > 1024 * 1024) {
        showToast("Ukuran foto maksimal 1 MB.");
        this.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function() {
        fotoProduk = reader.result;
        document.getElementById("imageHint").textContent =
            "Foto baru siap disimpan.";
    };

    reader.onerror = function() {
        showToast("Gagal membaca foto.");
    };

    reader.readAsDataURL(file);
});

// Reset form
function resetFormProduk() {
    productForm.reset();

    document.getElementById("productId").value = "";
    document.getElementById("formTitle").textContent =
        "TAMBAH PRODUK BARU";

    document.getElementById("cancelEditBtn").classList.remove("show");
    document.getElementById("imageHint").textContent = "";

    fotoProduk = "";
    fotoLama = "";
}

// Tambah / ubah produk
productForm.addEventListener("submit", event => {
    event.preventDefault();

    const id = document.getElementById("productId").value;
    const nama = document.getElementById("productName").value.trim();
    const kategori = document.getElementById("productCategory").value;
    const harga = Number(document.getElementById("productPrice").value);
    const promoInput = document.getElementById("productPromo").value;
    const promo = promoInput === "" ? 0 : Number(promoInput);
    const stok = Number(document.getElementById("productStock").value);
    const deskripsi = document.getElementById("productDescription").value.trim();

    if (!nama || !kategori || !harga || harga <= 0) {
        showToast("Periksa kembali nama, kategori, dan harga produk.");
        return;
    }

    if (!daftarKategori.some(item =>
        item.id_kategori === kategori
    )) {
        showToast("Kategori produk tidak valid.");
        return;
    }

    if (promo < 0 || (promo > 0 && promo >= harga)) {
        showToast("Harga promo harus lebih kecil dari harga normal.");
        return;
    }

    if (!Number.isInteger(stok) || stok < 0) {
        showToast("Stok harus berupa bilangan bulat minimal 0.");
        return;
    }

    const foto = fotoProduk || fotoLama;

    if (id) {
        const index = daftarProduk.findIndex(item =>
            item.id_produk === id
        );

        if (index === -1) return;

        const produkLama = daftarProduk[index];

        daftarProduk[index] = {
            ...produkLama,
            nama_produk: nama,
            id_kategori: kategori,
            harga,
            harga_promo: promo,
            stok,
            deskripsi,
            foto
        };

        showToast("Produk berhasil diperbarui.");

    } else {
        daftarProduk.push({
            id_produk: buatIdProduk(),
            nama_produk: nama,
            id_kategori: kategori,
            harga,
            harga_promo: promo,
            stok,
            deskripsi,
            foto
        });

        showToast("Produk berhasil ditambahkan.");
    }

    simpanProduk();
    tampilkanProduk();
    resetFormProduk();
});

// Aksi tabel produk
productTableBody.addEventListener("click", event => {
    const tombol = event.target.closest("button[data-action]");

    if (!tombol) return;

    const id = tombol.dataset.id;
    const aksi = tombol.dataset.action;

    const produk = daftarProduk.find(item =>
        item.id_produk === id
    );

    if (!produk) return;

    if (aksi === "edit-product") {
        document.getElementById("productId").value = produk.id_produk;
        document.getElementById("productName").value = produk.nama_produk;
        document.getElementById("productCategory").value = produk.id_kategori;
        document.getElementById("productPrice").value = produk.harga;
        document.getElementById("productPromo").value =
            produk.harga_promo || "";
        document.getElementById("productStock").value = produk.stok;
        document.getElementById("productDescription").value =
            produk.deskripsi || "";

        document.getElementById("formTitle").textContent =
            "UBAH PRODUK";

        document.getElementById("cancelEditBtn").classList.add("show");

        fotoLama = produk.foto || "";
        fotoProduk = "";

        document.getElementById("imageHint").textContent =
            fotoLama ? "Foto lama tetap digunakan jika tidak diganti." : "";

        productImage.value = "";

        document.querySelector(".product-form-section").scrollIntoView({
            behavior: "smooth"
        });

        return;
    }

    if (aksi === "delete-product") {
        if (!confirm(`Hapus produk ${produk.nama_produk}?`)) {
            return;
        }

        daftarProduk = daftarProduk.filter(item =>
            item.id_produk !== id
        );

        simpanProduk();
        tampilkanProduk();

        showToast("Produk berhasil dihapus.");

        if (document.getElementById("productId").value === id) {
            resetFormProduk();
        }
    }
});

// Batal edit
document.getElementById("cancelEditBtn").addEventListener("click", () => {
    resetFormProduk();
});

// Logout
document.getElementById("logoutBtn").addEventListener("click", logout);

// Tampilkan data awal
tampilkanKategori();
tampilkanProduk();
