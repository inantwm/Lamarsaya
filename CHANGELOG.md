# Changelog

All notable changes to LamarSaya will be documented in this file.

## [2.0.3] - 2024-01-20 - Attachment Count Toggle

### ✨ New Feature

#### Added
- **Toggle Jumlah Lampiran** 
  - Checkbox untuk menampilkan/menyembunyikan jumlah lampiran di header surat
  - Default: Aktif (tampilkan jumlah)
  - Tersimpan otomatis di localStorage

#### Use Case
User bisa memilih apakah ingin menampilkan "Lampiran : 3 Berkas" di header surat atau tidak.

**Contoh:**
- ✅ Aktif: "Lampiran : 3 Berkas" muncul
- ❌ Nonaktif: Tidak ada tulisan lampiran

#### Location
- Form: Detail Perusahaan & TTD section
- Posisi: Setelah Kota Surat & Tanggal Surat

#### Technical
```javascript
const showLampiranCount = document.getElementById("showLampiranCount").checked;

// Preview
${showLampiranCount && lampiran.length > 0 ? `<p>Lampiran : ${lampiran.length} Berkas</p>` : ''}

// PDF
if (showLampiranCount && lampiran.length > 0) { 
  doc.text(`Lampiran : ${lampiran.length} Berkas`, margin, y + 6); 
}
```

---

## [2.0.2] - 2024-01-20 - Mobile Navigation Fix

### 🎯 Mobile UX Improvement

#### Fixed
- **Navigation Stuck on Mobile** 🐛→✅
  - Tabs terpotong di layar kecil
  - User tidak bisa akses semua tab
  - Poor mobile experience

#### Added
- **Horizontal Scrollable Tabs**
  - Swipe kiri/kanan untuk scroll
  - Auto-center tab aktif saat diklik
  - Smooth scroll animation
  - Visual gradient hint di kanan

#### Changed
- Navigation layout dari centered ke scrollable
- Added wrapper div untuk better control
- Hide scrollbar untuk cleaner look

#### Technical Details
```css
/* Mobile: Scrollable */
.main-tabs-container {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

/* Desktop: Centered */
@media (min-width: 768px) {
  .main-tabs-wrapper {
    justify-content: center;
  }
}
```

#### Impact
- ✅ All tabs accessible on mobile
- ✅ Better UX dengan swipe gesture
- ✅ Visual hint untuk scroll
- ✅ Desktop layout unchanged

---

## [2.0.1] - 2024-01-20 - CRITICAL FIX

### 🔥 Critical Bug Fix: TransactionInactiveError

#### Fixed
- **File Storage Not Working** 🐛→✅
  - Files appeared to save but were actually lost
  - Error: "TransactionInactiveError: The transaction has finished"
  - Root cause: Async operations inside IndexedDB transaction
  - **Solution:** Process files BEFORE creating transaction

#### Technical Details
**Problem:**
```javascript
// Old code (BROKEN):
const transaction = db.transaction(...);
for (const file of files) {
  const data = await file.arrayBuffer(); // Transaction closes here!
  store.add(data); // Error: Transaction inactive
}
```

**Solution:**
```javascript
// New code (FIXED):
// Step 1: Process all files first
const processedFiles = [];
for (const file of files) {
  const data = await file.arrayBuffer(); // OK, no transaction yet
  processedFiles.push(data);
}

// Step 2: Create transaction and add synchronously
const transaction = db.transaction(...);
for (const data of processedFiles) {
  store.add(data); // Synchronous, no await!
}
```

#### Impact
- ✅ Files now save correctly to IndexedDB
- ✅ Files persist after page refresh
- ✅ Verification confirms files are in database
- ✅ Works with files from 100 KB to 5 MB+

#### Testing
```
Before: ❌ Verification: 0 files in database
After:  ✅ Verification: 1 files in database
```

---

## [2.0.0] - 2024-01-20

### 🎉 Major Update: IndexedDB File Storage

#### Added
- **IndexedDB Integration** untuk penyimpanan file lampiran
  - File sekarang tersimpan otomatis di browser
  - Kapasitas hingga ratusan MB atau GB
  - File otomatis dimuat kembali saat aplikasi dibuka
  - Tidak perlu memilih ulang file setiap kali

- **File Size Display** 
  - Tampilan ukuran file di file list
  - Format otomatis (Bytes, KB, MB, GB)
  - Membantu user memantau penggunaan storage

