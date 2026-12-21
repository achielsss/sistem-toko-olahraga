requireLogin(["gudang"]);
initializeStorage();

document.addEventListener("DOMContentLoaded", function () {

    const produkSelect = document.getElementById("produk");
    const jenisSelect = document.getElementById("jenis");
    const jumlahInput = document.getElementById("jumlah");
    const lokasiInput = document.getElementById("lokasi");
    const lokasiTujuanInput = document.getElementById("lokasiTujuan");

    const lokasiTujuanGroup = document.getElementById("lokasiTujuanGroup");

    const mutasiForm = document.getElementById("mutasiForm");
    const stokTable = document.getElementById("stokTable");
    const riwayatTable = document.getElementById("riwayatTable");

    const tanggalInput = document.getElementById("tanggal");
    const namaUser = document.getElementById("namaUser");

    const sesi = getData("sesi") || {};

    namaUser.textContent = sesi.nama || "Staff Gudang";
    tanggalInput.value = new Date().toISOString().split("T")[0];

    // EKSTENSI (tidak di SRS):
    // Lokasi gudang disimpan sebagai properti tambahan pada data produk.

    function ambilProduk() {
        return getData("produk") || [];
    }

    function ambilKategori() {
        return getData("kategori") || [];
    }

    function ambilRiwayat() {
        return getData("mutasi_stok") || [];
    }

    function simpanProduk(data) {
        saveData("produk", data);
    }

    function simpanRiwayat(data) {
        saveData("mutasi_stok", data);
    }

    function formatTanggal(tanggal) {
        if (!tanggal) return "-";

        const bagian = tanggal.split("-");
        if (bagian.length !== 3) return tanggal;

        return `${bagian[2]}/${bagian[1]}/${bagian[0]}`;
    }

    function cariKategori(idKategori) {
        const kategori = ambilKategori();

        const hasil = kategori.find(function (item) {
            return item.id_kategori === idKategori;
        });

        return hasil ? hasil.nama_kategori : "-";
    }

    function escapeTeks(teks) {
        if (typeof escapeHTML === "function") {
            return escapeHTML(String(teks ?? ""));
        }

        return String(teks ?? "").replace(/[&<>"']/g, function (karakter) {
            const karakterHTML = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return karakterHTML[karakter];
        });
    }

    // =====================================
    // TAMPILKAN PILIHAN PRODUK
    // =====================================

    function renderPilihanProduk() {
        const produk = ambilProduk();

        produkSelect.innerHTML = `
            <option value="">Pilih Produk</option>
        `;

        produk.forEach(function (item) {
            produkSelect.innerHTML += `
                <option value="${escapeTeks(item.id_produk)}">
                    ${escapeTeks(item.nama_produk)}
                </option>
            `;
        });
    }

    // =====================================
    // TAMPILKAN STOK GUDANG
    // =====================================

    function renderStok() {
        const produk = ambilProduk();

        if (produk.length === 0) {
            stokTable.innerHTML = `
                <tr>
                    <td colspan="4" class="empty-state">
                        Belum ada data produk.
                    </td>
                </tr>
            `;
            return;
        }

        stokTable.innerHTML = produk.map(function (item) {
            return `
                <tr>
                    <td>${escapeTeks(item.nama_produk)}</td>
                    <td>${escapeTeks(cariKategori(item.id_kategori))}</td>
                    <td>${Number(item.stok) || 0}</td>
                    <td>${escapeTeks(item.lokasi || "Belum ditentukan")}</td>
                </tr>
            `;
        }).join("");
    }

    // =====================================
    // TAMPILKAN RIWAYAT MUTASI
    // =====================================

    function renderRiwayat() {
        const riwayat = ambilRiwayat();

        if (riwayat.length === 0) {
            riwayatTable.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-state">
                        Belum ada riwayat mutasi.
                    </td>
                </tr>
            `;
            return;
        }

        const dataTerbaru = [...riwayat].reverse();

        riwayatTable.innerHTML = dataTerbaru.map(function (item) {

            let kelas = "mutasi-antar";

            if (item.jenis === "Masuk") {
                kelas = "mutasi-masuk";
            } else if (item.jenis === "Keluar") {
                kelas = "mutasi-keluar";
            }

            let jumlahTampil = item.jumlah;

            if (item.jenis === "Masuk") {
                jumlahTampil = `+${item.jumlah}`;
            } else if (item.jenis === "Keluar") {
                jumlahTampil = `-${item.jumlah}`;
            }

            return `
                <tr>
                    <td>${escapeTeks(formatTanggal(item.tanggal))}</td>
                    <td>${escapeTeks(item.nama_produk)}</td>
                    <td>
                        <span class="mutasi-label ${kelas}">
                            ${escapeTeks(item.jenis)}
                        </span>
                    </td>
                    <td>${escapeTeks(jumlahTampil)}</td>
                    <td>${escapeTeks(item.petugas)}</td>
                </tr>
            `;
        }).join("");
    }

    // =====================================
    // PERUBAHAN JENIS MUTASI
    // =====================================

    jenisSelect.addEventListener("change", function () {

        if (jenisSelect.value === "Antar lokasi") {
            lokasiTujuanGroup.classList.remove("hidden");
            lokasiTujuanInput.required = true;
        } else {
            lokasiTujuanGroup.classList.add("hidden");
            lokasiTujuanInput.required = false;
            lokasiTujuanInput.value = "";
        }
    });

    // =====================================
    // PILIH PRODUK
    // =====================================

    produkSelect.addEventListener("change", function () {

        const produk = ambilProduk();

        const item = produk.find(function (data) {
            return data.id_produk === produkSelect.value;
        });

        if (item) {
            lokasiInput.value = item.lokasi || "";
        } else {
            lokasiInput.value = "";
        }
    });

    // =====================================
    // SIMPAN MUTASI
    // =====================================

    mutasiForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const idProduk = produkSelect.value;
        const jenis = jenisSelect.value;
        const jumlah = Number(jumlahInput.value);
        const tanggal = tanggalInput.value;
        const keterangan = document.getElementById("keterangan").value.trim();

        const lokasi = lokasiInput.value.trim();
        const lokasiTujuan = lokasiTujuanInput.value.trim();

        const produk = ambilProduk();

        const indexProduk = produk.findIndex(function (item) {
            return item.id_produk === idProduk;
        });

        if (indexProduk === -1) {
            alert("Produk tidak ditemukan.");
            return;
        }

        if (!jenis) {
            alert("Silakan pilih jenis mutasi.");
            return;
        }

        if (!Number.isInteger(jumlah) || jumlah < 1) {
            alert("Jumlah mutasi harus berupa bilangan bulat minimal 1.");
            return;
        }

        if (!tanggal) {
            alert("Tanggal mutasi harus diisi.");
            return;
        }

        const itemProduk = produk[indexProduk];
        const stokSekarang = Number(itemProduk.stok) || 0;

        // MUTASI MASUK
        if (jenis === "Masuk") {
            itemProduk.stok = stokSekarang + jumlah;

            if (lokasi) {
                itemProduk.lokasi = lokasi;
            }
        }

        // MUTASI KELUAR
        else if (jenis === "Keluar") {

            if (jumlah > stokSekarang) {
                alert("Stok tidak mencukupi untuk mutasi keluar.");
                return;
            }

            itemProduk.stok = stokSekarang - jumlah;

            if (lokasi) {
                itemProduk.lokasi = lokasi;
            }
        }

        // MUTASI ANTAR LOKASI
        else if (jenis === "Antar lokasi") {

            if (!lokasiTujuan) {
                alert("Lokasi tujuan harus diisi.");
                return;
            }

            if (!itemProduk.lokasi) {
                if (!lokasi) {
                    alert("Isi lokasi asal terlebih dahulu.");
                    return;
                }

                itemProduk.lokasi = lokasi;
            }

            if (itemProduk.lokasi.toLowerCase() !== lokasiTujuan.toLowerCase()) {
                itemProduk.lokasi = lokasiTujuan;
            } else {
                alert("Lokasi tujuan sama dengan lokasi produk saat ini.");
                return;
            }
        }

        // SIMPAN DATA PRODUK
        simpanProduk(produk);

        // BUAT DATA RIWAYAT
        const riwayat = ambilRiwayat();

        const dataMutasi = {
            id_mutasi: "MUT-" + Date.now(),
            id_produk: itemProduk.id_produk,
            nama_produk: itemProduk.nama_produk,
            jenis: jenis,
            jumlah: jumlah,
            tanggal: tanggal,
            lokasi_asal: lokasi,
            lokasi_tujuan: jenis === "Antar lokasi" ? lokasiTujuan : "",
            keterangan: keterangan,
            petugas: sesi.nama || "Staff Gudang"
        };

        riwayat.push(dataMutasi);
        simpanRiwayat(riwayat);

        alert("Mutasi stok berhasil disimpan.");

        mutasiForm.reset();
        tanggalInput.value = new Date().toISOString().split("T")[0];

        lokasiTujuanGroup.classList.add("hidden");
        lokasiTujuanInput.required = false;

        renderPilihanProduk();
        renderStok();
        renderRiwayat();
    });

    // =====================================
    // LOGOUT
    // =====================================

    document.getElementById("logoutBtn").addEventListener("click", function () {
        localStorage.removeItem("sesi");
        window.location.href = "../../index.html";
    });

    // =====================================
    // INISIALISASI HALAMAN
    // =====================================

    renderPilihanProduk();
    renderStok();
    renderRiwayat();

});