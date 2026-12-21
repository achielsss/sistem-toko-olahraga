function login(username, password) {
    const users = getData("users");

    const user = users.find(item =>
        (item.username === username || item.email === username) &&
        item.password === password
    );

    if (!user) {
        return {
            success: false,
            message: "Incorrect username or password."
        };
    }

    const session = {
        id_user: user.id_user,
        nama: user.nama,
        role: user.role
    };

    saveData("sesi", session);

    return {
        success: true,
        user: session
    };
}

function logout() {
    localStorage.removeItem("sesi");
    window.location.href = "/toko-olahraga/index.html";
}

function getSession() {
    return getData("sesi");
}

function requireLogin(allowedRoles = []) {
    const session = getSession();

    if (!session.id_user) {
        window.location.href = "/toko-olahraga/index.html";
        return false;
    }

    if (
        allowedRoles.length > 0 &&
        !allowedRoles.includes(session.role)
    ) {
        alert("You do not have permission to access this page.");
        window.location.href = "/toko-olahraga/index.html";
        return false;
    }

    return true;
}

function redirectByRole(role) {
    const routes = {
        pelanggan: "/toko-olahraga/pages/pelanggan/beranda.html",
        kasir: "/toko-olahraga/pages/kasir/transaksi.html",
        "admin-online": "/toko-olahraga/pages/admin-online/dasbor.html",
        admin: "/toko-olahraga/pages/admin/dasbor.html",
        gudang: "pages/gudang/stok-mutasi.html",
        keuangan: "/toko-olahraga/pages/keuangan/dasbor.html"
    };

    window.location.href = routes[role] || "/toko-olahraga/index.html";
}