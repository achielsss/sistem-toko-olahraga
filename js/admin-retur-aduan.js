/*
    Halaman: Validasi Retur & Aduan
    Role: Admin Online

    Fitur:
    - Menampilkan pengajuan retur
    - Menyetujui atau menolak retur
    - Menampilkan aduan pelanggan
    - Mengirim tanggapan admin
*/

requireLogin(["admin-online"]);
initializeStorage();

let dataRetur = [];
let dataAduan = [];

let aduanTerpilih = null;

// ==============================
// INISIALISASI
// ==============================

function inisialisasiHalaman() {
    const sesi = JSON.parse(localStorage.getItem("sesi") || "null");

    if (sesi && sesi.nama) {
        document.getElementById("adminName").textContent =
            `${sesi.nama} • Admin Online`;
    }

    muatData();
    tampilkanRetur();
    tampilkanAduan();
}


// ==============================
// MEMUAT DATA
// ==============================

function muatData() {
    dataRetur = JSON.parse(
        localStorage.getItem("retur_pengajuan") || "[]"
    );

    dataAduan = JSON.parse(
        localStorage.getItem("aduan_pelanggan") || "[]"
    );
}


// ==============================
// MENYIMPAN DATA
// ==============================

function simpanData() {
    localStorage.setItem(
        "retur_pengajuan",
        JSON.stringify(dataRetur)
    );

    localStorage.setItem(
        "aduan_pelanggan",
        JSON.stringify(dataAduan)
    );
}


// ==============================
// HELPER DATA
// ==============================

function nilaiData(objek, daftarProperti) {
    for (const properti of daftarProperti) {
        if (objek[properti] !== undefined) {
            return objek[properti];
        }
    }

    return "-";
}

function formatStatus(status) {
    return String(status || "Menunggu")
        .toLowerCase()
        .replace(/\s+/g, "-");
}

function buatStatus(status) {
    const badge = document.createElement("span");
    badge.className = `status-badge status-${formatStatus(status)}`;
    badge.textContent = status || "Menunggu";

    return badge;
}


// ==============================
// MENAMPILKAN RETUR
// ==============================

