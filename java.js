const navbarNav = document.querySelector(".navbar-nav");
const hamburgerMenu = document.querySelector("#hamburger-menu");
const menuOverlay = document.querySelector(".menu-overlay");

// ===============================
// BUKA / TUTUP MENU
// ===============================

hamburgerMenu.addEventListener("click", function (e) {
  e.preventDefault();

  navbarNav.classList.toggle("active");
  menuOverlay.classList.toggle("active");
});

// ===============================
// KLIK OVERLAY
// ===============================

menuOverlay.addEventListener("click", function () {
  navbarNav.classList.remove("active");
  menuOverlay.classList.remove("active");
});

// ===============================
// TUTUP MENU SETELAH MEMILIH NAVIGASI
// ===============================

const navbarLinks = document.querySelectorAll(".navbar-nav a");

navbarLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    navbarNav.classList.remove("active");
    menuOverlay.classList.remove("active");
  });
});

// ===============================
// JADWAL SHOLAT
// ===============================

const daftarSholatEl = document.querySelector("#daftar-sholat");
const pilihKotaEl = document.querySelector("#pilih-kota");

const KOTA_SHOLAT = [
  "Jakarta",
  "Bogor",
  "Depok",
  "Tangerang",
  "Bekasi",
  "Bandung",
  "Cirebon",
  "Semarang",
  "Yogyakarta",
  "Solo",
  "Surabaya",
  "Malang",
  "Medan",
  "Padang",
  "Pekanbaru",
  "Palembang",
  "Banjarmasin",
  "Pontianak",
  "Makassar",
  "Denpasar",
];

const WAKTU_SHOLAT = [
  { kunci: "Fajr", nama: "Subuh" },
  { kunci: "Dhuhr", nama: "Dzuhur" },
  { kunci: "Asr", nama: "Ashar" },
  { kunci: "Maghrib", nama: "Maghrib" },
  { kunci: "Isha", nama: "Isya" },
];

let jadwalHariIni = [];
let tanggalJadwal = "";
let indeksTergambar = -1;

function tanggalLokal(tanggal) {
  const tahun = tanggal.getFullYear();
  const bulan = String(tanggal.getMonth() + 1).padStart(2, "0");
  const hari = String(tanggal.getDate()).padStart(2, "0");
  return tahun + "-" + bulan + "-" + hari;
}

function jamKeMenit(jam) {
  const bersih = jam.split(" ")[0];
  const bagian = bersih.split(":").map(Number);
  return bagian[0] * 60 + bagian[1];
}

