# Debug Guide - File Storage Issue

## 🔍 Quick Test Steps

### Step 1: Buka Console
```
Tekan F12 (Windows/Linux) atau Cmd+Option+I (Mac)
```

### Step 2: Upload File
```
1. Klik "📁 Tambah Berkas"
2. Pilih file (100 KB - 5 MB)
3. Lihat console output
```

### Expected Output (SUCCESS):
```
📁 Adding 1 file(s)...
Saving file: document.pdf (2.5 MB)
✅ Files saved successfully to IndexedDB
✅ Files saved successfully!
🔍 Verifying save...
📂 Loaded 1 files from IndexedDB
✅ Verification: 1 files in database
```

### Expected Output (FAIL):
```
📁 Adding 1 file(s)...
Saving file: document.pdf (2.5 MB)
❌ Transaction error: [error details]
❌ Error saving files: [error]
```

---

## Step 3: Refresh Page
```
Tekan F5
```

### Expected Output (SUCCESS):
```
🚀 LamarSaya - Starting data restoration...
📊 Browser info: {...}
🔧 Initializing IndexedDB...
✅ IndexedDB initialized successfully
🔄 Restoring files from IndexedDB...
✅ Database initialized for restore
📂 Got 1 files from database
📋 Files assigned to selectedFiles: ["document.pdf"]
✅ Restored 1 file(s) and rendered
✅ Data restoration complete
```

### Expected Output (FAIL - File Hilang):
```
🚀 LamarSaya - Starting data restoration...
🔧 Initializing IndexedDB...
✅ IndexedDB initialized successfully
🔄 Restoring files from IndexedDB...
✅ Database initialized for restore
📂 Got 0 files from database  ← MASALAH DI SINI!
ℹ️ No files to restore
```

---

## 🛠️ Manual Debug Commands

### Check Database Content
```javascript
// Paste di console:
await LamarSayaDebug.checkDB()
```

**Output jika ada file:**
```
🔍 Checking IndexedDB...
📂 Files in database: 1
  1. document.pdf (2.5 MB)
```

**Output jika kosong:**
```
🔍 Checking IndexedDB...
📂 Files in database: 0
```

### Check Memory (selectedFiles)
```javascript
// Paste di console:
LamarSayaDebug.getSelectedFiles()
```

**Output:**
```
📋 Selected files in memory: 1
  1. document.pdf (2.5 MB)
```

### Clear Database
```javascript
// Paste di console:
await LamarSayaDebug.clearDB()
```

### Reset Database
```javascript
// Paste di console:
await LamarSayaDebug.resetDB()
// Kemudian refresh page (F5)
```

---

## 🔬 Diagnostic Scenarios

### Scenario 1: File Tersimpan Tapi Tidak Muncul Setelah Refresh

**Symptoms:**
- Upload berhasil (✅ Files saved successfully!)
- Verification berhasil (✅ Verification: 1 files in database)
- Setelah refresh: Got 0 files from database

**Possible Causes:**
1. Browser private mode (IndexedDB tidak persisten)
2. Browser extension memblokir IndexedDB
3. Browser bug (Safari kadang bermasalah)

**Test:**
```javascript
// Check if in private mode
navigator.storage.estimate().then(e => {
  console.log("Quota:", e.quota);
  // Jika quota = 0 atau sangat kecil = private mode
});
```

**Solution:**
- Gunakan mode normal (bukan incognito)
- Test di browser lain (Chrome, Firefox, Edge)
- Disable browser extensions

---

### Scenario 2: File Tidak Tersimpan Sama Sekali

**Symptoms:**
- Upload gagal (❌ Error saving files)
- Alert muncul: "Gagal menyimpan file"

**Possible Causes:**
1. IndexedDB tidak didukung
2. Storage quota exceeded
3. Transaction error

**Test:**
```javascript
// Test IndexedDB support
if (!window.indexedDB) {
  console.log("❌ IndexedDB NOT supported");
} else {
  console.log("✅ IndexedDB supported");
}

// Test storage quota
navigator.storage.estimate().then(e => {
  const used = (e.usage / 1024 / 1024).toFixed(2);
  const quota = (e.quota / 1024 / 1024).toFixed(2);
  const percent = (e.usage / e.quota * 100).toFixed(2);
  console.log(`Storage: ${used} MB / ${quota} MB (${percent}%)`);
});
```

**Solution:**
- Update browser ke versi terbaru
- Clear browser data (Settings → Privacy → Clear data)
- Gunakan file lebih kecil (< 5 MB)

