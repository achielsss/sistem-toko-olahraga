
/*
|--------------------------------------------------------------------------
| KELOLA USER - ADMIN/PEMILIK
|--------------------------------------------------------------------------
| FR-04:
| Tambah, ubah, hapus, dan nonaktifkan user.
|
| EKSTENSI (tidak di SRS):
| Penyimpanan status akun menggunakan field status_akun.
|--------------------------------------------------------------------------
*/

requireLogin(["admin"]);
initializeStorage();

const STORAGE_KEY = "users";

const currentSession = getData("sesi");
let daftarUser = getData(STORAGE_KEY) || [];

const tableBody = document.getElementById("userTableBody");
const searchInput = document.getElementById("searchUser");
const modal = document.getElementById("userModal");
const form = document.getElementById("userForm");

document.getElementById("adminName").textContent =
    currentSession?.nama || "Admin";

function simpanUser() {
    saveData(STORAGE_KEY, daftarUser);
}

function escapeUser(value) {
    return escapeHTML(String(value ?? ""));
}

function namaRole(role) {
    const roles = {
        pelanggan: "Pelanggan",
        kasir: "Kasir",
        "admin-online": "Admin Online",
        admin: "Admin/Pemilik",
        gudang: "Staff Gudang",
        keuangan: "Pihak Keuangan"
    };

    return roles[role] || role;
}

function statusUser(user) {
    return user.status_akun || "Aktif";
}

function tampilkanUser(keyword = "") {
    const kata = keyword.toLowerCase().trim();

    const hasil = daftarUser.filter(user => {
        return (
            String(user.nama || "").toLowerCase().includes(kata) ||
            String(user.username || "").toLowerCase().includes(kata)
        );
    });

    if (hasil.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-row">
                    Data user tidak ditemukan.
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = hasil.map(user => {
        const status = statusUser(user);
        const aktif = status === "Aktif";
        const akunSendiri = user.id_user === currentSession?.id_user;

        return `
            <tr>
                <td>${escapeUser(user.id_user)}</td>
                <td>${escapeUser(user.nama)}</td>
                <td>${escapeUser(user.username)}</td>
                <td>${escapeUser(user.email)}</td>
                <td>${escapeUser(namaRole(user.role))}</td>

                <td class="${aktif ? "status-active" : "status-inactive"}">
                    ${status}
                </td>

                <td class="action-cell">
                    <button
                        class="action-btn"
                        data-action="edit"
                        data-id="${escapeUser(user.id_user)}"
                    >Ubah</button>

                    <span>•</span>

                    ${
                        akunSendiri
                        ? `<span>Tidak dapat menonaktifkan diri</span>`
                        : `
                            <button
                                class="action-btn"
                                data-action="toggle"
                                data-id="${escapeUser(user.id_user)}"
                            >${aktif ? "Nonaktifkan" : "Aktifkan"}</button>
                        `
                    }

                    <span>•</span>

                    ${
                        akunSendiri
                        ? `<span>Tidak dapat menghapus diri</span>`
                        : `
                            <button
                                class="action-btn"
                                data-action="delete"
                                data-id="${escapeUser(user.id_user)}"
                            >Hapus</button>
                        `
                    }
                </td>
            </tr>
        `;
    }).join("");
}

function bukaModal(user = null) {
    form.reset();

    document.getElementById("userId").value =
        user ? user.id_user : "";

    document.getElementById("modalTitle").textContent =
        user ? "Ubah User" : "Tambah User";

    document.getElementById("nama").value = user?.nama || "";
    document.getElementById("username").value = user?.username || "";
    document.getElementById("email").value = user?.email || "";
    document.getElementById("noHp").value = user?.no_hp || "";
    document.getElementById("role").value = user?.role || "";

    document.getElementById("password").required = !user;

    document.getElementById("passwordHint").textContent = user
        ? "Kosongkan jika tidak ingin mengganti password."
        : "Password wajib diisi untuk user baru.";

    modal.classList.add("show");
}

function tutupModal() {
    modal.classList.remove("show");
    form.reset();
}

function buatIdUser() {
    const angkaTerbesar = daftarUser.reduce((maks, user) => {
        const angka = Number(
            String(user.id_user || "").replace(/\D/g, "")
        );

        return Math.max(maks, angka || 0);
    }, 0);

    return "U" + String(angkaTerbesar + 1).padStart(3, "0");
}

function usernameSudahDipakai(username, idUser) {
    return daftarUser.some(user =>
        String(user.username).toLowerCase() === username.toLowerCase() &&
        user.id_user !== idUser
    );
}

function emailSudahDipakai(email, idUser) {
    if (!email) return false;

    return daftarUser.some(user =>
        String(user.email || "").toLowerCase() === email.toLowerCase() &&
        user.id_user !== idUser
    );
}

// Tambah dan ubah user
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const idUser = document.getElementById("userId").value;
    const nama = document.getElementById("nama").value.trim();
    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const noHp = document.getElementById("noHp").value.trim();
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;

    if (!nama || !username || !email || !role) {
        showToast("Lengkapi data user terlebih dahulu.");
        return;
    }

    if (usernameSudahDipakai(username, idUser)) {
        showToast("Username sudah digunakan.");
        return;
    }

    if (emailSudahDipakai(email, idUser)) {
        showToast("Email sudah digunakan.");
        return;
    }

    if (!idUser && !password.trim()) {
        showToast("Password wajib diisi.");
        return;
    }

    if (idUser) {
        const index = daftarUser.findIndex(user =>
            user.id_user === idUser
        );

        if (index === -1) return;

        daftarUser[index] = {
            ...daftarUser[index],
            nama,
            username,
            email,
            no_hp: noHp,
            role
        };

        if (password.trim()) {
            daftarUser[index].password = password;
        }

        showToast("Data user berhasil diperbarui.");

    } else {
        daftarUser.push({
            id_user: buatIdUser(),
            nama,
            username,
            password,
            email,
            no_hp: noHp,
            role,
            status_akun: "Aktif"
        });

        showToast("User baru berhasil ditambahkan.");
    }

    simpanUser();
    tampilkanUser(searchInput.value);
    tutupModal();
});

