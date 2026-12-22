const notificationButton = document.getElementById("notificationButton");
const notificationDropdown = document.getElementById("notificationDropdown");

function setNotificationDropdownOpen(isOpen) {
    notificationButton.setAttribute("aria-expanded", String(isOpen));
    notificationDropdown.hidden = !isOpen;
}

notificationButton.addEventListener("click", function (event) {
    event.stopPropagation();
    setNotificationDropdownOpen(notificationDropdown.hidden);
});

document.addEventListener("click", function (event) {
    if (!notificationButton.contains(event.target) && !notificationDropdown.contains(event.target)) {
        setNotificationDropdownOpen(false);
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !notificationDropdown.hidden) {
        setNotificationDropdownOpen(false);
        notificationButton.focus();
    }
});
