
// ========================================
// NAVBAR
// ========================================

function renderNavbar(activePage = "") {
    const navbar = document.getElementById("navbar");

    if (!navbar) return;

    navbar.innerHTML = `
        <div class="announcement-bar">
            FREE SHIPPING FOR ORDERS OVER Rp. 500.000
        </div>

        <div class="container">
            <header class="navbar">

                <a href="beranda.html" class="logo">
                    OLAHRAGA
                </a>

                <button
                    class="menu-toggle"
                    id="menuToggle"
                    type="button"
                    aria-label="Open navigation menu"
                    aria-expanded="false"
                >
                    ☰
                </button>

                <nav class="nav-links" id="navLinks">

                    <a href="beranda.html"
                       class="${activePage === "home" ? "active" : ""}">
                        HOME
                    </a>

                    <a href="katalog.html"
                       class="${activePage === "shop" ? "active" : ""}">
                        SHOP
                    </a>

                    <a href="katalog.html?category=men">MEN</a>
                    <a href="katalog.html?category=women">WOMEN</a>
                    <a href="katalog.html?category=sports">SPORTS</a>
                    <a href="katalog.html?category=sale">SALE</a>
                    <a href="katalog.html?promo=true">PROMO</a>

                </nav>

                <div class="nav-actions">

                    <!-- SEARCH -->
                    <form id="searchForm">
                        <input
                            type="search"
                            class="search-input"
                            id="navSearch"
                            placeholder="Search product..."
                            aria-label="Search product"
                        >
                    </form>

                    <!-- WISHLIST -->
                    <a href="favorit.html" class="nav-wishlist">
                        Wishlist
                    </a>

                    <!-- CART -->
                    <a
                        href="keranjang.html"
                        class="nav-icon"
                        aria-label="Shopping bag"
                    >
                        🛒
                    </a>

                    <!-- NOTIFICATION -->
                    <button
                        class="nav-notification-button"
                        id="notificationButton"
                        type="button"
                        aria-label="Notifications"
                        aria-expanded="false"
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"></path>
                            <path d="M10 21h4"></path>
                        </svg>

                        <span class="notification-dot"></span>
                    </button>

                    <!-- PROFILE -->
                    <button
                        class="nav-profile-button"
                        id="profileMenuButton"
                        type="button"
                        aria-label="Menu profil"
                        aria-expanded="false"
                    >
                        <span class="nav-profile-avatar">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="12" cy="8" r="4"></circle>
                                <path d="M4.5 21c.5-4.2 3.4-6.5 7.5-6.5s7 2.3 7.5 6.5"></path>
                            </svg>
                        </span>

                        <span class="nav-profile-chevron">⌄</span>
                    </button>

                </div>
            </header>
        </div>
    `;


    // ========================================
    // MOBILE MENU
    // ========================================

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", () => {
            const opened = navLinks.classList.toggle("open");

            menuToggle.setAttribute(
                "aria-expanded",
                String(opened)
            );
        });
    }


    // ========================================
    // SEARCH
    // ========================================

    const searchForm = document.getElementById("searchForm");

    if (searchForm) {
        searchForm.addEventListener("submit", event => {
            event.preventDefault();

            const keyword = document
                .getElementById("navSearch")
                .value.trim();

            window.location.href =
                `katalog.html?search=${encodeURIComponent(keyword)}`;
        });
    }


    // ========================================
    // NOTIFICATION EVENT
    // ========================================

    const notificationButton = document.getElementById(
        "notificationButton"
    );

    if (notificationButton) {
        notificationButton.addEventListener(
            "click",
            showNotificationMenu
        );
    }


    // ========================================
    // PROFILE EVENT
    // ========================================

    const profileButton = document.getElementById(
        "profileMenuButton"
    );

    if (profileButton) {
        profileButton.addEventListener(
            "click",
            showProfileMenu
        );
    }
}


// ========================================
// FOOTER
// ========================================

function renderFooter() {
    const footer = document.getElementById("footer");

    if (!footer) return;

    footer.innerHTML = `
        <div class="container footer">
            © Toko Olahraga.
        </div>
    `;
}


// ========================================
// PRODUCT CARD
// ========================================

