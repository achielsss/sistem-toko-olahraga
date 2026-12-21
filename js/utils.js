// Inisialisasi data awal localStorage
function initializeStorage() {
    const initialData = {
        users: window.DATA_USERS,
        kategori: window.DATA_KATEGORI,
        produk: window.DATA_PRODUK,
        transaksi: [],
        detail_transaksi: [],
        pembayaran: [],
        mutasi_stok: [],
        alamat_pengiriman: [],
        pemasukan: [],
        pengeluaran: []
    };

    Object.entries(initialData).forEach(([key, value]) => {
        if (localStorage.getItem(key) === null) {
            localStorage.setItem(key, JSON.stringify(value));
        }
    });

    if (localStorage.getItem("favorit") === null) {
        localStorage.setItem("favorit", JSON.stringify([]));
    }

    // EKSTENSI (tidak di SRS): penyimpanan keranjang.
    if (localStorage.getItem("keranjang") === null) {
        localStorage.setItem("keranjang", JSON.stringify([]));
    }
}

function getData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function formatRupiah(number) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(number);
}

function getProduct(id) {
    return getData("produk").find(
        product => product.id_produk === id
    );
}

function showToast(message) {
    const toast = document.getElementById("toast");

    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}