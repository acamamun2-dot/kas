
const form = document.getElementById("formKas");
const historyKas = document.getElementById("historyKas");

let dataKas = JSON.parse(
    localStorage.getItem("dataKasOSIS")
) || [];

// Format rupiah
function formatRupiah(angka) {
    return "Rp " + angka.toLocaleString("id-ID");
}

// Tanggal hari ini
function tanggalSekarang() {
    const sekarang = new Date();

    const tahun = sekarang.getFullYear();
    const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
    const hari = String(sekarang.getDate()).padStart(2, "0");

    return `${tahun}-${bulan}-${hari}`;
}

document.getElementById("tanggal").value = tanggalSekarang();

document.getElementById("tanggalHariIni").textContent =
    new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// Simpan data
function simpanData() {
    localStorage.setItem(
        "dataKasOSIS",
        JSON.stringify(dataKas)
    );
}

// Tampilkan history dan rekap
function tampilkanData() {
    historyKas.innerHTML = "";

    let totalMasuk = 0;
    let totalKeluar = 0;

    dataKas.forEach((data, index) => {
        if (data.jenis === "masuk") {
            totalMasuk += data.nominal;
        } else {
            totalKeluar += data.nominal;
        }

        const tanggal = new Date(
            data.tanggal + "T00:00:00"
        ).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });

        const tr = document.createElement("tr");

        const values = [
            index + 1,
            tanggal,
            data.jenis === "masuk" ? "Masuk" : "Keluar",
            formatRupiah(data.nominal),
            data.keterangan
        ];

        values.forEach((value, i) => {
            const td = document.createElement("td");
            td.textContent = value;

            if (i === 2) {
                td.className = data.jenis === "masuk"
                    ? "jenis-masuk"
                    : "jenis-keluar";
            }

            tr.appendChild(td);
        });

        const aksi = document.createElement("td");
        const hapus = document.createElement("button");

        hapus.textContent = "Hapus";
        hapus.className = "btn-hapus";

        hapus.onclick = function() {
            if (confirm("Hapus transaksi ini?")) {
                dataKas.splice(index, 1);
                simpanData();
                tampilkanData();
            }
        };

        aksi.appendChild(hapus);
        tr.appendChild(aksi);

        historyKas.appendChild(tr);
    });

    document.getElementById("totalMasuk").textContent =
        formatRupiah(totalMasuk);

    document.getElementById("totalKeluar").textContent =
        formatRupiah(totalKeluar);

    document.getElementById("saldo").textContent =
        formatRupiah(totalMasuk - totalKeluar);

    if (dataKas.length === 0) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");

        td.colSpan = 6;
        td.textContent = "Belum ada transaksi kas";
        td.style.padding = "25px";

        tr.appendChild(td);
        historyKas.appendChild(tr);
    }
}

// Tambah transaksi
form.addEventListener("submit", function(e) {
    e.preventDefault();

    const tanggal = document.getElementById("tanggal").value;
    const nominal = Number(document.getElementById("nominal").value);
    const jenis = document.getElementById("jenis").value;
    const keterangan = document.getElementById("keterangan").value.trim();

    if (!tanggal || !keterangan || nominal <= 0 ||
        !Number.isSafeInteger(nominal)) {
        alert("Mohon isi data dengan benar!");
        return;
    }

    dataKas.push({
        tanggal,
        nominal,
        jenis,
        keterangan
    });

    simpanData();
    tampilkanData();

    form.reset();
    document.getElementById("tanggal").value = tanggalSekarang();

    alert("Transaksi berhasil disimpan!");
});

// Batalkan input terakhir
document.getElementById("btnUndo").addEventListener("click", function() {
    if (dataKas.length === 0) {
        alert("Belum ada transaksi!");
        return;
    }

    if (confirm("Batalkan transaksi terakhir?")) {
        dataKas.pop();
        simpanData();
        tampilkanData();
    }
});

// Reset semua data
document.getElementById("btnReset").addEventListener("click", function() {
    if (dataKas.length === 0) {
        alert("Data kas masih kosong!");
        return;
    }

    const yakin = confirm(
        "PERINGATAN! Semua riwayat kas OSIS akan dihapus. Lanjutkan?"
    );

    if (yakin) {
        dataKas = [];
        simpanData();
        tampilkanData();

        alert("Semua data kas berhasil direset!");
    }
});

// Jalankan pertama kali
tampilkanData();