function tampilkanRetur() {
    const tbody = document.getElementById("returTableBody");

    tbody.innerHTML = "";

    if (dataRetur.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-row">
                    Belum ada pengajuan retur.
                </td>
            </tr>
        `;

        return;
    }

    dataRetur.forEach((retur, index) => {
        const tr = document.createElement("tr");

        const nomor = nilaiData(retur, [
            "no_pesanan", "nomor_pesanan", "id_transaksi"
        ]);

        const pelanggan = nilaiData(retur, [
            "pelanggan", "nama_pelanggan", "nama"
        ]);

        const produk = nilaiData(retur, [
            "produk", "nama_produk"
        ]);

        const alasan = nilaiData(retur, [
            "alasan", "alasan_retur"
        ]);

        const status = nilaiData(retur, [
            "status"
        ]);

        const tdNomor = document.createElement("td");
        tdNomor.textContent = nomor;

        const tdPelanggan = document.createElement("td");
        tdPelanggan.textContent = pelanggan;

        const tdProduk = document.createElement("td");
        tdProduk.textContent = produk;

        const tdAlasan = document.createElement("td");
        tdAlasan.textContent = alasan;

        const tdStatus = document.createElement("td");
        tdStatus.appendChild(buatStatus(status));

        const tdAksi = document.createElement("td");

        if (status === "Menunggu") {
            tdAksi.innerHTML = `
                <div class="action-group">
                    <button
                        type="button"
                        class="action-btn approve-btn"
                        data-index="${index}"
                        data-action="setujui"
                    >Setujui</button>

                    <button
                        type="button"
                        class="action-btn reject-btn"
                        data-index="${index}"
                        data-action="tolak"
                    >Tolak</button>
                </div>
            `;
        } else {
            tdAksi.textContent = "Detail";
        }

        tr.append(
            tdNomor,
            tdPelanggan,
            tdProduk,
            tdAlasan,
            tdStatus,
            tdAksi
        );

        tbody.appendChild(tr);
    });
}


// ==============================
// AKSI RETUR
// ==============================

document.getElementById("returTableBody").addEventListener(
    "click",
    function(event) {
        const tombol = event.target.closest("button[data-action]");

        if (!tombol) return;

        const index = Number(tombol.dataset.index);
        const aksi = tombol.dataset.action;

        if (!dataRetur[index]) return;

        if (aksi === "setujui") {
            dataRetur[index].status = "Disetujui";
            tampilkanPesan("Pengajuan retur disetujui.");
        }

        if (aksi === "tolak") {
            dataRetur[index].status = "Ditolak";
            tampilkanPesan("Pengajuan retur ditolak.");
        }

        simpanData();
        tampilkanRetur();
    }
);


// ==============================
// MENAMPILKAN ADUAN
// ==============================

function tampilkanAduan() {
    const tbody = document.getElementById("aduanTableBody");

    tbody.innerHTML = "";

    if (dataAduan.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-row">
                    Belum ada aduan pelanggan.
                </td>
            </tr>
        `;

        return;
    }

    dataAduan.forEach((aduan, index) => {
        const tr = document.createElement("tr");

        const pelanggan = nilaiData(aduan, [
            "pelanggan", "nama_pelanggan", "nama"
        ]);

        const produk = nilaiData(aduan, [
            "produk", "nama_produk"
        ]);

        const isi = nilaiData(aduan, [
            "isi_aduan", "aduan", "keluhan"
        ]);

        const status = nilaiData(aduan, [
            "status"
        ]);

        const tdPelanggan = document.createElement("td");
        tdPelanggan.textContent = pelanggan;

        const tdProduk = document.createElement("td");
        tdProduk.textContent = produk;

        const tdIsi = document.createElement("td");
        tdIsi.textContent = isi;

        const tdStatus = document.createElement("td");
        tdStatus.appendChild(buatStatus(status));

        const tdAksi = document.createElement("td");

        const tombol = document.createElement("button");

        tombol.type = "button";
        tombol.className = "action-btn reply-btn";
        tombol.dataset.index = index;

        if (status === "Dibalas") {
            tombol.textContent = "Lihat";
            tombol.className = "action-btn detail-btn";
        } else {
            tombol.textContent = "Tanggapi";
        }

        tdAksi.appendChild(tombol);

        tr.append(
            tdPelanggan,
            tdProduk,
            tdIsi,
            tdStatus,
            tdAksi
        );

        tbody.appendChild(tr);
    });
}


// ==============================
// MEMILIH ADUAN
// ==============================

document.getElementById("aduanTableBody").addEventListener(
    "click",
    function(event) {
        const tombol = event.target.closest("button[data-index]");

        if (!tombol) return;

        const index = Number(tombol.dataset.index);
        const aduan = dataAduan[index];

        if (!aduan) return;

        aduanTerpilih = index;

        document.getElementById("replyComplaintId").value =
            nilaiData(aduan, ["id", "id_aduan"]) !== "-"
                ? nilaiData(aduan, ["id", "id_aduan"])
                : String(index);

        document.getElementById("replyText").value =
            aduan.tanggapan_admin || "";

        document.getElementById("replyText").focus();
    }
);


// ==============================
// KIRIM TANGGAPAN
// ==============================

document.getElementById("replyForm").addEventListener(
    "submit",
    function(event) {
        event.preventDefault();

        const teks = document.getElementById("replyText").value.trim();

        if (aduanTerpilih === null) {
            tampilkanPesan("Pilih aduan yang ingin ditanggapi.");
            return;
        }

        if (!teks) {
            tampilkanPesan("Tanggapan tidak boleh kosong.");
            return;
        }

        const aduan = dataAduan[aduanTerpilih];

        if (!aduan) return;

        aduan.tanggapan_admin = teks;
        aduan.status = "Dibalas";

        simpanData();

        tampilkanAduan();

        document.getElementById("replyText").value = "";
        document.getElementById("replyComplaintId").value = "";

        aduanTerpilih = null;

        tampilkanPesan("Tanggapan berhasil dikirim.");
    }
);


// ==============================
// NOTIFIKASI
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

document.getElementById("logoutBtn").addEventListener(
    "click",
    function() {
        if (confirm("Yakin ingin keluar?")) {
            logout();
        }
    }
);


// ==============================
// JALANKAN HALAMAN
// ==============================

inisialisasiHalaman();