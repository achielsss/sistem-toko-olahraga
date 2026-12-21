
/*
|--------------------------------------------------------------------------
| DATA TRANSAKSI TOKO OLAHRAGA
|--------------------------------------------------------------------------
| Menyimpan data transaksi online dan offline.
| Data detail transaksi disimpan terpisah.
|
| EKSTENSI (tidak di SRS):
| Data harga modal digunakan untuk simulasi perhitungan laba.
|--------------------------------------------------------------------------
*/

const DATA_TRANSAKSI = [
    {
        id_transaksi: "TRX001",
        no_pesanan: "INV-0001",
        id_user: "U001",
        nama_pelanggan: "Andi",
        tanggal: new Date().toISOString().split("T")[0],
        jenis: "Online",
        metode_pembayaran: "Transfer Bank",
        status_pembayaran: "Lunas",
        status: "Selesai",
        total: 450000
    },
    {
        id_transaksi: "TRX002",
        no_pesanan: "INV-0002",
        id_user: "U001",
        nama_pelanggan: "Budi",
        tanggal: new Date().toISOString().split("T")[0],
        jenis: "Online",
        metode_pembayaran: "QRIS",
        status_pembayaran: "Menunggu",
        status: "Menunggu Pembayaran",
        total: 350000
    },
    {
        id_transaksi: "TRX003",
        no_pesanan: "INV-0003",
        id_user: "U001",
        nama_pelanggan: "Citra",
        tanggal: new Date().toISOString().split("T")[0],
        jenis: "Online",
        metode_pembayaran: "Transfer Bank",
        status_pembayaran: "Lunas",
        status: "Diproses",
        total: 750000
    },
    {
        id_transaksi: "TRX004",
        no_pesanan: "INV-0004",
        id_user: "U001",
        nama_pelanggan: "Deni",
        tanggal: new Date().toISOString().split("T")[0],
        jenis: "Offline",
        metode_pembayaran: "Tunai",
        status_pembayaran: "Lunas",
        status: "Selesai",
        total: 250000
    },
    {
        id_transaksi: "TRX005",
        no_pesanan: "INV-0005",
        id_user: "U001",
        nama_pelanggan: "Eka",
        tanggal: new Date().toISOString().split("T")[0],
        jenis: "Online",
        metode_pembayaran: "QRIS",
        status_pembayaran: "Lunas",
        status: "Dikirim",
        total: 600000
    }
];

const DATA_DETAIL_TRANSAKSI = [
    {
        id_detail: "DT001",
        id_transaksi: "TRX001",
        id_produk: "P001",
        nama_produk: "Produk Olahraga 1",
        jumlah: 1,
        harga_jual: 450000,
        harga_modal: 300000,
        subtotal: 450000
    },
    {
        id_detail: "DT002",
        id_transaksi: "TRX002",
        id_produk: "P002",
        nama_produk: "Produk Olahraga 2",
        jumlah: 1,
        harga_jual: 350000,
        harga_modal: 250000,
        subtotal: 350000
    },
    {
        id_detail: "DT003",
        id_transaksi: "TRX003",
        id_produk: "P003",
        nama_produk: "Produk Olahraga 3",
        jumlah: 1,
        harga_jual: 750000,
        harga_modal: 500000,
        subtotal: 750000
    },
    {
        id_detail: "DT004",
        id_transaksi: "TRX004",
        id_produk: "P004",
        nama_produk: "Produk Olahraga 4",
        jumlah: 1,
        harga_jual: 250000,
        harga_modal: 175000,
        subtotal: 250000
    },
    {
        id_detail: "DT005",
        id_transaksi: "TRX005",
        id_produk: "P005",
        nama_produk: "Produk Olahraga 5",
        jumlah: 1,
        harga_jual: 600000,
        harga_modal: 400000,
        subtotal: 600000
    }
];

// Simpan data awal ke localStorage hanya jika belum tersedia.
if (localStorage.getItem("transaksi") === null) {
    localStorage.setItem(
        "transaksi",
        JSON.stringify(DATA_TRANSAKSI)
    );
}

if (localStorage.getItem("detail_transaksi") === null) {
    localStorage.setItem(
        "detail_transaksi",
        JSON.stringify(DATA_DETAIL_TRANSAKSI)
    );
}
