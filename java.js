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
// DROPDOWN TENTANG KAMI DI MENU
// ===============================

const navDropdownToggles = document.querySelectorAll(".nav-dropdown-toggle");

navDropdownToggles.forEach(function (toggle) {
  toggle.addEventListener("click", function (e) {
    e.stopPropagation();
    const parent = toggle.closest(".nav-dropdown");
    const menu = parent ? parent.querySelector(".nav-dropdown-menu") : null;
    if (!menu) return;

    const akanBuka = menu.hidden;
    menu.hidden = !akanBuka;
    parent.classList.toggle("open", akanBuka);
    toggle.setAttribute("aria-expanded", akanBuka ? "true" : "false");
  });
});

document.addEventListener("click", function (e) {
  if (e.target.closest(".nav-dropdown")) return;
  document.querySelectorAll(".nav-dropdown.open").forEach(function (dropdown) {
    const menu = dropdown.querySelector(".nav-dropdown-menu");
    const toggle = dropdown.querySelector(".nav-dropdown-toggle");
    if (menu) menu.hidden = true;
    dropdown.classList.remove("open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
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

// ===============================
// FILTER JADWAL KAJIAN & TPA
// ===============================

const kajianTabs = document.querySelectorAll(".kajian-tab");
const kajianCards = document.querySelectorAll(".kajian-card");

if (kajianTabs.length && kajianCards.length) {
  kajianTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      const filter = tab.getAttribute("data-filter");

      kajianTabs.forEach(function (item) {
        const aktif = item === tab;
        item.classList.toggle("active", aktif);
        item.setAttribute("aria-selected", aktif ? "true" : "false");
      });

      kajianCards.forEach(function (card) {
        const kategori = card.getAttribute("data-kategori");
        const tampil = filter === "semua" || kategori === filter;
        card.classList.toggle("hidden", !tampil);
      });
    });
  });
}

// ===============================
// MODAL DETAIL LAYANAN PUBLIK
// ===============================

const DATA_LAYANAN = {
  reservasi: {
    kategori: "Sekretariat DKM",
    judul: "Reservasi Ruang & Kegiatan Musholla",
    deskripsi:
      "Jamaah dan warga sekitar dapat mengajukan peminjaman ruang utama atau serambi Musholla Baitul Ilmi untuk kegiatan positif dan syiar Islam.",
    info: [
      "Pengajuan dilakukan minimal 7 hari sebelum acara berlangsung.",
      "Cocok untuk akad nikah sederhana, tasyakuran, pengajian keluarga, atau rapat warga.",
      "Menjaga kebersihan, ketertiban, serta menyesuaikan jadwal sholat berjamaah.",
    ],
    topik: "Reservasi Ruang Musholla",
  },
  ziswaf: {
    kategori: "ZISWAF Baitul Ilmi",
    judul: "Zakat, Infaq, Sedekah & Wakaf",
    deskripsi:
      "Salurkan zakat, infaq, dan sedekah Anda untuk mendukung operasional Musholla Baitul Ilmi, TPA anak, serta santunan yatim & dhuafa.",
    info: [
      "Transfer ke blu by BCA No. Rek 0040 8508 8168 a.n. Nur Zain Pradana.",
      "Kotak amal dan penerimaan langsung tersedia di sekretariat musholla.",
      "Konfirmasi transfer melalui WhatsApp DKM atau formulir kontak untuk pencatatan amanah.",
    ],
    topik: "Zakat, Infaq & Sedekah",
  },
  tpa: {
    kategori: "Pendidikan Al-Qur'an",
    judul: "Pendaftaran Santri TPA Baitul Ilmi",
    deskripsi:
      "Program pembinaan baca tulis Al-Qur'an untuk anak-anak di Musholla Baitul Ilmi dengan pengajaran talaqqi, materi keislaman, dan tahsinul Qur'an.",
    info: [
      "Kelas Iqra: Senin – Kamis pukul 18.00 – 19.30 WIB (Ba'da Maghrib – Ba'da Isya) dengan pemberian materi & mengaji talaqqi.",
      "Kelas Al-Qur'an: Senin – Jumat pukul 18.00 – 19.30 WIB (Senin–Kamis pemberian materi & mengaji talaqqi, Jumat khusus Tahsinul Qur'an).",
      "Terbuka untuk pendaftaran santri baru melalui sekretariat atau formulir kontak.",
    ],
    topik: "Pendaftaran TPA Anak",
  },
  konsultasi: {
    kategori: "Bimbingan Ibadah",
    judul: "Konsultasi Agama & Tahsin Al-Qur'an",
    deskripsi:
      "Layanan pendampingan keagamaan dan perbaikan bacaan Al-Qur'an bagi jamaah bapak-bapak, ibu-ibu, maupun remaja masjid.",
    info: [
      "Konsultasi fiqih ibadah harian, keluarga, maupun persiapan ibadah.",
      "Jadwal tatap muka dapat disesuaikan setelah waktu sholat Maghrib atau Isya.",
      "Silakan ajukan topik konsultasi melalui formulir kontak untuk penjadwalan ustadz.",
    ],
    topik: "Konsultasi & Layanan Sosial",
  },
  sosial: {
    kategori: "Layanan Sosial Umat",
    judul: "Layanan Sosial & Kedukaan Warga",
    deskripsi:
      "DKM Baitul Ilmi membantu koordinasi warga untuk urusan kedukaan (fardhu kifayah), peminjaman perlengkapan jenazah, dan bantuan darurat.",
    info: [
      "Layanan koordinasi cepat tersedia setiap hari melalui nomor telepon/WhatsApp DKM.",
      "Meliputi koordinasi pemulasaraan jenazah, takziah, dan pembacaan doa bersama.",
      "Gratis untuk warga sekitar lingkungan Musholla Baitul Ilmi.",
    ],
    topik: "Konsultasi & Layanan Sosial",
  },
  kunjungan: {
    kategori: "Kemitraan & Dakwah",
    judul: "Kunjungan & Kerjasama Kegiatan",
    deskripsi:
      "Kami menyambut baik ajakan kolaborasi dari sekolah, kampus, komunitas dakwah, maupun majelis taklim sekitar.",
    info: [
      "Meliputi kegiatan bakti sosial, santunan, pesantren kilat, dan kajian bersama.",
      "Pengajuan kerjasama dapat dikirim melalui email dkmbaitulilmiselangcau@gmail.com atau formulir kontak.",
      "Tim DKM akan merespons maksimal dalam 1x24 jam kerja.",
    ],
    topik: "Lainnya",
  },
};

const layananModal = document.querySelector("#layanan-modal");
const layananModalBox = document.querySelector("#layanan-modal-box");
const modalStandardBody = document.querySelector("#modal-standard-body");
const modalZiswafBody = document.querySelector("#modal-ziswaf-body");
const modalBackdrop = document.querySelector("#modal-backdrop");
const modalCloseBtn = document.querySelector("#modal-close");
const modalTutupBtn = document.querySelector("#modal-tutup-btn");
const ziswafTutupBtn = document.querySelector("#ziswaf-tutup-btn");
const ziswafFormLink = document.querySelector("#ziswaf-form-link");
const modalHubungiBtn = document.querySelector("#modal-hubungi-btn");
const topikPesanSelect = document.querySelector("#topik-pesan");

function bukaModalLayanan(kode) {
  if (!layananModal) return;

  const isZiswaf = kode === "ziswaf";
  if (layananModalBox) {
    layananModalBox.classList.toggle("is-ziswaf", isZiswaf);
  }
  if (modalStandardBody) {
    modalStandardBody.hidden = isZiswaf;
  }
  if (modalZiswafBody) {
    modalZiswafBody.hidden = !isZiswaf;
  }

  if (!isZiswaf) {
    const data = DATA_LAYANAN[kode];
    if (!data) return;

    document.querySelector("#modal-kategori").textContent = data.kategori;
    document.querySelector("#modal-judul").textContent = data.judul;
    document.querySelector("#modal-deskripsi").textContent = data.deskripsi;

    const daftarEl = document.querySelector("#modal-daftar-info");
    daftarEl.innerHTML = data.info
      .map(function (item) {
        return "<li>" + item + "</li>";
      })
      .join("");

    modalHubungiBtn.setAttribute("data-topik", data.topik);
  }

  layananModal.hidden = false;
  document.body.style.overflow = "hidden";
}

function tutupModalLayanan() {
  if (!layananModal) return;
  layananModal.hidden = true;
  document.body.style.overflow = "";
}

document.querySelectorAll("[data-layanan]").forEach(function (btn) {
  btn.addEventListener("click", function () {
    bukaModalLayanan(btn.getAttribute("data-layanan"));
  });
});

if (new URLSearchParams(window.location.search).get("donasi") === "1") {
  bukaModalLayanan("ziswaf");
}

if (modalBackdrop) {
  modalBackdrop.addEventListener("click", tutupModalLayanan);
}
if (modalCloseBtn) {
  modalCloseBtn.addEventListener("click", tutupModalLayanan);
}
if (modalTutupBtn) {
  modalTutupBtn.addEventListener("click", tutupModalLayanan);
}
if (ziswafTutupBtn) {
  ziswafTutupBtn.addEventListener("click", tutupModalLayanan);
}
if (ziswafFormLink) {
  ziswafFormLink.addEventListener("click", function () {
    if (topikPesanSelect) {
      topikPesanSelect.value = "Zakat, Infaq & Sedekah";
    }
    tutupModalLayanan();
  });
}
if (modalHubungiBtn) {
  modalHubungiBtn.addEventListener("click", function () {
    const topik = modalHubungiBtn.getAttribute("data-topik");
    if (topikPesanSelect && topik) {
      topikPesanSelect.value = topik;
    }
    tutupModalLayanan();
  });
}

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && layananModal && !layananModal.hidden) {
    tutupModalLayanan();
  }
});