function formatTanggal(teks) {
  const tanggal = new Date(teks);
  if (Number.isNaN(tanggal.getTime())) return teks;
  return tanggal.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function isiPilihanKota() {
  const tersimpan = localStorage.getItem("kota-sholat") || "Jakarta";
  pilihKotaEl.innerHTML = KOTA_SHOLAT.map(function (kota) {
    const dipilih = kota === tersimpan ? " selected" : "";
    return '<option value="' + kota + '"' + dipilih + ">" + kota + "</option>";
  }).join("");
}

function indeksSholatBerikutnya(sekarangMenit) {
  const indeks = jadwalHariIni.findIndex(function (item) {
    return item.menit > sekarangMenit;
  });
  return indeks === -1 ? 0 : indeks;
}

function gambarKartu(sekarangMenit) {
  const indeksBerikutnya = indeksSholatBerikutnya(sekarangMenit);
  if (indeksBerikutnya === indeksTergambar && daftarSholatEl.children.length) {
    return jadwalHariIni[indeksBerikutnya];
  }

  indeksTergambar = indeksBerikutnya;
  daftarSholatEl.innerHTML = jadwalHariIni
    .map(function (item, indeks) {
      let status = "";
      if (indeks === indeksBerikutnya) status = " berikutnya";
      else if (item.menit <= sekarangMenit) status = " lewat";

      return (
        '<article class="kartu-sholat' +
        status +
        '"><span class="nama-sholat">' +
        item.nama +
        '</span><span class="waktu-sholat">' +
        item.jam +
        "</span></article>"
      );
    })
    .join("");

  return jadwalHariIni[indeksBerikutnya];
}

function perbaruiHitungMundur() {
  if (!jadwalHariIni.length) return;

  const sekarang = new Date();
  const menit = sekarang.getHours() * 60 + sekarang.getMinutes();
  const berikutnya = gambarKartu(menit);
  const tujuan = new Date();

  tujuan.setHours(
    Math.floor(berikutnya.menit / 60),
    berikutnya.menit % 60,
    0,
    0,
  );

  if (tujuan <= sekarang) tujuan.setDate(tujuan.getDate() + 1);

  const selisih = Math.max(0, Math.floor((tujuan - sekarang) / 1000));
  const jam = String(Math.floor(selisih / 3600)).padStart(2, "0");
  const sisaMenit = String(Math.floor((selisih % 3600) / 60)).padStart(2, "0");
  const detik = String(selisih % 60).padStart(2, "0");

  document.querySelector("#sholat-berikutnya").textContent = berikutnya.nama;
  document.querySelector("#hitung-mundur").textContent =
    jam + ":" + sisaMenit + ":" + detik;

  const hariIni = tanggalLokal(sekarang);
  if (tanggalJadwal && tanggalJadwal !== hariIni) {
    muatJadwalSholat(pilihKotaEl.value);
  }
}

async function muatJadwalSholat(kota) {
  const statusEl = document.querySelector("#jadwal-status");
  statusEl.textContent = "Memuat jadwal sholat...";

  const sekarang = new Date();
  const tanggalApi =
    String(sekarang.getDate()).padStart(2, "0") +
    "-" +
    String(sekarang.getMonth() + 1).padStart(2, "0") +
    "-" +
    sekarang.getFullYear();

  try {
    const respon = await fetch(
      "https://api.aladhan.com/v1/timingsByCity/" +
        tanggalApi +
        "?city=" +
        encodeURIComponent(kota) +
        "&country=Indonesia&method=20",
    );
    if (!respon.ok) throw new Error("Gagal memuat");

    const hasil = await respon.json();
    const waktu = hasil.data.timings;
    const hijri = hasil.data.date.hijri;

    indeksTergambar = -1;
    jadwalHariIni = WAKTU_SHOLAT.map(function (item) {
      const jam = waktu[item.kunci].split(" ")[0];
      return { nama: item.nama, jam: jam, menit: jamKeMenit(jam) };
    });
    tanggalJadwal = tanggalLokal(sekarang);

    document.querySelector("#tanggal-masehi").textContent = formatTanggal(
      hasil.data.date.readable,
    );
    document.querySelector("#tanggal-hijri").textContent =
      hijri.day + " " + hijri.month.en + " " + hijri.year + " H";
    document.querySelector("#waktu-imsak").textContent = waktu.Imsak.split(" ")[0];
    document.querySelector("#waktu-terbit").textContent =
      waktu.Sunrise.split(" ")[0];

    statusEl.textContent =
      "Perhitungan metode Kementerian Agama RI untuk " + kota + ", Indonesia.";
    perbaruiHitungMundur();
  } catch (error) {
    daftarSholatEl.innerHTML = "";
    statusEl.textContent =
      "Jadwal belum bisa dimuat. Periksa koneksi internet, lalu pilih kota lagi.";
  }
}

if (daftarSholatEl && pilihKotaEl) {
  isiPilihanKota();
  muatJadwalSholat(pilihKotaEl.value);

  pilihKotaEl.addEventListener("change", function () {
    localStorage.setItem("kota-sholat", pilihKotaEl.value);
    muatJadwalSholat(pilihKotaEl.value);
  });

  setInterval(perbaruiHitungMundur, 1000);
}
