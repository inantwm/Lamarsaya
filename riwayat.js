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
    .lsr-authbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;
      padding:8px 16px;background:var(--bg-card,#fff);
      border-bottom:1px solid var(--border-light,#e5e7eb);
      font-size:.85rem;color:var(--text-main,#111827)}
    .lsr-authbar .lsr-spacer{flex:1}
    .lsr-authbar img{width:26px;height:26px;border-radius:50%}
    .lsr-btn{display:inline-flex;align-items:center;gap:8px;cursor:pointer;
      border:1px solid var(--border-light,#d1d5db);background:var(--bg-card,#fff);
      color:var(--text-main,#111827);border-radius:999px;padding:6px 14px;
      font-size:.82rem;font-weight:600}
    .lsr-btn:hover{border-color:var(--primary,#2563eb);color:var(--primary,#2563eb)}
    .lsr-btn.primary{background:var(--primary,#2563eb);color:#fff;border-color:transparent}
    .lsr-btn.primary:hover{opacity:.9;color:#fff}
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
    .lsr-field{margin-bottom:12px}
    .lsr-field label{display:block;font-size:.78rem;font-weight:600;margin-bottom:5px;
      color:var(--text-light,#6b7280)}
    .lsr-field input{width:100%;padding:9px 12px;border:1px solid var(--border-light,#d1d5db);
      border-radius:10px;font-size:.88rem;background:var(--bg-card,#fff);color:var(--text-main,#111827)}
    #lsrToast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%) translateY(20px);
      background:#111827;color:#fff;padding:10px 18px;border-radius:999px;font-size:.85rem;
      font-weight:500;opacity:0;pointer-events:none;transition:.25s;z-index:9999;
      box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:92vw;text-align:center}
    #lsrToast.show{opacity:1;transform:translateX(-50%) translateY(0)}
  `;
  document.head.appendChild(st);
}

// ---------------------------------------------------------------------------
// Suntik elemen UI: bilah akun, tautan nav "Riwayat", view Riwayat,
// tombol "Tandai Sudah Terkirim", kolom email tujuan, peringatan dobel.
// ---------------------------------------------------------------------------
function suntikUI() {
  // 1) Bilah akun di bawah header
  if (!$("#lsrAuthBar")) {
    const bar = document.createElement("div");
    bar.id = "lsrAuthBar";
    bar.className = "lsr-authbar";
    bar.innerHTML = `
      <strong>Riwayat Pengiriman</strong>
      <span class="lsr-muted" id="lsrAuthStatus">Memuat status akun…</span>
      <span class="lsr-spacer"></span>
      <span id="lsrAuthArea"></span>`;
    const header = $(".site-header");
    if (header) header.after(bar);
    else document.body.prepend(bar);
  }

  // 2) Tautan "Riwayat" meniru tautan "Isi Email" (desktop + menu mobile)
  $$('.nav-view-link[data-view="email"]').forEach((link) => {
    if (link.parentElement?.querySelector('[data-view="riwayat"]')) return;
    const a = document.createElement("a");
    a.className = link.className;
    a.setAttribute("data-view", "riwayat");
    a.href = "#";
    a.textContent = "Riwayat";
    if (link.getAttribute("role")) a.setAttribute("role", link.getAttribute("role"));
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

  // 4) Di tab Isi Email: kolom email tujuan (opsional) + tombol tandai manual
  const actions = $(".email-actions");
  if (actions && !$("#lsrBtnMark")) {
    const field = document.createElement("div");
    field.className = "lsr-field";
    field.innerHTML = `
      <label for="lsrEmailTujuan">Email Perusahaan (opsional — untuk catatan riwayat)</label>
      <input id="lsrEmailTujuan" type="email" placeholder="contoh: hrd@perusahaan.co.id" />`;
    actions.before(field);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-ghost";
    btn.id = "lsrBtnMark";
    btn.textContent = "✓ Tandai Sudah Terkirim";
    actions.appendChild(btn);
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

  const statusEl = $("#lsrAuthStatus");
  const areaEl = $("#lsrAuthArea");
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
  async function catat(via) {
    const perusahaan = ($("#namaPT")?.value || "").trim();
    const posisi = ($("#posisi")?.value || "").trim();
    if (!perusahaan) {
      lsrToast("Isi dulu Nama Perusahaan di tab Surat Lamaran.");
      return;
    }
    if (!user) {
      lsrToast("Masuk dulu dengan Google supaya pengiriman tercatat di riwayat.");
      return;
    }
    const data = {
      perusahaan,
      posisi,
      subjek: ($("#emailSubjectPreview")?.textContent || "").trim(),
      emailTujuan: ($("#lsrEmailTujuan")?.value || "").trim(),
      via,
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
        dan menyimpan riwayat pengiriman Anda.</div>`;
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

  // --- Status login ---
  function renderAuth() {
    if (!areaEl || !statusEl) return;
    if (user) {
      statusEl.textContent = "";
      areaEl.innerHTML = `
        ${user.photoURL ? `<img src="${user.photoURL}" alt="" referrerpolicy="no-referrer">` : ""}
        <span><b>${escapeHtml(user.displayName || user.email || "Pengguna")}</b></span>
        <button class="lsr-btn" id="lsrBtnOut">Keluar</button>`;
      $("#lsrBtnOut").addEventListener("click", () => fb.signOut(auth));
    } else {
      statusEl.textContent = "Masuk untuk menyimpan riwayat pengiriman per akun.";
      areaEl.innerHTML = `<button class="lsr-btn primary" id="lsrBtnIn">Masuk dengan Google</button>`;
      $("#lsrBtnIn").addEventListener("click", async () => {
        try {
          await fb.signInWithPopup(auth, new fb.GoogleAuthProvider());
        } catch (err) {
          console.warn("[riwayat] login gagal:", err);
          lsrToast("Login gagal. Pastikan popup tidak diblokir dan domain situs sudah diizinkan di Firebase.");
        }
      });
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