- **Enhanced Auto-Save Indicator**
  - Indikator muncul saat file disimpan
  - Visual feedback yang lebih baik
  - Animasi smooth fade in/out

- **Storage Info in Settings**
  - Informasi kapasitas localStorage dan IndexedDB
  - Rekomendasi ukuran file
  - Penjelasan tentang penyimpanan data

#### Changed
- **File Management**
  - File sekarang disimpan di IndexedDB (sebelumnya tidak tersimpan)
  - Remove file juga otomatis update IndexedDB
  - Clear all data sekarang juga menghapus file dari IndexedDB

- **Documentation**
  - Update README.md dengan info IndexedDB
  - Update TECHNICAL.md dengan implementasi IndexedDB
  - Tambah penjelasan kapasitas storage yang lebih detail

#### Fixed
- **File Persistence Issue**
  - ✅ File 2MB+ sekarang bisa tersimpan
  - ✅ File tidak hilang setelah refresh
  - ✅ Multiple files bisa tersimpan sekaligus

---

## [1.0.0] - 2024-01-19

### 🚀 Initial Release: Auto-Save Feature

#### Added
- **Auto-Save Form Data**
  - Semua field form tersimpan otomatis di localStorage
  - Data restore otomatis saat page load
  - Tidak perlu klik tombol save

- **Auto-Save Signature**
  - Tanda tangan gambar (canvas) tersimpan otomatis
  - Tanda tangan upload (foto) tersimpan otomatis
  - Mode signature (draw/upload) tersimpan

- **Visual Indicator**
  - Indikator "💾 Tersimpan otomatis" di header form
  - Muncul setiap kali data disimpan
  - Hilang otomatis setelah 2 detik

- **Settings Page Enhancement**
  - Info card tentang auto-save
  - Tombol "Hapus Semua Data Tersimpan"
  - Konfirmasi sebelum hapus data

- **Documentation**
  - README.md - Panduan lengkap untuk user
  - TECHNICAL.md - Dokumentasi teknis untuk developer
  - FAQ section untuk pertanyaan umum

#### Technical Details
- localStorage untuk data form & signature
- Event listeners untuk auto-save (input, change)
- Debouncing implicit (localStorage sudah cukup cepat)
- Error handling untuk storage penuh
- Private mode support (graceful degradation)

---

## Storage Comparison

### Version 1.0.0
- ✅ Form data: localStorage (~10 MB)
- ✅ Signature: localStorage (base64)
- ❌ Files: Tidak tersimpan

### Version 2.0.0
- ✅ Form data: localStorage (~10 MB)
- ✅ Signature: localStorage (base64)
- ✅ Files: **IndexedDB (hingga ratusan MB/GB)** 🎉

---

## Browser Support

### Minimum Requirements
- **localStorage**: Chrome 4+, Firefox 3.5+, Safari 4+
- **IndexedDB**: Chrome 24+, Firefox 16+, Safari 10+
- **Canvas API**: Chrome 4+, Firefox 3.6+, Safari 3.1+

### Recommended Browsers
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

---

## Migration Guide

### From 1.0.0 to 2.0.0

**No action required!** Update ini backward compatible:

1. **Existing data tetap aman**
   - Form data di localStorage tetap ada
   - Signature tetap ada
   - Tidak ada data yang hilang

2. **New feature otomatis aktif**
   - File yang dipilih sekarang otomatis tersimpan
   - Tidak perlu konfigurasi tambahan

3. **Clear cache**
   - Jika Anda clear cache, IndexedDB biasanya tetap ada
   - Kecuali pilih "Clear all site data"

---

## Known Issues

### Version 2.0.0
- File sangat besar (>50MB) mungkin lambat saat save/load
- Safari iOS mungkin meminta permission untuk storage besar
- Private mode tidak menyimpan data (expected behavior)

### Workarounds
- Kompres file PDF sebelum upload
- Gunakan foto dengan resolusi wajar
- Hapus file lama yang tidak digunakan

---

## Roadmap

### Version 2.1.0 (Planned)
- [ ] Export/Import data (backup & restore)
- [ ] Multiple profiles support
- [ ] Storage usage indicator
- [ ] Compress files before save

### Version 3.0.0 (Future)
- [ ] Cloud sync (optional)
- [ ] Collaborative editing
- [ ] Template marketplace
- [ ] AI-powered suggestions

---

## Credits

**Developer**: LamarSaya Team  
**License**: All rights reserved  
**Contact**: [Your contact info]

---

**Last Updated**: 2024-01-20
