const productSelect = document.getElementById("ratingProduct");

function updateSelectedProduct() {
    const selectedOption = productSelect.options[productSelect.selectedIndex];
    document.querySelector(".rated-product-image").textContent = selectedOption.dataset.icon;
    document.querySelector(".rated-product-name").textContent = selectedOption.textContent;
    document.querySelector(".rated-product-price").textContent = selectedOption.dataset.price;
    document.querySelector(".rated-product-normal-price").textContent = selectedOption.dataset.normalPrice;
}

updateSelectedProduct();
productSelect.addEventListener("change", updateSelectedProduct);
