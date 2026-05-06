# Dokumentasi Teknis - Sistem Penyimpanan Otomatis

## 📋 Arsitektur Penyimpanan

### localStorage Keys
Aplikasi menggunakan 4 key utama di localStorage:

```javascript
1. "lamarsaya_form_data"        // Data form (JSON)
2. "lamarsaya_signature_data"   // Tanda tangan (base64)
3. "lamarsaya_signature_mode"   // Mode tanda tangan ('draw' atau 'upload')
4. "lamarsaya_cookie_consent"   // Consent cookie banner
```

### IndexedDB Structure
Database untuk menyimpan file lampiran:

```javascript
Database: "LamarSayaDB"
Version: 1
Object Store: "files"
  - keyPath: "id" (auto-increment)
  - Fields:
    * id: number (auto)
    * name: string (nama file)
    * type: string (MIME type)
    * size: number (ukuran bytes)
    * lastModified: number (timestamp)
    * data: ArrayBuffer (isi file)
```

## 🔄 Alur Kerja Auto-Save

### 1. Save Form Data
```javascript
// Trigger: input, change event pada semua field
FORM_FIELDS.forEach(({ id }) => {
  const el = document.getElementById(id);
  el.addEventListener("input", saveFormData);
  el.addEventListener("change", saveFormData);
});

// Function saveFormData():
// 1. Loop semua field
// 2. Ambil value (text/checkbox)
// 3. Simpan ke localStorage sebagai JSON
// 4. Tampilkan indikator "Tersimpan otomatis"
```

### 2. Save Signature
```javascript
// Trigger:
// - canvas.onmouseup / canvas.ontouchend (draw mode)
// - uploadInput.onchange (upload mode)
// - clearBtn.onclick / clearUploadBtn.onclick

// Function saveSignature():
// 1. Cek mode (draw/upload)
// 2. Ambil data:
//    - Draw: canvas.toDataURL()
//    - Upload: uploadedSignatureData (base64)
// 3. Simpan ke localStorage
// 4. Simpan mode ke localStorage
// 5. Tampilkan indikator
```

### 3. Restore Data
```javascript
// Trigger: Page load (DOMContentLoaded)

// Function restoreFormData():
// 1. Ambil data dari localStorage
// 2. Parse JSON
// 3. Loop semua field
// 4. Set value ke element

// Function restoreSignature():
// 1. Ambil mode dan data dari localStorage
// 2. Switch ke tab yang sesuai
// 3. Restore data:
//    - Draw: Load image ke canvas
//    - Upload: Set src ke img element

// Function restoreFiles():
// 1. Init IndexedDB
// 2. Load semua file dari object store
// 3. Convert ArrayBuffer ke File objects
// 4. Set ke selectedFiles array
// 5. Render file list
```

## 💾 IndexedDB Implementation

### Initialize Database
```javascript
function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("LamarSayaDB", 1);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains("files")) {
        db.createObjectStore("files", { 
          keyPath: "id", 
          autoIncrement: true 
        });
      }
    };
    
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
```

### Save Files
```javascript
async function saveFilesToDB(files) {
  const transaction = db.transaction(["files"], "readwrite");
  const store = transaction.objectStore("files");
  
  // Clear existing files
  await store.clear();
  
  // Save new files
  for (const file of files) {
    const fileData = {
      name: file.name,
      type: file.type,
      size: file.size,
      lastModified: file.lastModified,
      data: await file.arrayBuffer() // Convert to ArrayBuffer
    };
    await store.add(fileData);
  }
}
```

### Load Files
```javascript
async function loadFilesFromDB() {
  const transaction = db.transaction(["files"], "readonly");
  const store = transaction.objectStore("files");
  const request = store.getAll();
  
  return new Promise((resolve) => {
    request.onsuccess = () => {
      const filesData = request.result;
      
      // Convert back to File objects
      const files = filesData.map(fileData => {
        const blob = new Blob([fileData.data], { 
          type: fileData.type 
        });
        return new File([blob], fileData.name, {
          type: fileData.type,
          lastModified: fileData.lastModified
        });
      });
      
      resolve(files);
    };
  });
}
```

