# Troubleshooting Guide - LamarSaya

Panduan mengatasi masalah umum pada aplikasi LamarSaya.

---

## 🔴 Error: "Gagal menyimpan file"

### Gejala
Muncul alert: "⚠️ Gagal menyimpan file. Ukuran file mungkin terlalu besar atau storage penuh."

### Penyebab Umum

#### 1. **IndexedDB Tidak Didukung**
- Browser terlalu lama (< Chrome 24, Firefox 16, Safari 10)
- Private/Incognito mode di beberapa browser
- Browser extension yang memblokir IndexedDB

**Solusi:**
```
✅ Update browser ke versi terbaru
✅ Gunakan mode normal (bukan private/incognito)
✅ Disable extension yang memblokir storage
✅ Cek console (F12) untuk error detail
```

#### 2. **Storage Quota Exceeded**
- Storage browser sudah penuh
- Terlalu banyak data dari website lain
- File yang diupload terlalu besar

**Solusi:**
```
✅ Hapus data website lain di browser settings
✅ Kompres file PDF sebelum upload
✅ Gunakan file dengan ukuran lebih kecil (< 10 MB)
✅ Hapus file lama di aplikasi (tombol ✕)
```

#### 3. **Transaction Aborted**
- Database sedang digunakan tab lain
- Browser sedang melakukan maintenance
- Conflict dengan extension

**Solusi:**
```
✅ Tutup tab lain yang membuka aplikasi ini
✅ Refresh halaman (F5) dan coba lagi
✅ Restart browser
✅ Clear cache dan coba lagi
```

#### 4. **File Corrupt atau Invalid**
- File rusak atau tidak bisa dibaca
- Format file tidak didukung
- File terlalu besar (> 50 MB)

**Solusi:**
```
✅ Coba file lain untuk test
✅ Pastikan format PDF, JPG, JPEG, atau PNG
✅ Kompres file jika terlalu besar
✅ Buka file di aplikasi lain untuk validasi
```

---

## 🔍 Cara Debug

### 1. Buka Console Browser
```
Windows/Linux: F12 atau Ctrl+Shift+I
Mac: Cmd+Option+I
```

### 2. Lihat Log Messages
Aplikasi akan menampilkan log seperti:
```
🚀 LamarSaya - Starting data restoration...
📊 Browser info: {...}
🔧 Initializing IndexedDB...
✅ IndexedDB initialized successfully
📁 Adding 1 file(s)...
Saving file: document.pdf (2.5 MB)
✅ Files saved successfully to IndexedDB
```

### 3. Identifikasi Error
Jika ada error, akan muncul:
```
❌ Error saving files: QuotaExceededError
❌ IndexedDB error: NotFoundError
❌ Transaction aborted: ConstraintError
```

### 4. Cek Storage Usage
Di Console, ketik:
```javascript
// Cek quota
navigator.storage.estimate().then(estimate => {
  console.log("Used:", estimate.usage, "bytes");
  console.log("Quota:", estimate.quota, "bytes");
  console.log("Percentage:", (estimate.usage / estimate.quota * 100).toFixed(2) + "%");
});

// Cek IndexedDB
indexedDB.databases().then(dbs => {
  console.log("Databases:", dbs);
});
```

---

## 🛠️ Solusi Berdasarkan Error

### QuotaExceededError
```
Error: Storage quota exceeded
```

**Penyebab:** Storage browser penuh

**Solusi:**
1. Buka Settings browser → Privacy → Clear browsing data
2. Pilih "Cookies and site data" (jangan pilih "Cached images")
3. Atau hapus data spesifik untuk localhost:
   - Chrome: chrome://settings/siteData
   - Firefox: about:preferences#privacy
   - Safari: Preferences → Privacy → Manage Website Data

### NotFoundError
```
Error: Object store not found
```

**Penyebab:** Database schema tidak match

**Solusi:**
1. Buka Console (F12)
2. Ketik: `indexedDB.deleteDatabase('LamarSayaDB')`
3. Refresh halaman (F5)
4. Database akan dibuat ulang otomatis

### VersionError
```
Error: Version change transaction was aborted
```

**Penyebab:** Tab lain masih membuka database

**Solusi:**
1. Tutup semua tab yang membuka aplikasi ini
2. Refresh halaman
3. Jika masih error, restart browser

### UnknownError
```
Error: Unknown error occurred
```

**Penyebab:** Bisa berbagai hal

**Solusi:**
1. Cek console untuk detail error
2. Coba di browser lain (Chrome, Firefox, Edge)
3. Coba di mode incognito (untuk test)
4. Clear cache dan cookies
5. Restart browser

---

## 🧪 Test IndexedDB Support

Paste kode ini di Console (F12):

