
/*
|--------------------------------------------------------------------------
| LAPORAN ADMIN/PEMILIK
|--------------------------------------------------------------------------
| FR-23:
| Menampilkan laporan penjualan, retur, mutasi stok, dan keuangan.
|
| Sumber localStorage:
| transaksi, retur_pengajuan, mutasi_stok,
| pemasukan, pengeluaran.
|
| EKSTENSI (tidak di SRS):
| Export Excel menggunakan format CSV.
| Export PDF menggunakan fitur cetak browser.
|--------------------------------------------------------------------------
*/

requireLogin(["admin"]);
initializeStorage();

const sesi = getData("sesi");

document.getElementById("adminName").textContent =
    sesi?.nama || "Admin";

const dateFrom = document.getElementById("dateFrom");
const dateTo = document.getElementById("dateTo");

const tableHead = document.getElementById("reportTableHead");
const tableBody = document.getElementById("reportTableBody");

let tabAktif = "penjualan";
let dataTampil = [];
let kolomTampil = [];

const konfigurasiLaporan = {
    penjualan: {
        judul: "Total penjualan periode ini:",
        kolom: [
            "No. Transaksi",
            "Tanggal",
            "Jenis",
            "Pelanggan / Kasir",
            "Total",
            "Status"
        ]
    },

    retur: {
        judul: "Jumlah pengajuan retur:",
        kolom: [
            "No. Pesanan",
            "Tanggal",
            "Pelanggan",
            "Produk",
            "Alasan",
            "Status"
        ]
    },

    mutasi: {
        judul: "Jumlah mutasi stok:",
        kolom: [
            "ID Mutasi",
            "Tanggal",
            "Produk",
            "Jenis Mutasi",
            "Jumlah",
            "Keterangan"
        ]
    },

    keuangan: {
        judul: "Saldo bersih periode ini:",
        kolom: [
            "ID",
            "Tanggal",
            "Jenis",
            "Keterangan",
            "Jumlah"
        ]
    }
};

// Mengambil data dari localStorage
function ambilData(key) {
    const data = getData(key);
    return Array.isArray(data) ? data : [];
}

// Mengambil nilai dari beberapa kemungkinan nama field
function nilai(objek, daftarField, nilaiDefault = "-") {
    for (const field of daftarField) {
        if (
            objek &&
            objek[field] !== undefined &&
            objek[field] !== null &&
            objek[field] !== ""
        ) {
            return objek[field];
        }
    }

    return nilaiDefault;
}

// Format tanggal
function tanggalNormal(value) {
    if (!value) return "-";

    const tanggal = String(value).slice(0, 10);

    if (/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
        const [tahun, bulan, hari] = tanggal.split("-");
        return `${hari}/${bulan}/${tahun}`;
    }

    return tanggal;
}

// Mengambil tanggal dari record
function tanggalRecord(item) {
    return String(nilai(item, [
        "tanggal",
        "tgl",
        "tanggal_transaksi",
        "tanggal_retur",
        "tanggal_mutasi",
        "created_at"
    ], "")).slice(0, 10);
}

// Filter tanggal
function filterTanggal(data) {
    const dari = dateFrom.value;
    const sampai = dateTo.value;

    return data.filter(item => {
        const tanggal = tanggalRecord(item);

        if (!tanggal) return false;
        if (dari && tanggal < dari) return false;
        if (sampai && tanggal > sampai) return false;

        return true;
    });
}

// Escape HTML
function aman(value) {
    return escapeHTML(String(value ?? "-"));
}

// Ambil laporan penjualan
function dataPenjualan() {
    return filterTanggal(ambilData("transaksi"));
}

// Ambil laporan retur
function dataRetur() {
    return filterTanggal(ambilData("retur_pengajuan"));
}

// Ambil laporan mutasi stok
function dataMutasi() {
    return filterTanggal(ambilData("mutasi_stok"));
}

// Ambil laporan keuangan
function dataKeuangan() {
    const pemasukan = ambilData("pemasukan").map(item => ({
        ...item,
        jenis_laporan: "Pemasukan",
        nilai_laporan: Number(nilai(item, [
            "jumlah",
            "nominal",
            "total",
            "jumlah_pemasukan"
        ], 0))
    }));

    const pengeluaran = ambilData("pengeluaran").map(item => ({
        ...item,
        jenis_laporan: "Pengeluaran",
        nilai_laporan: Number(nilai(item, [
            "jumlah",
            "nominal",
            "total",
            "jumlah_pengeluaran"
        ], 0))
    }));

    return filterTanggal([...pemasukan, ...pengeluaran]);
}

