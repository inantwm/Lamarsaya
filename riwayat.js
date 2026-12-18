/* ============================================================================
   LAMARSAYA — Modul Riwayat Pengiriman (versi ringan)
   ----------------------------------------------------------------------------
   Fitur:
   1. Login "Masuk dengan Google" (Firebase Authentication)
   2. Mencatat perusahaan yang sudah dikirimi lamaran (Cloud Firestore):
      otomatis saat tombol "Kirim Email" diklik, atau manual lewat tombol
      "Tandai Sudah Terkirim" di tab Isi Email.
   3. Tab "Riwayat" — daftar semua pengiriman per akun (perusahaan, posisi,
      tanggal + jam, subjek, email tujuan bila diisi).
   4. Peringatan dobel — nama perusahaan yang sudah pernah tercatat akan
      memunculkan peringatan di kolom Nama Perusahaan.

   CARA PASANG:
   1. Isi firebaseConfig di bawah dengan config dari Firebase Console
      (lihat PANDUAN-SETUP.md).
   2. Tambahkan baris ini di index.html sebelum </body>:
        <script type="module" src="riwayat.js"></script>
   3. Upload riwayat.js sejajar dengan index.html.

   Modul ini SENGaja dibuat mandiri: semua elemen UI disuntikkan lewat JS,
   jadi file lama (script.js / style.css) tidak perlu diubah sama sekali.
   Kalau config belum diisi atau Firebase gagal dimuat, situs tetap berjalan
   normal — fitur riwayatnya saja yang tidak aktif.
   ============================================================================ */

// ▼▼▼ GANTI DENGAN CONFIG DARI FIREBASE CONSOLE (Project settings → Your apps) ▼▼▼
const firebaseConfig = {
  apiKey: "AIzaSyBmZ58cGgxT3_zQCfEBdRb1b5elI7arZpY",
  authDomain: "lamarsaya-b39b6.firebaseapp.com",
  projectId: "lamarsaya-b39b6",
  storageBucket: "lamarsaya-b39b6.firebasestorage.app",
  messagingSenderId: "261616812258",
  appId: "1:261616812258:web:c6fb9add1f8a24e3c41ebb",
  measurementId: "G-85ES89QLZR",
};
// ▲▲▲ SAMPAI SINI ▲▲▲

// ▼▼▼ CLIENT ID UNTUK KIRIM VIA GMAIL — dari Google Cloud Console project yang
// sama (APIs & Services → Credentials → "Web client (auto created by Google
// Service)"). Client ID BUKAN rahasia (aman tampil di kode web). Selama masih
// "ISI_...", fitur kirim via Gmail nonaktif dan tombol Kirim Email berperilaku
// seperti biasa (membuka aplikasi email). ▼▼▼
const GMAIL_CLIENT_ID = "261616812258-k0idg6qlu1jnsc20nrbvljct8lf4hnbj.apps.googleusercontent.com";
// ▲▲▲ SAMPAI SINI ▲▲▲
const GMAIL_SCOPE = "https://www.googleapis.com/auth/gmail.send";

// Ikon "history" (jam + panah putar balik, gaya Lucide) untuk tautan Riwayat
const IKON_RIWAYAT = `<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>`;

// Logo "G" Google multicolor untuk tombol masuk
const GOOGLE_G = `<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.5 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.2-.1-2.3-.3-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.5 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>`;

const FB_VER = "10.12.2";
const FB_BASE = `https://www.gstatic.com/firebasejs/${FB_VER}`;

// ---------------------------------------------------------------------------
// Util kecil
// ---------------------------------------------------------------------------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const norm = (s) => (s || "").toLowerCase().trim().replace(/\s+/g, " ");

function fmtWaktu(date) {
  if (!date) return "-";
  try {
    return (
      new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Jakarta",
      }).format(date) + " WIB"
    );
  } catch {
    return date.toLocaleString("id-ID");
  }
}

// ---------------------------------------------------------------------------
// Helper kirim via Gmail API (fungsi murni — pembentukan pesan MIME)
// ---------------------------------------------------------------------------
function bungkusB64(s) {
  return (s || "").replace(/.{1,76}/g, "$&\r\n").trim();
}

function byteKeBase64(bytes) {
  let bin = "";
  const per = 0x8000;
  for (let i = 0; i < bytes.length; i += per) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + per));
  }
  return btoa(bin);
}