// Aksi tabel
tableBody.addEventListener("click", function(event) {
    const tombol = event.target.closest("button[data-action]");

    if (!tombol) return;

    const id = tombol.dataset.id;
    const aksi = tombol.dataset.action;

    const user = daftarUser.find(item =>
        item.id_user === id
    );

    if (!user) return;

    if (aksi === "edit") {
        bukaModal(user);
        return;
    }

    if (user.id_user === currentSession?.id_user) {
        showToast("Akun yang sedang digunakan tidak dapat diubah statusnya.");
        return;
    }

    if (aksi === "toggle") {
        const statusBaru =
            statusUser(user) === "Aktif" ? "Nonaktif" : "Aktif";

        if (!confirm(
            `Yakin ingin mengubah status ${user.nama} menjadi ${statusBaru}?`
        )) return;

        user.status_akun = statusBaru;

        simpanUser();
        tampilkanUser(searchInput.value);

        showToast("Status user berhasil diperbarui.");
        return;
    }

    if (aksi === "delete") {
        if (!confirm(`Yakin ingin menghapus user ${user.nama}?`)) {
            return;
        }

        daftarUser = daftarUser.filter(item =>
            item.id_user !== id
        );

        simpanUser();
        tampilkanUser(searchInput.value);

        showToast("User berhasil dihapus.");
    }
});

// Pencarian
searchInput.addEventListener("input", function() {
    tampilkanUser(this.value);
});

// Modal
document.getElementById("addUserBtn").addEventListener("click", () => {
    bukaModal();
});

document.getElementById("closeModal").addEventListener("click", tutupModal);
document.getElementById("cancelBtn").addEventListener("click", tutupModal);

modal.addEventListener("click", function(event) {
    if (event.target === modal) {
        tutupModal();
    }
});

// Logout
document.getElementById("logoutBtn").addEventListener("click", logout);

// Tampilkan data pertama kali
tampilkanUser();