```javascript
// Test 1: Check IndexedDB support
if (window.indexedDB) {
  console.log("✅ IndexedDB is supported");
} else {
  console.log("❌ IndexedDB is NOT supported");
}

// Test 2: Try to open database
const request = indexedDB.open("TestDB", 1);
request.onsuccess = () => {
  console.log("✅ Can open IndexedDB");
  request.result.close();
  indexedDB.deleteDatabase("TestDB");
};
request.onerror = (e) => {
  console.log("❌ Cannot open IndexedDB:", e.target.error);
};

// Test 3: Check storage quota
navigator.storage.estimate().then(estimate => {
  const used = (estimate.usage / 1024 / 1024).toFixed(2);
  const quota = (estimate.quota / 1024 / 1024).toFixed(2);
  const percent = (estimate.usage / estimate.quota * 100).toFixed(2);
  
  console.log(`📊 Storage: ${used} MB / ${quota} MB (${percent}%)`);
  
  if (percent > 90) {
    console.warn("⚠️ Storage almost full!");
  }
});
```

---

## 🔧 Reset Aplikasi

### Soft Reset (Hapus Data Saja)
1. Buka tab **"Pengaturan"**
2. Klik **"🗑️ Hapus Semua Data Tersimpan"**
3. Konfirmasi
4. Halaman akan reload otomatis

### Hard Reset (Hapus Database)
1. Buka Console (F12)
2. Ketik:
```javascript
// Hapus localStorage
localStorage.clear();

// Hapus IndexedDB
indexedDB.deleteDatabase('LamarSayaDB');

// Reload
location.reload();
```

### Nuclear Reset (Clear All Site Data)
**Chrome:**
1. Klik ikon 🔒 di address bar
2. Site settings → Clear data
3. Refresh halaman

**Firefox:**
1. Klik ikon 🔒 di address bar
2. Clear cookies and site data
3. Refresh halaman

**Safari:**
1. Preferences → Privacy
2. Manage Website Data
3. Cari "localhost" → Remove
4. Refresh halaman

---

## 📱 Browser-Specific Issues

### Chrome/Edge
**Issue:** "Quota exceeded" meskipun storage kosong

**Solusi:**
```
1. chrome://settings/content/all
2. Cari "localhost"
3. Clear data
4. Atau set "Storage" ke "Allow"
```

### Firefox
**Issue:** IndexedDB lambat atau hang

**Solusi:**
```
1. about:config
2. Cari "dom.indexedDB"
3. Pastikan semua enabled
4. Restart Firefox
```

### Safari
**Issue:** Prompt permission untuk storage

**Solusi:**
```
1. Klik "Allow" saat diminta
2. Atau: Preferences → Websites → Storage
3. Set localhost ke "Allow"
```

### Safari iOS
**Issue:** IndexedDB tidak tersimpan

**Solusi:**
```
1. Settings → Safari → Advanced
2. Pastikan "JavaScript" enabled
3. Pastikan tidak di "Private Browsing"
4. Update iOS ke versi terbaru
```

---

## 🆘 Masih Bermasalah?

### Langkah Terakhir

1. **Test di browser lain**
   - Chrome, Firefox, Edge, Safari
   - Jika work di browser lain = masalah browser

2. **Test di device lain**
   - Desktop, laptop, tablet, phone
   - Jika work di device lain = masalah device

3. **Test file lain**
   - Coba file kecil (< 1 MB)
   - Jika work = masalah file size

4. **Check browser version**
   - Update ke versi terbaru
   - Minimum: Chrome 24+, Firefox 16+, Safari 10+

5. **Disable extensions**
   - Test di mode incognito
   - Jika work = masalah extension

### Laporkan Bug

Jika masih error setelah semua langkah di atas:

1. Buka Console (F12)
2. Screenshot semua error messages
3. Catat:
   - Browser & version
   - OS & version
   - Ukuran file yang diupload
   - Langkah untuk reproduce error
4. Kirim ke developer

---

## 📊 Performance Tips

### Untuk File Besar (> 5 MB)

1. **Kompres PDF**
   - Gunakan tools online: iLovePDF, SmallPDF
   - Atau aktifkan "Kompres File PDF" di aplikasi

2. **Resize Gambar**
   - Gunakan tools: TinyPNG, Squoosh
   - Target: < 2 MB per gambar

3. **Batch Upload**
   - Upload file satu per satu jika banyak
   - Tunggu indikator "Tersimpan otomatis"

### Untuk Performa Optimal

1. **Hapus file lama**
   - Klik ✕ pada file yang tidak digunakan
   - Kosongkan storage secara berkala

2. **Monitor storage**
   - Cek di Settings → Storage info
   - Jangan sampai > 90% quota

3. **Restart browser**
   - Sekali seminggu untuk clear memory
   - Terutama jika browser lambat

---

## ✅ Checklist Troubleshooting

Sebelum lapor bug, pastikan sudah coba:

- [ ] Refresh halaman (F5)
- [ ] Clear cache browser
- [ ] Restart browser
- [ ] Update browser ke versi terbaru
- [ ] Test di browser lain
- [ ] Test di mode incognito
- [ ] Cek console untuk error detail
- [ ] Cek storage quota
- [ ] Hapus data lama
- [ ] Kompres file jika terlalu besar
- [ ] Test dengan file kecil (< 1 MB)
- [ ] Disable browser extensions
- [ ] Restart komputer

---

**Last Updated:** 2024-01-20