// Bentuk data sesuai tab
function bentukBaris() {
    switch (tabAktif) {
        case "penjualan":
            return dataPenjualan().map(item => ({
                nilai: [
                    nilai(item, ["no_pesanan", "nomor_pesanan", "id_transaksi"]),
                    tanggalNormal(tanggalRecord(item)),
                    nilai(item, ["jenis", "tipe_transaksi"]),
                    nilai(item, ["nama_pelanggan", "pelanggan", "nama_kasir", "kasir"]),
                    formatRupiah(Number(nilai(item, ["total", "total_harga"], 0))),
                    nilai(item, ["status", "status_pembayaran"])
                ],
                angka: Number(nilai(item, ["total", "total_harga"], 0))
            }));

        case "retur":
            return dataRetur().map(item => ({
                nilai: [
                    nilai(item, ["no_pesanan", "nomor_pesanan", "id_transaksi"]),
                    tanggalNormal(tanggalRecord(item)),
                    nilai(item, ["pelanggan", "nama_pelanggan", "nama"]),
                    nilai(item, ["produk", "nama_produk"]),
                    nilai(item, ["alasan", "alasan_retur"]),
                    nilai(item, ["status"])
                ],
                angka: 1
            }));

        case "mutasi":
            return dataMutasi().map(item => ({
                nilai: [
                    nilai(item, ["id_mutasi", "id", "kode_mutasi"]),
                    tanggalNormal(tanggalRecord(item)),
                    nilai(item, ["nama_produk", "produk", "id_produk"]),
                    nilai(item, ["jenis_mutasi", "jenis", "tipe"]),
                    nilai(item, ["jumlah", "kuantitas", "qty"]),
                    nilai(item, ["keterangan", "catatan"])
                ],
                angka: Number(nilai(item, ["jumlah", "kuantitas", "qty"], 0))
            }));

        case "keuangan":
            return dataKeuangan().map(item => ({
                nilai: [
                    nilai(item, ["id_pemasukan", "id_pengeluaran", "id", "kode"]),
                    tanggalNormal(tanggalRecord(item)),
                    item.jenis_laporan,
                    nilai(item, ["keterangan", "deskripsi", "nama"]),
                    formatRupiah(item.nilai_laporan)
                ],
                angka: item.jenis_laporan === "Pemasukan"
                    ? item.nilai_laporan
                    : -item.nilai_laporan
            }));

        default:
            return [];
    }
}

// Mengambil data mentah berdasarkan tab
function ambilDataAktif() {
    switch (tabAktif) {
        case "penjualan": return dataPenjualan();
        case "retur": return dataRetur();
        case "mutasi": return dataMutasi();
        case "keuangan": return dataKeuangan();
        default: return [];
    }
}

// Tampilkan laporan
function tampilkanLaporan() {
    const konfigurasi = konfigurasiLaporan[tabAktif];

    kolomTampil = konfigurasi.kolom;
    dataTampil = bentukBaris();

    tableHead.innerHTML = `
        <tr>
            ${kolomTampil.map(kolom => `
                <th>${aman(kolom)}</th>
            `).join("")}
        </tr>
    `;

    if (dataTampil.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="${kolomTampil.length}" class="empty-row">
                    Tidak ada data pada periode ini.
                </td>
            </tr>
        `;
    } else {
        tableBody.innerHTML = dataTampil.map(baris => `
            <tr>
                ${baris.nilai.map(item => `
                    <td>${aman(item)}</td>
                `).join("")}
            </tr>
        `).join("");
    }

    tampilkanTotal();
}

// Tampilkan total sesuai laporan
function tampilkanTotal() {
    const total = dataTampil.reduce((jumlah, item) => {
        return jumlah + item.angka;
    }, 0);

    const label = document.getElementById("totalLabel");
    const nilaiTotal = document.getElementById("totalValue");

    label.textContent = konfigurasiLaporan[tabAktif].judul;

    if (tabAktif === "retur" || tabAktif === "mutasi") {
        nilaiTotal.textContent = total.toLocaleString("id-ID");
    } else {
        nilaiTotal.textContent = formatRupiah(total);
    }
}

// Ganti tab
document.querySelectorAll(".report-tab").forEach(tombol => {
    tombol.addEventListener("click", () => {
        document.querySelectorAll(".report-tab").forEach(item => {
            item.classList.remove("active");
        });

        tombol.classList.add("active");

        tabAktif = tombol.dataset.tab;

        tampilkanLaporan();
    });
});

// Filter tanggal
document.getElementById("showReportBtn").addEventListener("click", () => {
    if (
        dateFrom.value &&
        dateTo.value &&
        dateFrom.value > dateTo.value
    ) {
        showToast("Tanggal awal tidak boleh melebihi tanggal akhir.");
        return;
    }

    tampilkanLaporan();
});

// Export Excel menggunakan CSV
document.getElementById("exportExcelBtn").addEventListener("click", () => {
    if (dataTampil.length === 0) {
        showToast("Tidak ada data untuk diekspor.");
        return;
    }

    const barisCSV = [
        kolomTampil,
        ...dataTampil.map(item => item.nilai)
    ];

    const csv = "\uFEFF" + barisCSV.map(baris =>
        baris.map(item =>
            `"${String(item ?? "").replace(/"/g, '""')}"`
        ).join(";")
    ).join("\n");

    const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `laporan-${tabAktif}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
});

// Export PDF melalui cetak browser
document.getElementById("exportPdfBtn").addEventListener("click", () => {
    if (dataTampil.length === 0) {
        showToast("Tidak ada data untuk dicetak.");
        return;
    }

    window.print();
});

// Logout
document.getElementById("logoutBtn").addEventListener("click", logout);

// Tampilkan laporan awal
tampilkanLaporan();