## 🎨 Visual Indicator

### Auto-Save Indicator
```css
.auto-save-indicator {
  opacity: 0;              /* Hidden by default */
  transition: opacity 0.3s;
}

.auto-save-indicator.show {
  opacity: 1;              /* Show when saving */
}
```

```javascript
function showAutoSaveIndicator() {
  indicator.classList.add("show");
  setTimeout(() => {
    indicator.classList.remove("show");
  }, 2000); // Hide after 2 seconds
}
```

## 📊 Data Structure

### Form Data (JSON)
```json
{
  "namaPelamar": "John Doe",
  "tempatLahir": "Jakarta",
  "tglLahir": "1995-01-15",
  "pendidikan": "S1 Teknik Informatika",
  "alamatPelamar": "Jl. Contoh No. 123",
  "email": "john@example.com",
  "telepon": "081234567890",
  "kotaSurat": "Jakarta",
  "tanggalSurat": "2024-01-20",
  "namaPT": "PT Contoh Jaya",
  "posisi": "Software Engineer",
  "berkasLain": "Ijazah, Transkrip",
  "template": "formal",
  "includeCV": true,
  "includePasFoto": true,
  "includeSKCK": false,
  "sumberInfo": "LinkedIn",
  "tglInfo": "2024-01-15",
  "compressPdf": true,
  "compDpi": "150",
  "compQuality": "75",
  "useSaveDialog": false
}
```

### Signature Data (base64)
```javascript
// Draw mode:
"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."

// Upload mode:
"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
```

## 🔧 Error Handling

### Storage Full
```javascript
try {
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
} catch (e) {
  // Silent fail - storage penuh atau private mode
  // User tidak akan melihat error
}
```

### Corrupt Data
```javascript
try {
  const data = JSON.parse(raw);
  // Process data...
} catch (e) {
  // Silent fail - data korup, abaikan
  // Form akan kosong
}
```

## 🚀 Performance Optimization

### 1. Debouncing (Implicit)
- Tidak menggunakan debounce eksplisit
- localStorage.setItem() sudah cukup cepat untuk operasi ini
- Indikator visual memberikan feedback yang cukup

### 2. Lazy Loading Signature
```javascript
// Restore signature setelah 100ms
// Memberikan waktu untuk DOM ready
setTimeout(() => {
  restoreSignature();
}, 100);
```

### 3. Canvas Optimization
```javascript
// Hanya save saat drawing selesai (mouseup/touchend)
// Tidak save setiap mousemove (terlalu sering)
canvas.onmouseup = () => { 
  drawing = false; 
  saveSignature(); // Save di sini
};
```

## 🔒 Security Considerations

### 1. XSS Protection
- Tidak ada `eval()` atau `innerHTML` dengan user input
- Semua data di-escape saat render ke HTML

### 2. Data Isolation
- localStorage bersifat per-origin (domain)
- IndexedDB juga per-origin
- Data tidak bisa diakses dari domain lain
- Data tidak dikirim ke server

### 3. Private Mode
- Aplikasi tetap berfungsi di private mode
- localStorage tidak tersimpan (expected)
- IndexedDB tidak tersimpan (expected)
- Tidak ada error yang ditampilkan

### 4. File Size Limits
- IndexedDB memiliki quota management
- Browser akan meminta permission jika storage besar
- Error handling untuk storage penuh

## 📱 Browser Compatibility

### localStorage Support
- ✅ Chrome 4+
- ✅ Firefox 3.5+
- ✅ Safari 4+
- ✅ Edge (all versions)
- ✅ Opera 10.5+
- ✅ iOS Safari 3.2+
- ✅ Android Browser 2.1+

