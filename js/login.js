initializeStorage();

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", event => {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    const usernameError = document.getElementById("usernameError");
    const passwordError = document.getElementById("passwordError");
    const loginError = document.getElementById("loginError");

    usernameError.textContent = "";
    passwordError.textContent = "";
    loginError.textContent = "";

    let valid = true;

    if (!username) {
        usernameError.textContent = "Please enter your email or username.";
        valid = false;
    }

    if (!password) {
        passwordError.textContent = "Please enter your password.";
        valid = false;
    }

    if (!valid) return;

    const result = login(username, password);

    if (!result.success) {
        loginError.textContent = result.message;
        return;
    }

    redirectByRole(result.user.role);
});

document.getElementById("forgotPassword").addEventListener("click", event => {
    event.preventDefault();

    alert("Password recovery is not available in this demo.");
});