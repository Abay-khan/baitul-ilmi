// ===============================
// KONFIGURASI UMUM
// ===============================

const WHATSAPP_DKM = "6282125652279";
const EMAIL_DKM = "dkmbaitulilmiselangcau@gmail.com";

// ===============================
// UTILITAS BERSAMA
// ===============================

function apakahPerangkatMobile() {
  const ua = navigator.userAgent || "";
  const isTouchIpad = /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
  return (
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(
      ua,
    ) || isTouchIpad
  );
}

async function salinTeksKeClipboard(teks) {
  if (!teks) {
    throw new Error("Teks untuk disalin tidak tersedia.");
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(teks);
    return;
  }

  const sementara = document.createElement("textarea");
  sementara.value = teks;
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
    throw new Error("Browser tidak mengizinkan penyalinan teks.");
  }
}

function escapeHtml(teks) {
  return String(teks)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function dapatkanElemenFokus(container) {
  if (!container) return [];
  return Array.from(
    container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter(function (el) {
    return el.offsetParent !== null && !el.closest("[hidden]");
  });
}

function trapTabFocus(e, container) {
  if (e.key !== "Tab") return;
  const focusables = dapatkanElemenFokus(container);
  if (!focusables.length) return;

  const first = focusables[0];
  const last = focusables[focusables.length - 1];

  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

// ===============================
// NAVBAR & MENU MOBILE
// ===============================

const navbarEl = document.querySelector(".navbar");
const navbarNav = document.querySelector(".navbar-nav");
const hamburgerMenu = document.querySelector("#hamburger-menu");
const menuOverlay = document.querySelector(".menu-overlay");

function setMenuTerbuka(terbuka) {
  if (!navbarNav || !menuOverlay) return;
  navbarNav.classList.toggle("active", terbuka);
  menuOverlay.classList.toggle("active", terbuka);
  if (hamburgerMenu) {
    hamburgerMenu.setAttribute("aria-expanded", terbuka ? "true" : "false");
    hamburgerMenu.setAttribute(
      "aria-label",
      terbuka ? "Tutup menu navigasi" : "Buka menu navigasi",
    );
    if (typeof feather !== "undefined" && feather.icons) {
      const icon = feather.icons[terbuka ? "x" : "menu"];
      if (icon) hamburgerMenu.innerHTML = icon.toSvg();
    }
  }
}

function tutupSemuaDropdown(kecualiDropdown) {
  document.querySelectorAll(".nav-dropdown.open").forEach(function (dropdown) {
    if (dropdown === kecualiDropdown) return;
    const menu = dropdown.querySelector(".nav-dropdown-menu");
    const toggle = dropdown.querySelector(".nav-dropdown-toggle");
    if (menu) menu.hidden = true;
    dropdown.classList.remove("open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  });
}

if (hamburgerMenu && navbarNav && menuOverlay) {
  hamburgerMenu.addEventListener("click", function (e) {
    e.preventDefault();
    const akanBuka = !navbarNav.classList.contains("active");
    setMenuTerbuka(akanBuka);
  });

  menuOverlay.addEventListener("click", function () {
    setMenuTerbuka(false);
    tutupSemuaDropdown(null);
  });

  navbarNav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      setMenuTerbuka(false);
      tutupSemuaDropdown(null);
    });
  });
}

if (navbarEl) {
  function perbaruiStatusScrollNavbar() {
    navbarEl.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  perbaruiStatusScrollNavbar();
  window.addEventListener("scroll", perbaruiStatusScrollNavbar, {
    passive: true,
  });
}

const navDropdownToggles = document.querySelectorAll(".nav-dropdown-toggle");

navDropdownToggles.forEach(function (toggle) {
  toggle.addEventListener("click", function (e) {
    e.stopPropagation();
    const parent = toggle.closest(".nav-dropdown");
    const menu = parent ? parent.querySelector(".nav-dropdown-menu") : null;
    if (!menu) return;

    const akanBuka = menu.hidden;
    tutupSemuaDropdown(akanBuka ? parent : null);
    menu.hidden = !akanBuka;
    parent.classList.toggle("open", akanBuka);
    toggle.setAttribute("aria-expanded", akanBuka ? "true" : "false");
  });
});

document.addEventListener("click", function (e) {
  if (e.target.closest(".nav-dropdown")) return;
  tutupSemuaDropdown(null);
});

document.addEventListener("keydown", function (e) {
  if (e.key !== "Escape") return;
  if (navbarNav && navbarNav.classList.contains("active")) {
    setMenuTerbuka(false);
    if (hamburgerMenu) hamburgerMenu.focus();
  }
  tutupSemuaDropdown(null);
});

document.querySelectorAll('a.back-to-top[href="#"]').forEach(function (btn) {
  btn.addEventListener("click", function (e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

// ===============================
// JADWAL SHOLAT
// ===============================

const daftarSholatEl = document.querySelector("#daftar-sholat");
const pilihKotaEl = document.querySelector("#pilih-kota");

const KOTA_SHOLAT = [
  "Bekasi",
  "Jakarta",
  "Bogor",
  "Depok",
  "Tangerang",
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

const BULAN_HIJRIYAH_ID = {
  1: "Muharram",
  2: "Safar",
  3: "Rabi’ul Awal",
  4: "Rabi’ul Akhir",
  5: "Jumadil Awal",
  6: "Jumadil Akhir",
  7: "Rajab",
  8: "Sya’ban",
  9: "Ramadhan",
  10: "Syawal",
  11: "Dzulqa’dah",
  12: "Dzulhijjah",
};

const CACHE_JADWAL_KEY = "baitul-ilmi-jadwal-sholat-v1";
const KOTA_DEFAULT = "Bekasi";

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

function formatTanggalMasehi(tanggal) {
  return tanggal.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTanggalHijri(hijri) {
  if (!hijri) return "";
  const bulanNum = Number(hijri.month && hijri.month.number);
  const namaBulan =
    BULAN_HIJRIYAH_ID[bulanNum] || (hijri.month && hijri.month.en) || "";
  return hijri.day + " " + namaBulan + " " + hijri.year + " H";
}

function isiPilihanKota() {
  const tersimpan = localStorage.getItem("kota-sholat");
  const aktif = KOTA_SHOLAT.includes(tersimpan) ? tersimpan : KOTA_DEFAULT;
  pilihKotaEl.innerHTML = KOTA_SHOLAT.map(function (kota) {
    const dipilih = kota === aktif ? " selected" : "";
    return (
      '<option value="' +
      escapeHtml(kota) +
      '"' +
      dipilih +
      ">" +
      escapeHtml(kota) +
      "</option>"
    );
  }).join("");
}

function tampilkanSkeletonJadwal() {
  if (!daftarSholatEl) return;
  indeksTergambar = -1;
  daftarSholatEl.innerHTML = WAKTU_SHOLAT.map(function () {
    return '<div class="kartu-sholat is-skeleton" aria-hidden="true"></div>';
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
        escapeHtml(item.nama) +
        '</span><span class="waktu-sholat">' +
        escapeHtml(item.jam) +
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

function terapkanDataJadwal(kota, data, sekarang, dariCache) {
  const waktu = data.timings;
  const hijri = data.date && data.date.hijri;
  const statusEl = document.querySelector("#jadwal-status");

  indeksTergambar = -1;
  jadwalHariIni = WAKTU_SHOLAT.map(function (item) {
    const jam = waktu[item.kunci].split(" ")[0];
    return { nama: item.nama, jam: jam, menit: jamKeMenit(jam) };
  });
  tanggalJadwal = tanggalLokal(sekarang);

  document.querySelector("#tanggal-masehi").textContent =
    formatTanggalMasehi(sekarang);
  document.querySelector("#tanggal-hijri").textContent =
    formatTanggalHijri(hijri);
  document.querySelector("#waktu-imsak").textContent =
    waktu.Imsak.split(" ")[0];
  document.querySelector("#waktu-terbit").textContent =
    waktu.Sunrise.split(" ")[0];

  statusEl.textContent =
    "Perhitungan metode Kementerian Agama RI untuk " +
    kota +
    ", Indonesia" +
    (dariCache ? " (tersimpan lokal)." : ".");
  perbaruiHitungMundur();
}

function bacaCacheJadwal(kota, kunciTanggal) {
  try {
    const raw = localStorage.getItem(CACHE_JADWAL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.kota === kota && parsed.tanggal === kunciTanggal) {
      return parsed.data;
    }
  } catch (err) {
    return null;
  }
  return null;
}

function simpanCacheJadwal(kota, kunciTanggal, data) {
  try {
    localStorage.setItem(
      CACHE_JADWAL_KEY,
      JSON.stringify({ kota: kota, tanggal: kunciTanggal, data: data }),
    );
  } catch (err) {
    // Abaikan jika storage penuh/diblokir
  }
}

async function muatJadwalSholat(kota) {
  const statusEl = document.querySelector("#jadwal-status");
  const sekarang = new Date();
  const kunciTanggal = tanggalLokal(sekarang);

  document.querySelector("#tanggal-masehi").textContent =
    formatTanggalMasehi(sekarang);

  const cache = bacaCacheJadwal(kota, kunciTanggal);
  if (cache) {
    terapkanDataJadwal(kota, cache, sekarang, true);
    return;
  }

  jadwalHariIni = [];
  tampilkanSkeletonJadwal();
  statusEl.textContent = "Memuat jadwal sholat untuk " + kota + "...";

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
    if (!hasil || !hasil.data || !hasil.data.timings) {
      throw new Error("Format jadwal tidak valid");
    }

    simpanCacheJadwal(kota, kunciTanggal, hasil.data);
    terapkanDataJadwal(kota, hasil.data, sekarang, false);
  } catch (error) {
    jadwalHariIni = [];
    indeksTergambar = -1;
    document.querySelector("#sholat-berikutnya").textContent = "—";
    document.querySelector("#hitung-mundur").textContent = "--:--:--";
    daftarSholatEl.innerHTML =
      '<div class="jadwal-error-box">' +
      "<p>Jadwal sholat belum dapat dimuat saat ini. Periksa koneksi internet Anda.</p>" +
      '<button type="button" class="btn-retry-jadwal" id="btn-retry-jadwal">Muat Ulang Jadwal</button>' +
      "</div>";
    statusEl.textContent =
      "Gagal terhubung ke layanan jadwal sholat untuk " + kota + ".";

    const retryBtn = document.querySelector("#btn-retry-jadwal");
    if (retryBtn) {
      retryBtn.addEventListener("click", function () {
        muatJadwalSholat(pilihKotaEl.value);
      });
    }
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

const topikPesanSelect = document.querySelector("#topik-pesan");

document.querySelectorAll("[data-pilih-topik]").forEach(function (link) {
  link.addEventListener("click", function () {
    const topik = link.getAttribute("data-pilih-topik");
    if (topikPesanSelect && topik) {
      topikPesanSelect.value = topik;
    }
    const namaInput = document.querySelector("#nama-pengirim");
    if (namaInput) {
      setTimeout(function () {
        namaInput.focus({ preventScroll: true });
      }, 450);
    }
  });
});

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

let elemenFokusSebelumModal = null;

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

  layananModal.setAttribute(
    "aria-labelledby",
    isZiswaf ? "ziswaf-modal-judul" : "modal-judul",
  );

  if (!isZiswaf) {
    const data = DATA_LAYANAN[kode];
    if (!data) return;

    document.querySelector("#modal-kategori").textContent = data.kategori;
    document.querySelector("#modal-judul").textContent = data.judul;
    document.querySelector("#modal-deskripsi").textContent = data.deskripsi;

    const daftarEl = document.querySelector("#modal-daftar-info");
    daftarEl.innerHTML = data.info
      .map(function (item) {
        return "<li>" + escapeHtml(item) + "</li>";
      })
      .join("");

    modalHubungiBtn.setAttribute("data-topik", data.topik);
  }

  elemenFokusSebelumModal = document.activeElement;
  layananModal.hidden = false;
  document.body.style.overflow = "hidden";

  if (modalCloseBtn) {
    modalCloseBtn.focus();
  }
}

function tutupModalLayanan() {
  if (!layananModal || layananModal.hidden) return;
  layananModal.hidden = true;
  document.body.style.overflow = "";
  if (
    elemenFokusSebelumModal &&
    typeof elemenFokusSebelumModal.focus === "function"
  ) {
    elemenFokusSebelumModal.focus();
  }
  elemenFokusSebelumModal = null;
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
  if (!layananModal || layananModal.hidden) return;
  if (e.key === "Escape") {
    tutupModalLayanan();
    return;
  }
  trapTabFocus(e, layananModalBox);
});

// ===============================
// SALIN REKENING INFAQ (HALAMAN & MODAL)
// ===============================

function pasangTombolSalinRekening(tombolEl, statusEl) {
  if (!tombolEl || !statusEl) return;
  let statusTimeout;

  tombolEl.addEventListener("click", async function () {
    try {
      const teksRekening = tombolEl.dataset.nomorRekening;
      await salinTeksKeClipboard(teksRekening);
      statusEl.textContent = "Nomor rekening 0040 8508 8168 berhasil disalin.";
    } catch (error) {
      console.error("Gagal menyalin nomor rekening:", error);
      statusEl.textContent =
        "Nomor rekening gagal disalin. Silakan salin manual: 0040 8508 8168.";
    }

    clearTimeout(statusTimeout);
    statusTimeout = setTimeout(function () {
      statusEl.textContent = "";
    }, 3500);
  });
}

pasangTombolSalinRekening(
  document.querySelector("#btn-salin-rekening"),
  document.querySelector("#status-salin-rekening"),
);
pasangTombolSalinRekening(
  document.querySelector("#btn-salin-rekening-modal"),
  document.querySelector("#status-salin-modal"),
);

// ===============================
// FORM HUBUNGI KAMI (WHATSAPP & EMAIL)
// ===============================

const formHubungi = document.querySelector("#form-hubungi");
const formStatusEl = document.querySelector("#form-hubungi-status");

function buatUrlEmail(subjek, isi) {
  if (apakahPerangkatMobile()) {
    return (
      "mailto:" +
      EMAIL_DKM +
      "?subject=" +
      encodeURIComponent(subjek) +
      "&body=" +
      encodeURIComponent(isi)
    );
  }
  return (
    "https://mail.google.com/mail/?view=cm&fs=1&to=" +
    encodeURIComponent(EMAIL_DKM) +
    "&su=" +
    encodeURIComponent(subjek) +
    "&body=" +
    encodeURIComponent(isi)
  );
}

if (formHubungi && formStatusEl) {
  formHubungi.addEventListener("submit", function (e) {
    e.preventDefault();

    const nama = document.querySelector("#nama-pengirim").value.trim();
    const telepon = document.querySelector("#kontak-pengirim").value.trim();
    const email = document.querySelector("#email-pengirim").value.trim();
    const topik = document.querySelector("#topik-pesan").value;
    const pesan = document.querySelector("#isi-pesan").value.trim();

    const digitTelepon = telepon.replace(/\D/g, "");
    if (nama.length < 2) {
      formStatusEl.innerHTML =
        '<div class="form-status-card is-error">Mohon masukkan nama lengkap Anda (minimal 2 karakter).</div>';
      document.querySelector("#nama-pengirim").focus();
      return;
    }

    if (digitTelepon.length < 8) {
      formStatusEl.innerHTML =
        '<div class="form-status-card is-error">Mohon masukkan nomor WhatsApp / telepon yang valid (minimal 8 digit).</div>';
      document.querySelector("#kontak-pengirim").focus();
      return;
    }

    if (pesan.length < 5) {
      formStatusEl.innerHTML =
        '<div class="form-status-card is-error">Mohon tuliskan pesan atau keperluan Anda dengan lebih jelas.</div>';
      document.querySelector("#isi-pesan").focus();
      return;
    }

    const barisPesan = [
      "Assalamu'alaikum Pengurus DKM Baitul Ilmi,",
      "",
      "Nama: " + nama,
      "No. HP/WA: " + telepon,
      email ? "Email: " + email : null,
      "Keperluan: " + topik,
      "",
      "Pesan:",
      pesan,
    ]
      .filter(function (baris) {
        return baris !== null;
      })
      .join("\n");

    const urlWa =
      "https://wa.me/" +
      WHATSAPP_DKM +
      "?text=" +
      encodeURIComponent(barisPesan);
    const urlEmail = buatUrlEmail("[Website Baitul Ilmi] " + topik, barisPesan);

    const jendelaWa = window.open(urlWa, "_blank", "noopener,noreferrer");

    formStatusEl.innerHTML =
      '<div class="form-status-card">' +
      "<strong>Terima kasih, " +
      escapeHtml(nama) +
      ".</strong> Pesan terkait <strong>" +
      escapeHtml(topik) +
      "</strong> telah disiapkan." +
      (jendelaWa
        ? " Jika tab WhatsApp belum terbuka, gunakan tombol di bawah ini:"
        : " Silakan lanjutkan pengiriman melalui salah satu jalur di bawah ini:") +
      '<div class="form-status-actions">' +
      '<a class="btn-form-fallback" href="' +
      escapeHtml(urlWa) +
      '" target="_blank" rel="noopener noreferrer">Kirim via WhatsApp</a>' +
      '<a class="btn-form-fallback is-email" href="' +
      escapeHtml(urlEmail) +
      '" target="_blank" rel="noopener noreferrer">Kirim via Email</a>' +
      "</div>" +
      "</div>";

    formHubungi.reset();
  });
}

// ===============================
// EMAIL ADAPTIF (DESKTOP WEB / MOBILE APP)
// ===============================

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

// ===============================
// LIGHTBOX GALERI & LAPORAN
// ===============================

const lightboxTriggers = document.querySelectorAll('[data-lightbox="true"]');

if (lightboxTriggers.length) {
  const lightboxEl = document.createElement("div");
  lightboxEl.className = "lightbox-modal";
  lightboxEl.setAttribute("role", "dialog");
  lightboxEl.setAttribute("aria-modal", "true");
  lightboxEl.setAttribute("aria-labelledby", "lightbox-title");
  lightboxEl.hidden = true;
  lightboxEl.innerHTML =
    '<div class="lightbox-backdrop"></div>' +
    '<div class="lightbox-box">' +
    '<div class="lightbox-head">' +
    '<span class="lightbox-title" id="lightbox-title"></span>' +
    '<div class="lightbox-actions">' +
    '<a class="lightbox-open-original" target="_blank" rel="noopener noreferrer">Buka Ukuran Asli</a>' +
    '<button type="button" class="lightbox-close" aria-label="Tutup pratinjau">&times;</button>' +
    "</div>" +
    "</div>" +
    '<div class="lightbox-img-wrap">' +
    '<img class="lightbox-img" alt="" />' +
    "</div>" +
    "</div>";

  document.body.appendChild(lightboxEl);

  const lightboxBox = lightboxEl.querySelector(".lightbox-box");
  const lightboxBackdrop = lightboxEl.querySelector(".lightbox-backdrop");
  const lightboxCloseBtn = lightboxEl.querySelector(".lightbox-close");
  const lightboxTitle = lightboxEl.querySelector(".lightbox-title");
  const lightboxOriginal = lightboxEl.querySelector(".lightbox-open-original");
  const lightboxImg = lightboxEl.querySelector(".lightbox-img");
  let fokusSebelumLightbox = null;

  function bukaLightbox(trigger) {
    const imgEl = trigger.querySelector("img");
    const src = trigger.getAttribute("href") || (imgEl && imgEl.src) || "";
    const judul =
      trigger.getAttribute("data-lightbox-title") ||
      (imgEl && imgEl.alt) ||
      "Pratinjau Gambar";

    if (!src) return;

    lightboxImg.src = src;
    lightboxImg.alt = (imgEl && imgEl.alt) || judul;
    lightboxTitle.textContent = judul;
    lightboxOriginal.href = src;

    fokusSebelumLightbox = document.activeElement;
    lightboxEl.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxCloseBtn.focus();
  }

  function tutupLightbox() {
    if (lightboxEl.hidden) return;
    lightboxEl.hidden = true;
    lightboxImg.src = "";
    document.body.style.overflow = "";
    if (
      fokusSebelumLightbox &&
      typeof fokusSebelumLightbox.focus === "function"
    ) {
      fokusSebelumLightbox.focus();
    }
    fokusSebelumLightbox = null;
  }

  lightboxTriggers.forEach(function (trigger) {
    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      bukaLightbox(trigger);
    });
  });

  lightboxBackdrop.addEventListener("click", tutupLightbox);
  lightboxCloseBtn.addEventListener("click", tutupLightbox);

  document.addEventListener("keydown", function (e) {
    if (lightboxEl.hidden) return;
    if (e.key === "Escape") {
      tutupLightbox();
      return;
    }
    trapTabFocus(e, lightboxBox);
  });
}
