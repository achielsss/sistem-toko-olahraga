
initializeStorage();

const registerForm = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");

registerForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const nama = document.getElementById("nama").value.trim();
    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const no_hp = document.getElementById("no_hp").value.trim();
    const password = document.getElementById("password").value;

    const users = getData("users");

    // Validasi data kosong
    if (!nama || !username || !email || !no_hp || !password) {
        showMessage("Semua kolom wajib diisi.", "error");
        return;
    }

    // Validasi panjang password
    if (password.length < 6) {
        showMessage("Password minimal 6 karakter.", "error");
        return;
    }

    // Validasi username duplikat
    const usernameExists = users.some(user =>
        user.username.toLowerCase() === username.toLowerCase()
    );

    if (usernameExists) {
        showMessage("Username sudah digunakan.", "error");
        return;
    }

    // Validasi email duplikat
    const emailExists = users.some(user =>
        user.email &&
        user.email.toLowerCase() === email.toLowerCase()
    );

    if (emailExists) {
        showMessage("Email sudah terdaftar.", "error");
        return;
    }

    // Buat akun pelanggan baru
    const newUser = {
        id_user: "U" + Date.now(),
        nama: nama,
        username: username,
        email: email,
        no_hp: no_hp,
        password: password,
        role: "pelanggan"
    };

    users.push(newUser);

    saveData("users", users);

    showMessage(
        "Akun berhasil dibuat. Silakan login.",
        "success"
    );

    registerForm.reset();

    setTimeout(() => {
        window.location.href = "../../index.html";
    }, 1500);
});

function showMessage(message, type) {
    registerMessage.textContent = message;
    registerMessage.className = "register-message " + type;
}
