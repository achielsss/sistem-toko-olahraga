
/*
|--------------------------------------------------------------------------
| DASHBOARD ADMIN/PEMILIK
|--------------------------------------------------------------------------
| FR: Melihat ringkasan penjualan, pesanan, retur, dan laba.
|--------------------------------------------------------------------------
*/

requireLogin(["admin"]);
initializeStorage();

const sesi = getData("sesi");

if (sesi) {
    document.getElementById("adminName").textContent =
        sesi.nama || "Admin";
}

// Mengambil data dari localStorage
const transaksi = getData("transaksi") || [];
const detailTransaksi = getData("detail_transaksi") || [];
const dataRetur = getData("retur_pengajuan") || [];

const hariIni = new Date();
const tanggalHariIni = formatTanggal(hariIni);

const awalBulan = new Date(
    hariIni.getFullYear(),
    hariIni.getMonth(),
    1
);

// Transaksi yang sudah dibayar
function transaksiLunas(item) {
    return item.status_pembayaran === "Lunas";
}

// Penjualan hari ini
function hitungPenjualanHariIni() {
    return transaksi
        .filter(item =>
            item.tanggal === tanggalHariIni &&
            transaksiLunas(item)
        )
        .reduce((total, item) => total + Number(item.total || 0), 0);
}

// Pesanan baru
function hitungPesananBaru() {
    const statusBaru = [
        "Menunggu Pembayaran",
        "Diproses"
    ];

    return transaksi.filter(item =>
        statusBaru.includes(item.status)
    ).length;
}

// Retur yang masih menunggu
function hitungReturMenunggu() {
    return dataRetur.filter(item =>
        item.status === "Menunggu"
    ).length;
}

// Laba bulan ini berdasarkan detail transaksi
function hitungLabaBulanIni() {
    return detailTransaksi.reduce((total, detail) => {
        const transaksiInduk = transaksi.find(item =>
            item.id_transaksi === detail.id_transaksi
        );

        if (!transaksiInduk) return total;
        if (!transaksiLunas(transaksiInduk)) return total;

        const tanggal = new Date(transaksiInduk.tanggal + "T00:00:00");

        if (
            tanggal < awalBulan ||
            tanggal.getMonth() !== hariIni.getMonth() ||
            tanggal.getFullYear() !== hariIni.getFullYear()
        ) {
            return total;
        }

        const jumlah = Number(detail.jumlah || 0);
        const hargaJual = Number(detail.harga_jual || 0);
        const hargaModal = Number(detail.harga_modal || 0);

        return total + ((hargaJual - hargaModal) * jumlah);
    }, 0);
}

// Format tanggal lokal menjadi YYYY-MM-DD
function formatTanggal(date) {
    const tahun = date.getFullYear();
    const bulan = String(date.getMonth() + 1).padStart(2, "0");
    const tanggal = String(date.getDate()).padStart(2, "0");

    return `${tahun}-${bulan}-${tanggal}`;
}

// Menampilkan angka ringkasan
function tampilkanRingkasan() {
    document.getElementById("salesToday").textContent =
        formatRupiah(hitungPenjualanHariIni());

    document.getElementById("newOrders").textContent =
        hitungPesananBaru();

    document.getElementById("pendingReturns").textContent =
        hitungReturMenunggu();

    document.getElementById("monthlyProfit").textContent =
        formatRupiah(hitungLabaBulanIni());
}

// Membuat grafik penjualan 7 hari
function tampilkanGrafik() {
    const container = document.getElementById("salesChart");

    const dataTujuhHari = [];

    for (let i = 6; i >= 0; i--) {
        const tanggal = new Date(hariIni);
        tanggal.setDate(hariIni.getDate() - i);

        const tanggalFormat = formatTanggal(tanggal);

        const total = transaksi
            .filter(item =>
                item.tanggal === tanggalFormat &&
                transaksiLunas(item)
            )
            .reduce((jumlah, item) => jumlah + Number(item.total || 0), 0);

        dataTujuhHari.push({
            tanggal: tanggalFormat,
            hari: tanggal.toLocaleDateString("id-ID", {
                weekday: "short"
            }),
            total: total,
            isToday: i === 0
        });
    }

    const nilaiMaksimum = Math.max(
        ...dataTujuhHari.map(item => item.total),
        1
    );

    container.innerHTML = dataTujuhHari.map(item => {
        const tinggi = item.total === 0
            ? 4
            : Math.max((item.total / nilaiMaksimum) * 190, 8);

        return `
            <div class="chart-item">
                <div
                    class="chart-bar ${item.isToday ? "today" : ""}"
                    style="height: ${tinggi}px"
                    title="${formatRupiah(item.total)}"
                ></div>

                <span class="chart-label">
                    ${item.hari}
                </span>
            </div>
        `;
    }).join("");
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    logout();
});

// Jalankan dashboard
tampilkanRingkasan();
tampilkanGrafik();