// ===============================
// SALIN REKENING INFAQ
// ===============================

const btnSalinRekening = document.querySelector("#btn-salin-rekening");
const statusSalinRekening = document.querySelector("#status-salin-rekening");

if (btnSalinRekening && statusSalinRekening) {
  let statusSalinTimeout;

  btnSalinRekening.addEventListener("click", async function () {
    try {
      const teksRekening = btnSalinRekening.dataset.nomorRekening;
      if (!teksRekening) {
        throw new Error("Nomor rekening untuk disalin belum tersedia.");
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(teksRekening);
      } else {
        const sementara = document.createElement("textarea");
        sementara.value = teksRekening;
        sementara.setAttribute("readonly", "");
        sementara.style.position = "fixed";
        sementara.style.opacity = "0";
        document.body.appendChild(sementara);

        let berhasilDisalin = false;
        try {
          sementara.select();
          berhasilDisalin = document.execCommand("copy");
        } finally {
          sementara.remove();
        }

        if (!berhasilDisalin) {
          throw new Error("Browser tidak mengizinkan penyalinan nomor rekening.");
        }
      }

      statusSalinRekening.textContent = "Nomor rekening berhasil disalin.";
    } catch (error) {
      console.error("Gagal menyalin nomor rekening:", error);
      statusSalinRekening.textContent =
        "Nomor rekening gagal disalin. Silakan coba lagi.";
    }

    clearTimeout(statusSalinTimeout);
    statusSalinTimeout = setTimeout(function () {
      statusSalinRekening.textContent = "";
    }, 3500);
  });
}

