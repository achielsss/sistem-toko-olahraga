
/*
 * HALAMAN PROFIL DAN ALAMAT PELANGGAN
 *
 * FR-03: Sistem dapat menampilkan dan memperbarui profil pengguna.
 * FR-10: Pelanggan dapat memilih alamat pengiriman saat pemesanan.
 *
 * EKSTENSI (tidak di SRS):
 * - CRUD alamat langsung dari halaman profil.
 * - Mengatur alamat utama.
 * - Mengganti password.
 */

requireLogin(["pelanggan"]);
initializeStorage();

renderNavbar("shop");
renderFooter();

const currentUser = TokoStore.getCurrentUser();

const profileForm = document.getElementById("profileForm");
const addressForm = document.getElementById("addressForm");
const addressList = document.getElementById("addressList");
const addressModal = document.getElementById("addressModal");

let editingAddressId = null;

/* ==============================
   UTILITAS HALAMAN
============================== */

function showProfileToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

function escapeProfileHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

/* ==============================
   NAVIGASI QUERY STRING
============================== */

function initializeProfileTab() {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab") || "profil";

    const allowedTabs = ["profil", "alamat"];
    const activeTab = allowedTabs.includes(tab) ? tab : "profil";

    document.querySelectorAll("[data-tab]").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.tab === activeTab
        );
    });

    document.querySelectorAll("[data-tab-link]").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.tabLink === activeTab
        );
    });

    const target = activeTab === "alamat"
        ? document.getElementById("addressSection")
        : document.getElementById("profileSection");

    target.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}

/* ==============================
   PROFIL PELANGGAN
   FR-03
============================== */

function loadProfile() {
    if (!currentUser) {
        showProfileToast("Data pengguna tidak ditemukan.");
        return;
    }

    document.getElementById("nama").value =
        currentUser.nama || "";

    document.getElementById("username").value =
        currentUser.username || "";

    document.getElementById("email").value =
        currentUser.email || "";

    document.getElementById("no_hp").value =
        currentUser.no_hp || currentUser.no_hp_user || "";
}

function saveProfile(event) {
    event.preventDefault();

    const nama = document.getElementById("nama").value.trim();
    const email = document.getElementById("email").value.trim();
    const no_hp = document.getElementById("no_hp").value.trim();

    if (!nama || !email || !no_hp) {
        showProfileToast("Lengkapi semua data profil.");
        return;
    }

    const success = TokoStore.updateUser(
        currentUser.id || currentUser.id_user,
        {
            nama,
            email,
            no_hp
        }
    );

    if (success) {
        showProfileToast("Profil berhasil diperbarui.");
    } else {
        showProfileToast("Profil gagal diperbarui.");
    }
}

/* ==============================
   ALAMAT PENGIRIMAN
   EKSTENSI: CRUD ALAMAT
============================== */

function loadAddresses() {
    const userId = currentUser.id || currentUser.id_user;
    const addresses = TokoStore.getAddresses(userId);

    if (addresses.length === 0) {
        addressList.innerHTML = `
            <div class="empty-address">
                Belum ada alamat pengiriman.
                Silakan tambahkan alamat baru.
            </div>
        `;
        return;
    }

    addressList.innerHTML = addresses.map(address => `
        <article class="address-card ${address.is_utama ? "primary" : ""}">

            <div class="address-card-top">
                <h3>
                    ${escapeProfileHTML(address.label)}
                    ${address.is_utama
                        ? '<span class="primary-label">UTAMA</span>'
                        : ""}
                </h3>
            </div>

            <p>
                <strong>${escapeProfileHTML(address.nama_penerima)}</strong>
                • ${escapeProfileHTML(address.no_hp)}
            </p>

            <p>
                ${escapeProfileHTML(address.alamat)},
                ${escapeProfileHTML(address.kota)},
                ${escapeProfileHTML(address.provinsi)},
                ${escapeProfileHTML(address.kode_pos)}
            </p>

            <div class="address-actions">

                <button type="button"
                    data-action="edit"
                    data-id="${escapeProfileHTML(address.id_alamat)}">
                    Ubah
                </button>

                <button type="button"
                    class="delete"
                    data-action="delete"
                    data-id="${escapeProfileHTML(address.id_alamat)}">
                    Hapus
                </button>

                ${!address.is_utama ? `
                    <button type="button"
                        data-action="primary"
                        data-id="${escapeProfileHTML(address.id_alamat)}">
                        Jadikan Utama
                    </button>
                ` : ""}

            </div>
        </article>
    `).join("");
}

