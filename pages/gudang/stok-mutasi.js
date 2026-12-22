const jenisMutasi = document.getElementById("jenis");
const lokasiGroup = document.getElementById("lokasiGroup");
const lokasiTujuanGroup = document.getElementById("lokasiTujuanGroup");
const lokasiTujuan = document.getElementById("lokasiTujuan");

function updateLocationFields() {
    const isTransfer = jenisMutasi.value === "Antar lokasi";

    lokasiGroup.classList.toggle("hidden", !jenisMutasi.value);
    lokasiTujuanGroup.classList.toggle("hidden", !isTransfer);
    lokasiTujuan.required = isTransfer;
}

jenisMutasi.addEventListener("change", updateLocationFields);
updateLocationFields();