function teksKeBase64Url(str) {
  let b64;
  if (typeof TextEncoder !== "undefined") {
    b64 = byteKeBase64(new TextEncoder().encode(str));
  } else {
    b64 = btoa(unescape(encodeURIComponent(str)));
  }
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function enkodeSubjek(s) {
  // Header Subject: ASCII polos bila bisa; selain itu RFC 2047 (UTF-8 base64)
  if (/^[\x20-\x7E]*$/.test(s)) return s;
  const b64 =
    typeof TextEncoder !== "undefined"
      ? byteKeBase64(new TextEncoder().encode(s))
      : btoa(unescape(encodeURIComponent(s)));
  return `=?UTF-8?B?${b64}?=`;
}

function bangunMime({ tujuan, subjek, teks, html, namaFile, pdfB64 }) {
  const bUtama = "lsr_batas_utama";
  const bAlt = "lsr_batas_alt";
  const baris = [];
  baris.push(`To: ${tujuan}`);
  baris.push(`Subject: ${enkodeSubjek(subjek)}`);
  baris.push("MIME-Version: 1.0");
  baris.push(`Content-Type: multipart/mixed; boundary="${bUtama}"`);
  baris.push("");
  baris.push(`--${bUtama}`);
  baris.push(`Content-Type: multipart/alternative; boundary="${bAlt}"`);
  baris.push("");
  baris.push(`--${bAlt}`);
  baris.push('Content-Type: text/plain; charset="UTF-8"');
  baris.push("Content-Transfer-Encoding: base64");
  baris.push("");
  baris.push(bungkusB64(teksKeBase64(teks || "")));
  baris.push(`--${bAlt}`);
  baris.push('Content-Type: text/html; charset="UTF-8"');
  baris.push("Content-Transfer-Encoding: base64");
  baris.push("");
  baris.push(bungkusB64(teksKeBase64(html || "")));
  baris.push(`--${bAlt}--`);
  if (pdfB64) {
    baris.push(`--${bUtama}`);
    baris.push(`Content-Type: application/pdf; name="${namaFile}"`);
    baris.push(`Content-Disposition: attachment; filename="${namaFile}"`);
    baris.push("Content-Transfer-Encoding: base64");
    baris.push("");
    baris.push(bungkusB64(pdfB64));
  }
  baris.push(`--${bUtama}--`);
  baris.push("");
  return baris.join("\r\n");
}

function teksKeBase64(str) {
  if (typeof TextEncoder !== "undefined") {
    return byteKeBase64(new TextEncoder().encode(str));
  }
  return btoa(unescape(encodeURIComponent(str)));
}

// Sisa waktu token → teks ramah: "59 mnt" / "1 jam 05 mnt" / "40 dtk"
function fmtSisa(ms) {
  if (ms <= 0) return "0 dtk";
  const dtk = Math.round(ms / 1000);
  if (dtk < 60) return `${dtk} dtk`;
  const mnt = Math.floor(dtk / 60);
  if (mnt < 60) return `${mnt} mnt`;
  const jam = Math.floor(mnt / 60);
  const sisaMnt = String(mnt % 60).padStart(2, "0");
  return `${jam} jam ${sisaMnt} mnt`;
}

function fmtJamWib(ts) {
  try {
    return (
      new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Jakarta",
      }).format(new Date(ts)) + " WIB"
    );
  } catch {
    return new Date(ts).toLocaleTimeString("id-ID");
  }
}

// Toast mini (mandiri, tidak bergantung ke toast situs)
function lsrToast(pesan, lama = 3200) {
  let el = $("#lsrToast");
  if (!el) {
    el = document.createElement("div");
    el.id = "lsrToast";
    document.body.appendChild(el);
  }
  el.textContent = pesan;
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), lama);
}

// ---------------------------------------------------------------------------
// Style mandiri (awalan .lsr- supaya tidak bentrok dengan style.css situs)
// ---------------------------------------------------------------------------
function suntikStyle() {
  if ($("#lsrStyle")) return;
  const st = document.createElement("style");
  st.id = "lsrStyle";
  st.textContent = `
    .lsr-glass-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;
      width:100%;padding:12px 24px;cursor:pointer;
      backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);
      background:rgba(17,24,39,.10);border:1px solid rgba(17,24,39,.20);
      color:#1f2937;font-weight:600;font-size:.9rem;font-family:inherit;border-radius:8px;
      box-shadow:0 10px 15px -3px rgba(0,0,0,.1),0 4px 6px -4px rgba(0,0,0,.1);
      transition:all .2s}
    .lsr-glass-btn:hover{background:rgba(17,24,39,.20)}
    .lsr-glass-btn:focus{outline:none;box-shadow:0 0 0 2px rgba(107,114,128,.5),
      0 10px 15px -3px rgba(0,0,0,.1)}
    html.dark .lsr-glass-btn{background:rgba(255,255,255,.10);
      border-color:rgba(255,255,255,.20);color:#fff}
    html.dark .lsr-glass-btn:hover{background:rgba(255,255,255,.20)}
    .lsr-glass-auto{width:auto}
    .lsr-user-row{display:flex;align-items:center;gap:10px;margin-bottom:12px}
    .lsr-avatar{width:38px;height:38px;border-radius:50%;flex:none}
    .lsr-user-info{min-width:0}
    .lsr-user-name{font-weight:700;font-size:.9rem;color:var(--text-main,#111827);
      white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .lsr-user-email{font-size:.78rem;color:var(--text-light,#6b7280);
      white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .lsr-muted{color:var(--text-light,#6b7280);font-size:.78rem}
    .lsr-dupwarn{display:none;margin-top:8px;padding:8px 12px;border-radius:10px;
      background:#fef3c7;border:1px solid #f59e0b;color:#92400e;font-size:.8rem;font-weight:500}
    .lsr-dupwarn.show{display:block}
    .lsr-list{display:flex;flex-direction:column;gap:10px;margin-top:14px}
    .lsr-item{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;
      border:1px solid var(--border-light,#e5e7eb);border-radius:12px;background:var(--bg-card,#fff)}
    .lsr-item .lsr-main{flex:1;min-width:0}
    .lsr-item .lsr-pt{font-weight:700;color:var(--text-main,#111827)}
    .lsr-item .lsr-meta{font-size:.78rem;color:var(--text-light,#6b7280);margin-top:2px;
      white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .lsr-del{border:none;background:transparent;color:#dc2626;cursor:pointer;
      font-size:.78rem;font-weight:600;padding:4px 6px}
    .lsr-empty{padding:22px;text-align:center;color:var(--text-light,#6b7280);
      border:1px dashed var(--border-light,#d1d5db);border-radius:12px;margin-top:14px;font-size:.88rem}
    .lsr-actions button{padding:14px 18px;font-size:.95rem}
    .lsr-actions button svg{width:18px;height:18px}
    .lsr-actions #btnSendEmail{grid-column:1/-1;padding:16px 18px;font-size:1.02rem}
    #lsrToast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%) translateY(20px);
      background:#111827;color:#fff;padding:10px 18px;border-radius:999px;font-size:.85rem;
      font-weight:500;opacity:0;pointer-events:none;transition:.25s;z-index:9999;
      box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:92vw;text-align:center}
    #lsrToast.show{opacity:1;transform:translateX(-50%) translateY(0)}
  `;
  document.head.appendChild(st);
}

