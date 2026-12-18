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
              <details class="cara-pakai-dd"><summary><span class="cp-title">Cara Pakai</span><span class="cp-hint">Klik untuk lihat langkah-langkahnya</span><span class="cp-chev" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></span></summary>
              <ol><li>Kirim lamaran dari email kamu sendiri.</li><li>Klik Tandai Sudah Terkirim di Isi Email.</li><li>PT tujuan, posisi, dan tanggal tercatat di sini.</li></ol></details>
              <p style="font-size:.85rem;color:var(--text-light);font-weight:400;">
                Lamaran yang sudah dikirim ke perusahaan/PT tujuan.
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
        Klik <b>✓ Tandai Sudah Terkirim</b> di bagian Isi Email setelah mengirim dari email kamu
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
`;
      $("#lsrBtnOut").addEventListener("click", () => {
        fb.signOut(auth);
      });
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

  // Fitur kirim email dihapus — pengiriman dari email user sendiri;
  // riwayat dicatat manual lewat tombol Tandai Sudah Terkirim.
  $("#lsrBtnMark")?.addEventListener("click", () => catat("Ditandai manual"));
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mulai);
} else {
  mulai();
}