---

### Scenario 3: File Muncul Sebentar Lalu Hilang

**Symptoms:**
- File muncul di list setelah upload
- Setelah refresh: File hilang

**Possible Causes:**
1. Transaction belum complete saat page close
2. Browser crash sebelum commit
3. Async timing issue

**Test:**
```javascript
// Upload file, tunggu 5 detik, baru refresh
// Jika masih hilang = masalah persist

// Check transaction timing
// Lihat console: "✅ Files saved successfully to IndexedDB"
// Harus muncul SEBELUM refresh
```

**Solution:**
- Tunggu indikator "💾 Tersimpan otomatis" muncul
- Tunggu 2-3 detik sebelum refresh
- Jangan close tab terlalu cepat

---

## 📊 Complete Test Flow

### Test 1: Basic Save & Restore
```
1. Buka aplikasi
2. F12 untuk console
3. Upload file 1 MB
4. Lihat console: ✅ Files saved successfully!
5. Lihat console: ✅ Verification: 1 files in database
6. Tunggu 3 detik
7. F5 untuk refresh
8. Lihat console: ✅ Restored 1 file(s)
9. ✅ PASS jika file masih ada
```

### Test 2: Multiple Files
```
1. Upload file 1 MB
2. Upload file 2 MB
3. Upload file 3 MB
4. Lihat console: ✅ Verification: 3 files in database
5. F5 untuk refresh
6. Lihat console: ✅ Restored 3 file(s)
7. ✅ PASS jika semua file masih ada
```

### Test 3: Remove & Restore
```
1. Upload file 1 MB
2. F5 untuk refresh
3. File masih ada
4. Klik ✕ untuk remove
5. F5 untuk refresh
6. ✅ PASS jika file terhapus
```

### Test 4: Large File
```
1. Upload file 5 MB
2. Lihat console: ✅ Files saved successfully!
3. F5 untuk refresh
4. ✅ PASS jika file masih ada
```

### Test 5: Cross-Browser
```
1. Test di Chrome
2. Test di Firefox
3. Test di Edge
4. Test di Safari (jika Mac)
5. ✅ PASS jika work di minimal 2 browser
```

---

## 🚨 Common Errors & Solutions

### Error: "QuotaExceededError"
```
❌ Transaction error: QuotaExceededError
```

**Solution:**
```javascript
// Clear browser storage
localStorage.clear();
await LamarSayaDebug.clearDB();

// Or clear all site data
// Chrome: chrome://settings/siteData
// Firefox: about:preferences#privacy
```

### Error: "NotFoundError"
```
❌ IndexedDB error: NotFoundError
```

**Solution:**
```javascript
// Reset database
await LamarSayaDebug.resetDB();
location.reload();
```

### Error: "VersionError"
```
❌ Database upgrade blocked
```

**Solution:**
```
1. Close all tabs with this app
2. Refresh page
3. If still error, restart browser
```

### Error: "UnknownError"
```
❌ Transaction error: UnknownError
```

**Solution:**
```
1. Check console for more details
2. Try different browser
3. Try incognito mode (for testing)
4. Clear cache and try again
```

---

## 📝 Report Template

Jika masih bermasalah, copy template ini dan isi:

```
### Environment
- Browser: [Chrome/Firefox/Edge/Safari]
- Version: [e.g., Chrome 120]
- OS: [Windows/Mac/Linux]
- Mode: [Normal/Incognito]

### File Info
- File size: [e.g., 2.5 MB]
- File type: [PDF/JPG/PNG]
- Number of files: [1/2/3/...]

### Console Output (Upload)
[Paste console output saat upload]

### Console Output (Refresh)
[Paste console output setelah refresh]

### LamarSayaDebug.checkDB() Output
[Paste output dari command ini]

### Storage Quota
[Paste output dari navigator.storage.estimate()]

### Screenshots
[Attach screenshots jika ada]
```

---

## ✅ Success Criteria

File storage dianggap **BERHASIL** jika:

1. ✅ Upload file tanpa error
2. ✅ Console: "✅ Files saved successfully to IndexedDB"
3. ✅ Console: "✅ Verification: X files in database"
4. ✅ Refresh page (F5)
5. ✅ Console: "✅ Restored X file(s)"
6. ✅ File masih muncul di list
7. ✅ File size masih sama
8. ✅ Bisa download PDF dengan file tersebut

---

**Last Updated:** 2024-01-20
