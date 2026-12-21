/*
    Halaman: Input Promo
    Role: Admin Online

    Fitur:
    - Menambahkan promo baru
    - Menampilkan daftar promo aktif

    EKSTENSI (tidak di SRS):
    - Penyimpanan data promo menggunakan localStorage
    - Data contoh untuk pengujian
*/

requireLogin(["admin-online"]);
initializeStorage();

const STORAGE_KEY = "promo";

const promoForm = document.getElementById("promoForm");
const promoTableBody = document.getElementById("promoTableBody");

let daftarPromo = [];

// ==============================
// INISIALISASI
// ==============================

function inisialisasiPromo() {
    const sesi = JSON.parse(localStorage.getItem("sesi") || "null");

    if (sesi && sesi.nama) {
        document.getElementById("adminName").textContent =
            `${sesi.nama} • Admin Online`;
    }

    if (localStorage.getItem(STORAGE_KEY) === null) {
        // EKSTENSI: Data contoh untuk pengujian.
        const dataContoh = [
            {
                id: "PR001",
                nama: "Promo Akhir Tahun",
                target: "Semua produk",
                diskon: 10,
                berlaku: "Keduanya",
                mulai: "2026-12-01",
                selesai: "2026-12-31",
                status: "aktif"
            },
            {
                id: "PR002",
                nama: "Racket Fest",
                target: "Badminton Racket",
                diskon: 5,
                berlaku: "Online",
                mulai: "2026-12-01",
                selesai: "2026-12-25",
                status: "aktif"
            },
            {
                id: "PR003",
                nama: "Running Week",
                target: "Running Shoes",
                diskon: 15,
                berlaku: "Keduanya",
                mulai: "2026-12-01",
                selesai: "2026-12-22",
                status: "aktif"
            }
        ];

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(dataContoh)
        );
    }

    muatPromo();
    tampilkanPromo();
}


// ==============================
// MEMUAT PROMO
// ==============================

function muatPromo() {
    daftarPromo = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
    );
}


// ==============================
// MENYIMPAN PROMO
// ==============================

function simpanPromo() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(daftarPromo)
    );
}


// ==============================
// FORMAT TANGGAL
// ==============================

function formatTanggal(tanggal) {
    if (!tanggal) return "-";

    const bagian = tanggal.split("-");

    return `${bagian[2]}/${bagian[1]}`;
}


// ==============================
// MENAMPILKAN PROMO
// ==============================

function tampilkanPromo() {
    promoTableBody.innerHTML = "";

    const sekarang = new Date();
    sekarang.setHours(0, 0, 0, 0);

    const promoAktif = daftarPromo.filter(promo => {
        const mulai = new Date(`${promo.mulai}T00:00:00`);
        const selesai = new Date(`${promo.selesai}T23:59:59`);

        return (
            promo.status === "aktif" &&
            sekarang >= mulai &&
            sekarang <= selesai
        );
    });

    if (promoAktif.length === 0) {
        promoTableBody.innerHTML = `
            <tr>
                <td colspan="3" class="empty-row">
                    Belum ada promo aktif.
                </td>
            </tr>
        `;

        return;
    }

    promoAktif.forEach(promo => {
        const baris = document.createElement("tr");

        const nama = document.createElement("td");
        nama.textContent = promo.nama;

        const diskon = document.createElement("td");
        diskon.textContent = `${promo.diskon}%`;

        const selesai = document.createElement("td");
        selesai.textContent = formatTanggal(promo.selesai);

        baris.append(nama, diskon, selesai);
        promoTableBody.appendChild(baris);
    });
}


// ==============================
// TAMBAH PROMO
// ==============================

promoForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const nama = document.getElementById("namaPromo").value.trim();
    const target = document.getElementById("targetPromo").value;
    const diskon = Number(document.getElementById("diskon").value);
    const berlaku = document.getElementById("berlakuUntuk").value;
    const mulai = document.getElementById("tanggalMulai").value;
    const selesai = document.getElementById("tanggalSelesai").value;

    if (!nama || !target || !mulai || !selesai) {
        tampilkanPesan("Semua data wajib diisi.");
        return;
    }

    if (!Number.isFinite(diskon) || diskon < 1 || diskon > 100) {
        tampilkanPesan("Diskon harus antara 1 sampai 100%.");
        return;
    }

    if (selesai < mulai) {
        tampilkanPesan("Tanggal selesai tidak boleh sebelum tanggal mulai.");
        return;
    }

    const promoBaru = {
        id: `PR${Date.now()}`,
        nama: nama,
        target: target,
        diskon: diskon,
        berlaku: berlaku,
        mulai: mulai,
        selesai: selesai,
        status: "aktif"
    };

    daftarPromo.push(promoBaru);

    simpanPromo();
    tampilkanPromo();

    promoForm.reset();

    tampilkanPesan("Promo berhasil disimpan.");
});


// ==============================
// PESAN NOTIFIKASI
// ==============================

function tampilkanPesan(pesan) {
    const toast = document.getElementById("toast");

    toast.textContent = pesan;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


// ==============================
// LOGOUT
// ==============================

document.getElementById("logoutBtn").addEventListener("click", function() {
    if (confirm("Yakin ingin keluar?")) {
        logout();
    }
});


// ==============================
// JALANKAN HALAMAN
// ==============================

inisialisasiPromo();