// ---------------------------------------------------------------------------
// Suntik elemen UI: kartu akun di panel Pengaturan, tautan nav "Riwayat", view Riwayat,
// tombol "Tandai Sudah Terkirim" + susunan tombol aksi, peringatan dobel.
// ---------------------------------------------------------------------------
function suntikUI() {
  // 1) Kartu "Akun & Riwayat" di panel Pengaturan (paling atas, meniru kartu bawaan)
  const panelBody = $(".settings-panel-body");
  if (panelBody && !$("#lsrAccountCard")) {
    const card = document.createElement("div");
    card.className = "sp-card";
    card.id = "lsrAccountCard";
    card.innerHTML = `
      <p class="sp-item-label">Akun &amp; Riwayat</p>
      <p class="sp-item-desc" id="lsrAccountDesc" style="margin-bottom:12px;">Masuk dengan Google untuk menyimpan riwayat pengiriman lamaran per akun.</p>
      <div id="lsrAccountArea"><span class="lsr-muted">Memuat status akun…</span></div>`;
    panelBody.insertBefore(card, panelBody.firstElementChild);
  }

  // 2) Tautan "Riwayat" meniru tautan "Isi Email" (desktop + menu mobile).
  //    Kloning penuh supaya struktur & gaya ikut persis; ikon SVG (khusus menu
  //    mobile) diganti ikon riwayat, teksnya diganti "Riwayat".
  $$('.nav-view-link[data-view="email"]').forEach((link) => {
    if (link.parentElement?.querySelector('[data-view="riwayat"]')) return;
    const a = link.cloneNode(true);
    a.setAttribute("data-view", "riwayat");
    a.removeAttribute("id");
    a.classList.remove("active");
    const svg = a.querySelector("svg");
    if (svg) svg.innerHTML = IKON_RIWAYAT;
    const walker = document.createTreeWalker(a, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.textContent.includes("Isi Email")) {
        node.textContent = node.textContent.replace("Isi Email", "Riwayat");
        break;
      }
    }
    link.after(a);
  });

  // 3) View Riwayat (disisipkan sejajar view lain)
  if (!$("#view-riwayat")) {
    const view = document.createElement("div");
    view.id = "view-riwayat";
    view.className = "view-wrapper";
    view.innerHTML = `
      <div class="email-view-container">
        <div class="email-section">
          <div class="section-header">
            <div>
              <h2>Riwayat Pengiriman</h2>
              <p style="font-size:.85rem;color:var(--text-light);font-weight:400;">
                Perusahaan yang sudah pernah Anda kirimi lamaran lewat LamarSaya.
              </p>
            </div>
          </div>
          <div class="card-inner" style="max-width:800px;margin:0 auto;">
            <div id="lsrRiwayatBody">
              <div class="lsr-empty">Memuat…</div>
            </div>
          </div>
        </div>
      </div>`;
    const emailView = $("#view-email");
    if (emailView) emailView.after(view);
    else document.body.appendChild(view);
  }

  // 4) Di tab Isi Email: tombol tandai manual + susun ulang tombol aksi.
  //    Urutan akhir: Salin Teks | Tandai Sudah Terkirim, lalu Kirim Email
  //    besar selebar baris. Catatan riwayat mengambil data dari form Surat
  //    (nama PT & posisi) — tanpa kolom tambahan apa pun.
  const actions = $(".email-actions");
  if (actions && !$("#lsrBtnMark")) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-ghost";
    btn.id = "lsrBtnMark";
    btn.textContent = "✓ Tandai Sudah Terkirim";
    const btnCopy = $("#btnCopyEmail", actions);
    const btnSend = $("#btnSendEmail", actions);
    if (btnCopy) actions.appendChild(btnCopy);
    actions.appendChild(btn);
    if (btnSend) actions.appendChild(btnSend);
    actions.classList.add("lsr-actions");
  }

  // 4b) Kolom Email Perusahaan (tujuan kirim langsung via Gmail) tepat di
  //     atas blok "Aktifkan Kustomisasi Subjek Email" — urutan tab Isi Email
  //     jadi: email penerima -> subjek -> isi -> tombol kirim (permintaan
  //     user 31 Okt 2026). Nilai tersimpan lokal supaya tidak perlu diketik
  //     ulang; catatan riwayat tetap membaca PT & posisi dari form Surat.
  const cbSubjek = $("#useCustomEmailSubject");
  const blokSubjek = cbSubjek ? cbSubjek.closest(".card-inner") : null;
  const actions2 = $(".email-actions");
  if ((blokSubjek || actions2) && !$("#lsrEmailTujuan")) {
    const row = document.createElement("div");
    row.className = "input-row";
    row.id = "lsrTujuanRow";
    row.style.marginBottom = "1.5rem";
    row.innerHTML = `
      <label for="lsrEmailTujuan">Email Perusahaan — Tujuan Kirim Langsung (Gmail)</label>
      <input id="lsrEmailTujuan" type="email" placeholder="contoh: hrd@perusahaan.co.id" autocomplete="off">
      <p style="font-size:0.75rem;color:var(--text-light);margin-top:6px;">
        Kalau kolom ini diisi dan kamu sudah login + token Gmail aktif, tombol
        <b>Kirim Email</b> mengirim langsung dari Gmail kamu — PDF terakhir yang
        kamu buat ikut terlampir. Kalau kosong, tombolnya berperilaku seperti
        biasa (membuka aplikasi email).
      </p>`;
    if (blokSubjek) {
      blokSubjek.parentElement.insertBefore(row, blokSubjek);
    } else {
      // Cadangan bila blok subjek tidak ditemukan: posisi lama di atas
      // tombol-tombol aksi.
      actions2.parentElement.insertBefore(row, actions2);
    }
    const inp = $("#lsrEmailTujuan", row);
    try {
      inp.value = localStorage.getItem("lsr_email_tujuan") || "";
    } catch {}
    inp.addEventListener("input", () => {
      try {
        localStorage.setItem("lsr_email_tujuan", inp.value.trim());
      } catch {}
    });
  }

  // 5) Kotak peringatan dobel di bawah kolom Nama Perusahaan
  const namaPT = $("#namaPT");
  if (namaPT && !$("#lsrDupWarn")) {
    const warn = document.createElement("div");
    warn.id = "lsrDupWarn";
    warn.className = "lsr-dupwarn";
    (namaPT.closest(".input-row") || namaPT.parentElement).appendChild(warn);
  }
}