### IndexedDB Support
- ✅ Chrome 24+
- ✅ Firefox 16+
- ✅ Safari 10+
- ✅ Edge (all versions)
- ✅ Opera 15+
- ✅ iOS Safari 10+
- ✅ Android Browser 4.4+

### Canvas API Support
- ✅ Chrome 4+
- ✅ Firefox 3.6+
- ✅ Safari 3.1+
- ✅ Edge (all versions)
- ✅ Opera 9+
- ✅ iOS Safari 3.2+
- ✅ Android Browser 2.1+

## 🧪 Testing Checklist

### Manual Testing
- [ ] Isi form → Refresh → Data masih ada
- [ ] Gambar tanda tangan → Refresh → TTD masih ada
- [ ] Upload tanda tangan → Refresh → TTD masih ada
- [ ] Upload file 2MB → Refresh → File masih ada
- [ ] Upload multiple files → Refresh → Semua file masih ada
- [ ] Switch tab TTD → Refresh → Tab yang benar aktif
- [ ] Clear TTD → Refresh → TTD hilang
- [ ] Remove file → Refresh → File terhapus
- [ ] Hapus semua data → Refresh → Form & files kosong
- [ ] Private mode → Isi form → Close → Data hilang (expected)
- [ ] Indikator muncul saat save
- [ ] Indikator hilang setelah 2 detik
- [ ] File size ditampilkan dengan benar

### Edge Cases
- [ ] Storage penuh → Tidak error, tampil alert
- [ ] Data corrupt → Form kosong, tidak error
- [ ] Canvas kosong → Tidak save "data:,"
- [ ] Upload file besar (>10MB) → Berhasil atau alert
- [ ] IndexedDB tidak support → Fallback gracefully

## 🔮 Future Improvements

### 1. Export/Import Data
```javascript
// Export
function exportData() {
  const data = {
    form: localStorage.getItem(SAVE_KEY),
    signature: localStorage.getItem(SIGNATURE_KEY),
    mode: localStorage.getItem(SIGNATURE_MODE_KEY)
  };
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  saveAs(blob, 'lamarsaya-backup.json');
}

// Import
function importData(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const data = JSON.parse(e.target.result);
    localStorage.setItem(SAVE_KEY, data.form);
    localStorage.setItem(SIGNATURE_KEY, data.signature);
    localStorage.setItem(SIGNATURE_MODE_KEY, data.mode);
    location.reload();
  };
  reader.readAsText(file);
}
```

### 2. Multiple Profiles
```javascript
// Save multiple profiles
const profiles = JSON.parse(localStorage.getItem('profiles') || '[]');
profiles.push({
  name: 'Profile 1',
  data: getCurrentFormData(),
  timestamp: Date.now()
});
localStorage.setItem('profiles', JSON.stringify(profiles));
```

### 3. Cloud Sync (Optional)
```javascript
// Sync dengan backend (opsional)
async function syncToCloud() {
  const data = {
    form: localStorage.getItem(SAVE_KEY),
    signature: localStorage.getItem(SIGNATURE_KEY)
  };
  await fetch('/api/sync', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}
```

### 4. Compression
```javascript
// Compress data sebelum save (untuk hemat space)
import pako from 'pako';

function saveCompressed(key, data) {
  const compressed = pako.deflate(JSON.stringify(data), { to: 'string' });
  localStorage.setItem(key, btoa(compressed));
}

function loadCompressed(key) {
  const compressed = atob(localStorage.getItem(key));
  const data = pako.inflate(compressed, { to: 'string' });
  return JSON.parse(data);
}
```

## 📚 References

- [MDN: localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- [MDN: Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [HTML5 Storage Limits](https://www.html5rocks.com/en/tutorials/offline/quota-research/)
- [Web Storage Best Practices](https://web.dev/storage-for-the-web/)

---

**Last Updated:** 2024-01-20
