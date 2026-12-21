
/*
 * STORE DATA SISTEM TOKO OLAHRAGA
 * Mengelola akses data localStorage.
 *
 * Kompatibel dengan penyimpanan proyek yang sudah ada.
 * Tidak mengubah data lama secara otomatis.
 */

const TokoStore = (() => {
    function get(key, defaultValue = []) {
        try {
            const data = localStorage.getItem(key);
            return data === null ? defaultValue : JSON.parse(data);
        } catch (error) {
            console.error("Gagal membaca data:", key, error);
            return defaultValue;
        }
    }

    function set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function getUsers() {
        return get("users", []);
    }

    function getCurrentUser() {
        const session = get("sesi", null);

        if (!session) return null;

        return getUsers().find(user =>
            user.id === session.id_user ||
            user.id_user === session.id_user
        ) || null;
    }

    function updateUser(userId, updatedData) {
        const users = getUsers();
        const index = users.findIndex(user =>
            user.id === userId || user.id_user === userId
        );

        if (index === -1) return false;

        users[index] = {
            ...users[index],
            ...updatedData
        };

        set("users", users);

        const session = get("sesi", null);

        if (session && session.id_user === userId) {
            session.nama = users[index].nama;
            set("sesi", session);
        }

        return true;
    }

    function getAddresses(userId) {
        return get("alamat_pengiriman", []).filter(address =>
            address.id_user === userId
        );
    }

    function saveAddress(addressData) {
        const addresses = get("alamat_pengiriman", []);

        if (addressData.id_alamat) {
            const index = addresses.findIndex(address =>
                address.id_alamat === addressData.id_alamat &&
                address.id_user === addressData.id_user
            );

            if (index === -1) return false;

            addresses[index] = {
                ...addresses[index],
                ...addressData
            };
        } else {
            addressData.id_alamat = "ALM" + Date.now();
            addresses.push(addressData);
        }

        if (addressData.is_utama) {
            addresses.forEach(address => {
                if (address.id_user === addressData.id_user) {
                    address.is_utama =
                        address.id_alamat === addressData.id_alamat;
                }
            });
        }

        set("alamat_pengiriman", addresses);
        return true;
    }

    function deleteAddress(addressId, userId) {
        const addresses = get("alamat_pengiriman", []);

        const filtered = addresses.filter(address =>
            !(address.id_alamat === addressId &&
              address.id_user === userId)
        );

        if (filtered.length === addresses.length) return false;

        set("alamat_pengiriman", filtered);
        return true;
    }

    function setPrimaryAddress(addressId, userId) {
        const addresses = get("alamat_pengiriman", []);
        let found = false;

        addresses.forEach(address => {
            if (address.id_user === userId) {
                address.is_utama = address.id_alamat === addressId;

                if (address.id_alamat === addressId) {
                    found = true;
                }
            }
        });

        if (!found) return false;

        set("alamat_pengiriman", addresses);
        return true;
    }

    return {
        get,
        set,
        getUsers,
        getCurrentUser,
        updateUser,
        getAddresses,
        saveAddress,
        deleteAddress,
        setPrimaryAddress
    };
})();