function renderProductCard(product) {
    const price = product.harga_promo > 0
        ? product.harga_promo
        : product.harga;

    const imageContent = product.foto
        ? `
            <img
                src="${escapeHTML(product.foto)}"
                alt="${escapeHTML(product.nama_produk)}"
            >
        `
        : `
            <div class="product-placeholder">
                🏅
            </div>
        `;

    return `
        <article class="product-card">

            <a href="detail-produk.html?id=${encodeURIComponent(product.id_produk)}">

                <div class="product-image">

                    ${imageContent}

                    ${
                        product.harga_promo > 0
                            ? `<span class="product-badge">SALE</span>`
                            : `<span class="product-badge">NEW</span>`
                    }

                </div>

                <h3 class="product-name">
                    ${escapeHTML(product.nama_produk)}
                </h3>

                <div class="product-price">
                    ${formatRupiah(price)}

                    ${
                        product.harga_promo > 0
                            ? `
                                <span class="old-price">
                                    ${formatRupiah(product.harga)}
                                </span>
                            `
                            : ""
                    }
                </div>

            </a>

        </article>
    `;
}


// ========================================
// PROFILE DROPDOWN
// ========================================

function showProfileMenu(event) {
    event.stopPropagation();

    const button = document.getElementById(
        "profileMenuButton"
    );

    const navActions = button?.closest(".nav-actions");

    if (!button || !navActions) return;

    let menu = document.getElementById("profileDropdown");

    // Tutup jika sudah terbuka
    if (menu) {
        menu.remove();
        button.setAttribute("aria-expanded", "false");
        return;
    }

    // Ambil sesi pengguna
    let session;

    try {
        session = JSON.parse(
            localStorage.getItem("sesi")
        );
    } catch (error) {
        console.error("Gagal membaca sesi:", error);
        return;
    }

    if (!session) return;

    menu = document.createElement("div");
    menu.id = "profileDropdown";
    menu.className = "profile-dropdown";

    menu.innerHTML = `
        <div class="profile-dropdown-header">

            <div class="profile-dropdown-avatar">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="8" r="4"></circle>
                    <path d="M4.5 21c.5-4.2 3.4-6.5 7.5-6.5s7 2.3 7.5 6.5"></path>
                </svg>
            </div>

            <div class="profile-dropdown-info">
                <strong>
                    ${escapeHTML(session.nama || "Pengguna")}
                </strong>

                <span>
                    ${escapeHTML(session.role || "")}
                </span>
            </div>

        </div>

        ${
            session.role === "pelanggan"
                ? `
                    <a href="profil.html" class="profile-dropdown-link">
                        <span>♙</span>
                        Profil Saya
                    </a>
                `
                : ""
        }

        <button
            type="button"
            class="profile-dropdown-logout"
            id="profileLogoutButton"
        >
            <span>↪</span>
            Keluar
        </button>
    `;

    navActions.appendChild(menu);

    button.setAttribute("aria-expanded", "true");


    // LOGOUT
    const logoutButton = document.getElementById(
        "profileLogoutButton"
    );

    logoutButton.addEventListener("click", () => {
        if (typeof logout === "function") {
            logout();
        } else {
            localStorage.removeItem("sesi");
            window.location.href = "/toko-olahraga/index.html";
        }
    });


    // TUTUP KETIKA KLIK DI LUAR
    function closeProfileMenu(e) {
        if (
            !menu.contains(e.target) &&
            !button.contains(e.target)
        ) {
            menu.remove();

            button.setAttribute("aria-expanded", "false");

            document.removeEventListener(
                "click",
                closeProfileMenu
            );
        }
    }

    setTimeout(() => {
        document.addEventListener(
            "click",
            closeProfileMenu
        );
    }, 0);
}


// ========================================
// NOTIFICATION DROPDOWN
// ========================================

function showNotificationMenu(event) {
    event.stopPropagation();

    const button = document.getElementById(
        "notificationButton"
    );

    if (!button) return;

    let menu = document.getElementById(
        "notificationDropdown"
    );

    // Tutup jika sudah terbuka
    if (menu) {
        menu.remove();

        button.setAttribute("aria-expanded", "false");
        return;
    }

    menu = document.createElement("div");

    menu.id = "notificationDropdown";
    menu.className = "notification-dropdown";

    menu.innerHTML = `
        <div class="notification-header">
            <strong>Notifikasi</strong>
            <span>Terbaru</span>
        </div>

        <div class="notification-empty">

            <div class="notification-empty-icon">
                🔔
            </div>

            <strong>Belum ada notifikasi</strong>

            <p>
                Notifikasi terbaru akan muncul di sini.
            </p>

        </div>
    `;

    button.closest(".nav-actions").appendChild(menu);

    button.setAttribute("aria-expanded", "true");


    // TUTUP KETIKA KLIK DI LUAR
    function closeNotificationMenu(e) {
        if (
            !menu.contains(e.target) &&
            !button.contains(e.target)
        ) {
            menu.remove();

            button.setAttribute("aria-expanded", "false");

            document.removeEventListener(
                "click",
                closeNotificationMenu
            );
        }
    }

    setTimeout(() => {
        document.addEventListener(
            "click",
            closeNotificationMenu
        );
    }, 0);
}