function openAddressModal(address = null) {
    addressForm.reset();

    editingAddressId = address ? address.id_alamat : null;

    document.getElementById("addressModalTitle").textContent =
        address ? "Ubah Alamat" : "Tambah Alamat";

    document.getElementById("addressId").value =
        address ? address.id_alamat : "";

    if (address) {
        document.getElementById("labelAlamat").value =
            address.label || "";

        document.getElementById("namaPenerima").value =
            address.nama_penerima || "";

        document.getElementById("teleponPenerima").value =
            address.no_hp || "";

        document.getElementById("alamatLengkap").value =
            address.alamat || "";

        document.getElementById("kota").value =
            address.kota || "";

        document.getElementById("provinsi").value =
            address.provinsi || "";

        document.getElementById("kodePos").value =
            address.kode_pos || "";

        document.getElementById("alamatUtama").checked =
            Boolean(address.is_utama);
    }

    addressModal.classList.remove("hidden");
}

function closeAddressModal() {
    addressModal.classList.add("hidden");
    editingAddressId = null;
}

function saveAddress(event) {
    event.preventDefault();

    const userId = currentUser.id || currentUser.id_user;

    const addressData = {
        id_alamat: editingAddressId,
        id_user: userId,
        label: document.getElementById("labelAlamat").value,
        nama_penerima: document.getElementById("namaPenerima").value.trim(),
        no_hp: document.getElementById("teleponPenerima").value.trim(),
        alamat: document.getElementById("alamatLengkap").value.trim(),
        kota: document.getElementById("kota").value.trim(),
        provinsi: document.getElementById("provinsi").value.trim(),
        kode_pos: document.getElementById("kodePos").value.trim(),
        is_utama: document.getElementById("alamatUtama").checked
    };

    if (!addressData.label ||
        !addressData.nama_penerima ||
        !addressData.no_hp ||
        !addressData.alamat ||
        !addressData.kota ||
        !addressData.provinsi ||
        !addressData.kode_pos) {

        showProfileToast("Lengkapi semua data alamat.");
        return;
    }

    const existingAddresses = TokoStore.getAddresses(userId);

    if (existingAddresses.length === 0) {
        addressData.is_utama = true;
    }

    const success = TokoStore.saveAddress(addressData);

    if (success) {
        closeAddressModal();
        loadAddresses();

        showProfileToast("Alamat berhasil disimpan.");
    } else {
        showProfileToast("Alamat gagal disimpan.");
    }
}

function handleAddressAction(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const addressId = button.dataset.id;
    const userId = currentUser.id || currentUser.id_user;

    const addresses = TokoStore.getAddresses(userId);

    const address = addresses.find(item =>
        item.id_alamat === addressId
    );

    if (!address) return;

    if (action === "edit") {
        openAddressModal(address);
    }

    if (action === "delete") {
        const confirmed = confirm(
            "Apakah Anda yakin ingin menghapus alamat ini?"
        );

        if (!confirmed) return;

        const success = TokoStore.deleteAddress(
            addressId,
            userId
        );

        if (success) {
            loadAddresses();
            showProfileToast("Alamat berhasil dihapus.");
        }
    }

    if (action === "primary") {
        const success = TokoStore.setPrimaryAddress(
            addressId,
            userId
        );

        if (success) {
            loadAddresses();
            showProfileToast("Alamat utama berhasil diubah.");
        }
    }
}

/* ==============================
   EKSTENSI: GANTI PASSWORD
============================== */

function changePassword(event) {
    event.preventDefault();

    const oldPassword = document.getElementById("oldPassword").value;
    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (oldPassword !== currentUser.password) {
        showProfileToast("Password lama tidak sesuai.");
        return;
    }

    if (newPassword.length < 6) {
        showProfileToast("Password minimal 6 karakter.");
        return;
    }

    if (newPassword !== confirmPassword) {
        showProfileToast("Konfirmasi password tidak sama.");
        return;
    }

    const success = TokoStore.updateUser(
        currentUser.id || currentUser.id_user,
        { password: newPassword }
    );

    if (success) {
        document.getElementById("passwordForm").reset();
        document.getElementById("passwordForm").classList.add("hidden");

        showProfileToast("Password berhasil diperbarui.");
    }
}

/* ==============================
   EVENT LISTENER
============================== */

profileForm.addEventListener("submit", saveProfile);

addressForm.addEventListener("submit", saveAddress);

addressList.addEventListener("click", handleAddressAction);

document.getElementById("addAddress").addEventListener("click", () => {
    openAddressModal();
});

document.getElementById("closeAddressModal").addEventListener(
    "click",
    closeAddressModal
);

document.getElementById("cancelPasswordForm").addEventListener(
    "click",
    () => {
        document.getElementById("passwordForm").classList.add("hidden");
    }
);

document.getElementById("showPasswordForm").addEventListener(
    "click",
    () => {
        document.getElementById("passwordForm").classList.toggle("hidden");
    }
);

document.getElementById("passwordForm").addEventListener(
    "submit",
    changePassword
);

document.getElementById("signOut").addEventListener("click", event => {
    event.preventDefault();

    localStorage.removeItem("sesi");
    window.location.href = "../../index.html";
});

/* ==============================
   INISIALISASI
============================== */

if (!currentUser) {
    window.location.href = "../../index.html";
} else {
    loadProfile();
    loadAddresses();
    initializeProfileTab();
}