// ===============================
// FORM HUBUNGI KAMI
// ===============================

const formHubungi = document.querySelector("#form-hubungi");
const formStatusEl = document.querySelector("#form-hubungi-status");

if (formHubungi && formStatusEl) {
  formHubungi.addEventListener("submit", function (e) {
    e.preventDefault();

    const nama = document.querySelector("#nama-pengirim").value.trim();
    const topik = document.querySelector("#topik-pesan").value;

    formStatusEl.textContent =
      "Terima kasih, " +
      nama +
      ". Pesan terkait \"" +
      topik +
      "\" telah tercatat dan siap diteruskan ke pengurus DKM Baitul Ilmi.";

    formHubungi.reset();
  });
}

// ===============================
// EMAIL ADAPTIF (DESKTOP WEB / MOBILE APP)
// ===============================

function apakahPerangkatMobile() {
  const ua = navigator.userAgent || "";
  const isTouchIpad =
    /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(
    ua,
  ) || isTouchIpad;
}

document.querySelectorAll('a[href^="mailto:"]').forEach(function (link) {
  link.addEventListener("click", function (e) {
    if (apakahPerangkatMobile()) return;

    const href = link.getAttribute("href") || "";
    const alamatEmail = href.replace(/^mailto:/i, "").split("?")[0].trim();
    if (!alamatEmail) return;

    e.preventDefault();
    const urlGmail =
      "https://mail.google.com/mail/?view=cm&fs=1&to=" +
      encodeURIComponent(alamatEmail);
    window.open(urlGmail, "_blank", "noopener,noreferrer");
  });
});