// ---------------------------------------------------------------------------
// Perpindahan view — meniru logika script.js, khusus untuk view Riwayat.
// Tautan bawaan situs tetap memakai penangan mereka sendiri; klik pada
// tautan selain Riwayat cukup menutup view Riwayat.
// ---------------------------------------------------------------------------
function pasangNavigasi() {
  document.addEventListener("click", (e) => {
    const link = e.target.closest(".nav-view-link");
    if (!link) return;
    const view = link.getAttribute("data-view");
    const riwayatView = $("#view-riwayat");
    if (view === "riwayat") {
      e.preventDefault();
      // Ingat view terakhir agar refresh tetap di Riwayat (kunci yang sama
      // dengan ACTIVE_VIEW_KEY di script.js)
      try { localStorage.setItem("lamarsaya_active_view", "riwayat"); } catch (err) {}
      $$(".view-wrapper").forEach((v) => v.classList.toggle("active", v.id === "view-riwayat"));
      $$(".nav-view-link").forEach((b) =>
        b.classList.toggle("active", b.getAttribute("data-view") === "riwayat")
      );
      const drawer = $("#navDrawer");
      const burger = $("#navHamburger");
      if (drawer) drawer.classList.remove("open");
      if (burger) burger.classList.remove("is-open");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (riwayatView) {
      try { localStorage.setItem("lamarsaya_active_view", view); } catch (err) {}
      riwayatView.classList.remove("active");
      $$('.nav-view-link[data-view="riwayat"]').forEach((b) => b.classList.remove("active"));
    }
  });
}

// ---------------------------------------------------------------------------
// Logika utama (Firebase dimuat dinamis; kegagalan muat tidak memengaruhi
// fungsi utama situs)
// ---------------------------------------------------------------------------
async function mulai() {
  suntikStyle();
  suntikUI();
  pasangNavigasi();

  // Pulihkan view Riwayat bila itu view terakhir sebelum refresh
  try {
    if (localStorage.getItem("lamarsaya_active_view") === "riwayat") {
      $$(".view-wrapper").forEach((v) => v.classList.toggle("active", v.id === "view-riwayat"));
      $$(".nav-view-link").forEach((b) =>
        b.classList.toggle("active", b.getAttribute("data-view") === "riwayat")
      );
    }
  } catch (err) {}

  const statusEl = $("#lsrAccountDesc");
  const areaEl = $("#lsrAccountArea");
  const bodyEl = $("#lsrRiwayatBody");

  const configSiap =
    firebaseConfig.apiKey && !String(firebaseConfig.apiKey).startsWith("ISI_") &&
    firebaseConfig.projectId && !String(firebaseConfig.projectId).startsWith("ISI_");

  if (!configSiap) {
    if (statusEl) statusEl.textContent = "Login belum dikonfigurasi (isi firebaseConfig di riwayat.js).";
    if (bodyEl)
      bodyEl.innerHTML = `<div class="lsr-empty">Fitur riwayat belum aktif.<br>
        Isi <b>firebaseConfig</b> di file <b>riwayat.js</b> mengikuti PANDUAN-SETUP.md.</div>`;
    return;
  }

  let fb;
  try {
    const [appMod, authMod, fsMod] = await Promise.all([
      import(`${FB_BASE}/firebase-app.js`),
      import(`${FB_BASE}/firebase-auth.js`),
      import(`${FB_BASE}/firebase-firestore.js`),
    ]);
    const app = appMod.initializeApp(firebaseConfig);
    fb = {
      auth: authMod.getAuth(app),
      db: fsMod.getFirestore(app),
      ...authMod,
      ...fsMod,
    };
  } catch (err) {
    console.warn("[riwayat] Firebase gagal dimuat:", err);
    if (statusEl) statusEl.textContent = "Fitur riwayat tidak dapat dimuat (periksa koneksi).";
    return;
  }

  const { auth, db } = fb;
  let user = null;
  let catatan = []; // cache catatan untuk peringatan dobel
  let unsubscribe = null;

  // --- State kirim via Gmail API ---
  let gmailToken = null; // { akses, kedaluwarsa } — kedaluwarsa = timestamp ms
  let gmailClient = null; // klien token GIS (dimuat malas)
  let gmailPending = null; // resolver permintaan token yang sedang berjalan
  try {
    const mentah = sessionStorage.getItem("lsr_gmail_token");
    if (mentah) {
      const t = JSON.parse(mentah);
      if (t && t.akses && t.kedaluwarsa > Date.now()) gmailToken = t;
    }
  } catch {}

  const kolRef = () => fb.collection(db, "users", user.uid, "pengiriman");

  // --- Catat satu pengiriman ---
  async function catat(via, emailTujuan) {
    const perusahaan = ($("#namaPT")?.value || "").trim();
    const posisi = ($("#posisi")?.value || "").trim();
    if (!perusahaan) {
      lsrToast("Isi dulu Nama Perusahaan di tab Surat Lamaran.");
      return;
    }
    if (!user) {
      lsrToast("Masuk dulu dengan Google (lewat panel Pengaturan) supaya pengiriman tercatat di riwayat.");
      return;
    }
    const data = {
      perusahaan,
      posisi,
      subjek: ($("#emailSubjectPreview")?.textContent || "").trim(),
      via,
      ...(emailTujuan ? { emailTujuan } : {}),
      waktu: fb.serverTimestamp(),
    };
    try {
      await fb.addDoc(kolRef(), data);
      lsrToast(`Tercatat di riwayat: ${perusahaan} ✓`);
    } catch (err) {
      console.warn("[riwayat] gagal mencatat:", err);
      lsrToast("Gagal mencatat ke riwayat. Coba lagi sebentar.");
    }
  }

  // --- Peringatan dobel ---
  function cekDobel() {
    const warn = $("#lsrDupWarn");
    if (!warn) return;
    const pt = norm($("#namaPT")?.value);
    if (!pt || !catatan.length) {
      warn.classList.remove("show");
      return;
    }
    const sama = catatan.filter((c) => norm(c.perusahaan) === pt);
    if (!sama.length) {
      warn.classList.remove("show");
      return;
    }
    const terakhir = sama[0];
    warn.textContent =
      `⚠️ Perusahaan ini sudah pernah tercatat dikirim` +
      (sama.length > 1 ? ` ${sama.length}x` : ``) +
      ` — terakhir ${fmtWaktu(terakhir._date)} untuk posisi ${terakhir.posisi || "-"}.` +
      ` Cek tab Riwayat sebelum mengirim lagi.`;
    warn.classList.add("show");
  }
  $("#namaPT")?.addEventListener("input", cekDobel);

  // --- Render daftar riwayat ---
  function renderRiwayat() {
    if (!bodyEl) return;
    if (!user) {
      bodyEl.innerHTML = `<div class="lsr-empty">Masuk dengan Google untuk melihat
        dan menyimpan riwayat pengiriman Anda.<br><br>
        <button type="button" class="lsr-glass-btn lsr-glass-auto" id="lsrBtnInView">${GOOGLE_G}<span>Masuk dengan Google</span></button></div>`;
      $("#lsrBtnInView")?.addEventListener("click", masukGoogle);
      return;
    }
    if (!catatan.length) {
      bodyEl.innerHTML = `<div class="lsr-empty">Belum ada catatan pengiriman.<br>
        Klik <b>Kirim Email</b> atau <b>✓ Tandai Sudah Terkirim</b> di tab Isi Email
        setelah Anda mengirim lamaran.</div>`;
      return;
    }
    bodyEl.innerHTML =
      `<p class="lsr-muted" style="margin:0">Total ${catatan.length} pengiriman tercatat.</p>` +
      `<div class="lsr-list">` +
      catatan
        .map(
          (c) => `
        <div class="lsr-item">
          <div class="lsr-main">
            <div class="lsr-pt">${escapeHtml(c.perusahaan)}</div>
            <div class="lsr-meta">${escapeHtml(c.posisi || "-")} • ${fmtWaktu(c._date)}</div>
            <div class="lsr-meta">${escapeHtml(c.emailTujuan || "")}${c.emailTujuan ? " • " : ""}${escapeHtml(c.via || "")}</div>
            ${c.subjek ? `<div class="lsr-meta">Subjek: ${escapeHtml(c.subjek)}</div>` : ""}
          </div>
          <button class="lsr-del" data-hapus="${c._id}">Hapus</button>
        </div>`
        )
        .join("") +
      `</div>`;
    $$("[data-hapus]", bodyEl).forEach((b) =>
      b.addEventListener("click", async () => {
        if (!confirm("Hapus catatan ini dari riwayat?")) return;
        try {
          await fb.deleteDoc(fb.doc(db, "users", user.uid, "pengiriman", b.dataset.hapus));
          lsrToast("Catatan dihapus.");
        } catch {
          lsrToast("Gagal menghapus catatan.");
        }
      })
    );
  }

  function escapeHtml(s) {
    return String(s ?? "").replace(/[&<>"']/g, (m) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[m]
    );
  }

  // --- Login Google (dipakai tombol di Pengaturan & di view Riwayat) ---
  async function masukGoogle() {
    try {
      await fb.signInWithPopup(auth, new fb.GoogleAuthProvider());
    } catch (err) {
      console.warn("[riwayat] login gagal:", err);
      lsrToast("Login gagal. Pastikan popup tidak diblokir dan domain situs sudah diizinkan di Firebase.");
    }
  }

  // --- Status login (kartu akun di panel Pengaturan) ---
  function renderAuth() {
    if (!areaEl) return;
    if (user) {
      if (statusEl) statusEl.textContent = "Riwayat pengiriman tersimpan otomatis ke akun ini.";
      areaEl.innerHTML = `
        <div class="lsr-user-row">
          ${user.photoURL ? `<img class="lsr-avatar" src="${user.photoURL}" alt="" referrerpolicy="no-referrer">` : ""}
          <div class="lsr-user-info">
            <div class="lsr-user-name">${escapeHtml(user.displayName || "Pengguna")}</div>
            <div class="lsr-user-email">${escapeHtml(user.email || "")}</div>
          </div>
        </div>
        <button type="button" class="btn-ghost" id="lsrBtnOut" style="width:100%;">Keluar</button>
        <div id="lsrGmailBox" style="margin-top:14px;"></div>`;
      $("#lsrBtnOut").addEventListener("click", () => {
        lupaTokenGmail();
        fb.signOut(auth);
      });
      renderGmailBox();
    } else {
      if (statusEl) statusEl.textContent = "Masuk dengan Google untuk menyimpan riwayat pengiriman lamaran per akun.";
      areaEl.innerHTML = `<button type="button" class="lsr-glass-btn" id="lsrBtnIn">${GOOGLE_G}<span>Masuk dengan Google</span></button>`;
      $("#lsrBtnIn").addEventListener("click", masukGoogle);
    }
  }

  fb.onAuthStateChanged(auth, (u) => {
    user = u;
    if (unsubscribe) {
      unsubscribe();
      unsubscribe = null;
    }
    catatan = [];
    renderAuth();
    renderRiwayat();
    cekDobel();
    if (user) {
      const q = fb.query(kolRef(), fb.orderBy("waktu", "desc"));
      unsubscribe = fb.onSnapshot(
        q,
        (snap) => {
          catatan = snap.docs.map((d) => {
            const data = d.data();
            return { _id: d.id, ...data, _date: data.waktu?.toDate ? data.waktu.toDate() : null };
          });
          renderRiwayat();
          cekDobel();
        },
        (err) => {
          console.warn("[riwayat] snapshot error:", err);
          if (bodyEl)
            bodyEl.innerHTML = `<div class="lsr-empty">Riwayat tidak dapat dimuat.
              Periksa aturan Firestore (lihat PANDUAN-SETUP.md).</div>`;
        }
      );
    }
  });

  // =======================================================================
  // KIRIM VIA GMAIL API — fitur khusus user yang login Google.
  // Tombol "Kirim Email" menyela (fase capture) HANYA bila: user login,
  // client ID terisi, dan kolom Email Perusahaan terisi. Di luar itu tombol
  // berperilaku persis seperti bawaan situs (mailto).
  // =======================================================================
  function gmailSiap() {
    return Boolean(GMAIL_CLIENT_ID && !String(GMAIL_CLIENT_ID).startsWith("ISI_"));
  }

  function lupaTokenGmail() {
    gmailToken = null;
    try {
      sessionStorage.removeItem("lsr_gmail_token");
    } catch {}
  }

  // Muat skrip Google Identity Services (sekali saja, dijanjikan)
  let gisPromise = null;
  function pastikanGIS() {
    if (window.google?.accounts?.oauth2) return Promise.resolve();
    if (gisPromise) return gisPromise;
    gisPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.async = true;
      s.defer = true;
      s.onload = () => resolve();
      s.onerror = () => {
        gisPromise = null;
        reject(new Error("Skrip Google gagal dimuat."));
      };
      document.head.appendChild(s);
      setTimeout(() => {
        if (!window.google?.accounts?.oauth2) {
          gisPromise = null;
          reject(new Error("Skrip Google tidak termuat (timeout)."));
        }
      }, 10000);
    });
    return gisPromise;
  }

  // Ambil token akses Gmail: pakai yang tersimpan bila masih berlaku,
  // selain itu minta baru ke Google (popup persetujuan hanya muncul sekali;
  // berikutnya cukup popup akun yang berkedip sebentar).
  function mintaTokenGmail() {
    if (gmailToken && gmailToken.kedaluwarsa > Date.now() + 30000) {
      return Promise.resolve(gmailToken.akses);
    }
    return pastikanGIS().then(
      () =>
        new Promise((resolve, reject) => {
          try {
            if (!gmailClient) {
              gmailClient = window.google.accounts.oauth2.initTokenClient({
                client_id: GMAIL_CLIENT_ID,
                scope: GMAIL_SCOPE,
                callback: (resp) => {
                  const p = gmailPending;
                  gmailPending = null;
                  if (!p) return;
                  if (resp && resp.access_token) {
                    gmailToken = {
                      akses: resp.access_token,
                      kedaluwarsa: Date.now() + (Number(resp.expires_in) || 3600) * 1000,
                    };
                    try {
                      sessionStorage.setItem("lsr_gmail_token", JSON.stringify(gmailToken));
                    } catch {}
                    renderGmailBox();
                    p.resolve(gmailToken.akses);
                  } else {
                    p.reject(new Error("Google tidak menerbitkan token."));
                  }
                },
                error_callback: (err) => {
                  const p = gmailPending;
                  gmailPending = null;
                  if (p) p.reject(err || new Error("Popup Google gagal/ditutup."));
                },
              });
            }
            gmailPending = { resolve, reject };
            gmailClient.requestAccessToken({ prompt: "", login_hint: user?.email || undefined });
          } catch (e) {
            reject(e);
          }
        })
    );
  }

  // Kotak status token di kartu Akun & Riwayat (di bawah tombol Keluar) —
  // menampilkan sisa waktu token secara hitung mundur.
  function renderGmailBox() {
    const box = $("#lsrGmailBox");
    if (!box) return;
    if (!gmailSiap()) {
      box.innerHTML = `<p class="lsr-muted" style="margin:0;">Kirim langsung via Gmail: <b>belum dikonfigurasi</b> (client ID belum diisi).</p>`;
      return;
    }
    // Prapuat GIS supaya popup token nanti bisa langsung muncul saat dibutuhkan
    pastikanGIS().catch(() => {});
    if (gmailToken && gmailToken.kedaluwarsa > Date.now()) {
      box.innerHTML = `
        <p class="lsr-muted" style="margin:0 0 4px;">Token Gmail <b style="color:#1F9D66;">AKTIF</b> — email terkirim dari akun Google yang kamu izinkan.</p>
        <p class="lsr-muted" style="margin:0;">Kedaluwarsa ${fmtJamWib(gmailToken.kedaluwarsa)} (sisa <span id="lsrGmailSisa">${fmtSisa(gmailToken.kedaluwarsa - Date.now())}</span>)</p>`;
    } else if (gmailToken) {
      box.innerHTML = `
        <p class="lsr-muted" style="margin:0 0 8px;">Token Gmail <b>sudah kedaluwarsa</b> — otomatis diperbarui saat kamu klik Kirim Email.</p>
        <button type="button" class="btn-ghost" id="lsrBtnGmail" style="width:100%;">Perbarui Token Gmail</button>`;
      $("#lsrBtnGmail")?.addEventListener("click", aktifkanGmail);
    } else {
      box.innerHTML = `
        <p class="lsr-muted" style="margin:0 0 8px;">Aktifkan supaya tombol <b>Kirim Email</b> bisa mengirim langsung dari Gmail kamu — PDF terakhir yang kamu buat ikut terlampir otomatis.</p>
        <button type="button" class="btn-ghost" id="lsrBtnGmail" style="width:100%;">Aktifkan Kirim via Gmail</button>`;
      $("#lsrBtnGmail")?.addEventListener("click", aktifkanGmail);
    }
  }

  async function aktifkanGmail() {
    try {
      await mintaTokenGmail();
      lsrToast("Token Gmail aktif ✓ — tombol Kirim Email sekarang mengirim langsung.");
    } catch (e) {
      console.warn("[gmail] aktivasi gagal:", e);
      lsrToast("Aktivasi token Gmail gagal/dibatalkan. Coba lagi dan izinkan popup Google-nya.");
    }
    renderGmailBox();
  }

  // Hitung mundur sisa token (perbarui teksnya saja)
  setInterval(() => {
    if (!gmailToken) return;
    const sisaEl = $("#lsrGmailSisa");
    if (!sisaEl) return;
    const sisa = gmailToken.kedaluwarsa - Date.now();
    if (sisa <= 0) {
      renderGmailBox();
      return;
    }
    sisaEl.textContent = fmtSisa(sisa);
  }, 15000);

  // Cara lama (mailto) — dipakai sebagai cadangan bila jalur Gmail batal/gagal
  function kirimCaraLama() {
    const subjek = ($("#emailSubjectPreview")?.textContent || "").trim();
    const boxEl = $("#emailPreviewBox");
    const badan = boxEl ? boxEl.innerText || boxEl.textContent || "" : "";
    window.location.href = `mailto:?subject=${encodeURIComponent(subjek)}&body=${encodeURIComponent(badan)}`;
    setTimeout(() => catat("Tombol Kirim Email"), 400);
  }

  async function kirimViaGmail(tujuan) {
    const btn = $("#btnSendEmail");
    const pdfInfo = window.__lsrPdf;
    if (!pdfInfo?.blob) {
      lsrToast("Buat dulu PDF-nya (tombol Download PDF di tab Surat), lalu klik Kirim Email lagi — PDF terakhir itu yang akan terlampir.");
      return;
    }
    const ptSekarang = ($("#namaPT")?.value || "").trim();
    if (
      pdfInfo.fileName?.startsWith("Lamaran Pekerjaan_") &&
      ptSekarang &&
      !pdfInfo.fileName.includes(ptSekarang)
    ) {
      lsrToast(`PDF terakhir sepertinya untuk perusahaan lain (${pdfInfo.fileName}). Buat ulang PDF untuk ${ptSekarang} dulu.`);
      return;
    }
    let akses;
    try {
      akses = await mintaTokenGmail();
    } catch (e) {
      console.warn("[gmail] token gagal:", e);
      lsrToast("Izin Gmail belum didapat — dibuka cara lama (aplikasi email).");
      kirimCaraLama();
      return;
    }
    const boxEl = $("#emailPreviewBox");
    const html = `<div style="font-family: Arial, Helvetica, sans-serif; font-size: 11pt;">${boxEl?.innerHTML || ""}</div>`;
    const teks = boxEl ? boxEl.innerText || boxEl.textContent || "" : "";
    const subjek = ($("#emailSubjectPreview")?.textContent || "").trim();
    const labelAsli = btn ? btn.innerHTML : "";
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Mengirim via Gmail…";
    }
    try {
      const pdfB64 = byteKeBase64(new Uint8Array(await pdfInfo.blob.arrayBuffer()));
      const mime = bangunMime({
        tujuan,
        subjek,
        teks,
        html,
        namaFile: pdfInfo.fileName || "Lamaran.pdf",
        pdfB64,
      });
      const kirimSekali = (tk) =>
        fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
          method: "POST",
          headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
          body: JSON.stringify({ raw: teksKeBase64Url(mime) }),
        });
      let resp = await kirimSekali(akses);
      if (resp.status === 401) {
        // Token ternyata sudah mati di sisi Google — perbarui lalu coba sekali lagi
        lupaTokenGmail();
        akses = await mintaTokenGmail();
        resp = await kirimSekali(akses);
      }
      if (!resp.ok) throw new Error(`Gmail API menjawab ${resp.status}`);
      lsrToast(`Terkirim via Gmail ke ${tujuan} ✓`);
      if (btn) btn.innerHTML = "✅ Terkirim!";
      await catat("Gmail API (web)", tujuan);
    } catch (e) {
      console.warn("[gmail] kirim gagal:", e);
      lsrToast("Pengiriman via Gmail gagal — dibuka cara lama (aplikasi email).");
      kirimCaraLama();
    } finally {
      if (btn) {
        btn.disabled = false;
        setTimeout(() => {
          btn.innerHTML = labelAsli;
        }, 2500);
      }
    }
  }

  // Penjaga tombol Kirim Email (fase capture pada wadah aksi): menyela hanya
  // bila user login + fitur terkonfigurasi + kolom tujuan terisi.
  const wadahAksi = $(".email-actions");
  if (wadahAksi) {
    wadahAksi.addEventListener(
      "click",
      (e) => {
        if (!e.target.closest?.("#btnSendEmail")) return;
        if (!user || !gmailSiap()) return;
        const tujuan = ($("#lsrEmailTujuan")?.value || "").trim();
        if (!tujuan) return;
        e.preventDefault();
        e.stopPropagation();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tujuan)) {
          lsrToast("Email perusahaan belum valid — periksa lagi kolom tujuannya.");
          return;
        }
        kirimViaGmail(tujuan);
      },
      true
    );
  }

  // --- Kaitkan tombol-tombol situs ---
  $("#btnSendEmail")?.addEventListener("click", () => {
    // Beri jeda supaya mailto sempat terbuka; pencatatan tidak memblokir kirim.
    setTimeout(() => catat("Tombol Kirim Email"), 400);
  });
  $("#lsrBtnMark")?.addEventListener("click", () => catat("Ditandai manual"));
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mulai);
} else {
  mulai();
}
