# LamarSaya - Generator Surat Lamaran Modern

[![Live Demo](https://img.shields.io/badge/demo-live-success)](https://inantwm.github.io/Lamarsaya/)
[![GitHub](https://img.shields.io/badge/github-repo-blue)](https://github.com/inantwm/Lamarsaya)
[![License](https://img.shields.io/badge/license-All%20Rights%20Reserved-red)]()

Aplikasi web untuk membuat surat lamaran kerja profesional dengan mudah dan cepat.

🔗 **Live Demo:** [https://inantwm.github.io/Lamarsaya/](https://inantwm.github.io/Lamarsaya/)

---

## ✨ Fitur Utama

### 🔄 Penyimpanan Otomatis (Auto-Save)
- **Semua data form tersimpan otomatis** di browser Anda menggunakan localStorage
- **Tanda tangan digital** (baik gambar maupun upload) juga tersimpan otomatis
- **File lampiran tersimpan** di IndexedDB dengan kapasitas hingga ratusan MB
- Data tetap ada meskipun Anda:
  - Menutup tab browser
  - Menutup browser sepenuhnya
  - Restart komputer
- **Tidak perlu login** atau koneksi internet untuk menyimpan data
- Indikator visual "💾 Tersimpan otomatis" muncul setiap kali data disimpan

### 📝 Fitur Lainnya
- **Multiple template** surat lamaran (Formal, Operator, Fresh Graduate, dll)
- **Tanda tangan digital** dengan 2 metode:
  - Gambar langsung di canvas
  - Upload foto tanda tangan
- **Preview real-time** surat lamaran
- **Lampiran berkas** (PDF, gambar) dengan urutan yang bisa diatur
- **Kompres PDF** otomatis untuk menghemat ukuran file
- **Template email** lamaran yang siap pakai
- **PWA (Progressive Web App)** - bisa diinstall di perangkat

## 🔒 Privasi & Keamanan

### Data Disimpan di Mana?
- **Semua data disimpan HANYA di browser Anda**
  - localStorage: Data form & tanda tangan
  - IndexedDB: File lampiran (PDF, gambar)
- **TIDAK ada data yang dikirim ke server**
- **TIDAK ada database online**
- Data hanya bisa diakses dari browser yang sama di perangkat yang sama

### Apa yang Tersimpan?
1. **Data pribadi** (nama, alamat, email, telepon, dll)
2. **Data perusahaan** (nama PT, posisi, dll)
3. **Tanda tangan digital** (dalam format base64)
4. **File lampiran** (CV, foto, ijazah, dll) - tersimpan di IndexedDB
5. **Pengaturan** (template, kompresi, dll)

### Cara Menghapus Data
1. Buka tab **"Pengaturan"**
2. Scroll ke bawah
3. Klik tombol **"🗑️ Hapus Semua Data Tersimpan"**
4. Konfirmasi penghapusan

## 📱 Cara Menggunakan

### 1. Isi Data Pribadi
- Masukkan nama, tempat/tanggal lahir, pendidikan, alamat, email, dan nomor HP
- Data akan **tersimpan otomatis** saat Anda mengetik

### 2. Isi Data Perusahaan
- Masukkan nama perusahaan dan posisi yang dilamar
- Pilih kota dan tanggal surat

### 3. Buat Tanda Tangan Digital
**Metode 1: Gambar Langsung**
- Klik tab "Gambar"
- Gambar tanda tangan Anda di area canvas
- Tanda tangan akan **tersimpan otomatis**

**Metode 2: Upload Foto**
- Klik tab "Upload Foto"
- Pilih file foto tanda tangan (idealnya PNG dengan background transparan)
- Foto akan **tersimpan otomatis**

### 4. Pilih Template & Lampiran
- Pilih gaya bahasa surat (Formal, Operator, dll)
- Centang lampiran yang akan disertakan (CV, Pas Foto, SKCK, dll)
- Tambahkan berkas pendukung (PDF/gambar)

### 5. Download PDF
- Klik tombol **"Preview"** untuk melihat hasil
- Klik tombol **"Download PDF"** untuk mengunduh
- Pilih lokasi penyimpanan (jika fitur dialog aktif)

### 6. Kirim Email (Opsional)
- Buka tab **"Isi Email"**
- Pilih template email yang sesuai
- Klik **"Salin Teks"** untuk copy ke clipboard
- Atau klik **"Kirim Email"** untuk membuka aplikasi email

## 🛠️ Teknologi yang Digunakan

- **HTML5** - Struktur aplikasi
- **CSS3** - Styling modern dengan custom properties
- **JavaScript (Vanilla)** - Logika aplikasi tanpa framework
- **localStorage API** - Penyimpanan data form & tanda tangan
- **IndexedDB API** - Penyimpanan file lampiran (hingga ratusan MB)
- **Canvas API** - Tanda tangan digital
- **jsPDF** - Generate PDF
- **pdf-lib** - Merge PDF dan gambar
- **FileSaver.js** - Download file
- **Service Worker** - PWA support

## 💾 Kapasitas Penyimpanan

### localStorage (Data Form & Tanda Tangan)
- Kapasitas: **5-10 MB** per domain (tergantung browser)
- Chrome/Edge: ~10 MB
- Firefox: ~10 MB
- Safari: ~5 MB

### IndexedDB (File Lampiran)
- Kapasitas: **Hingga ratusan MB atau bahkan GB** (tergantung storage tersedia)
- Chrome: Hingga 60% dari disk space tersedia
- Firefox: Hingga 50% dari disk space tersedia
- Safari: Hingga 1 GB (dengan prompt)
- Edge: Hingga 60% dari disk space tersedia

### Rekomendasi Ukuran File
- **File per item**: Maksimal 10 MB (untuk performa optimal)
- **Total file**: Bisa hingga ratusan MB
- **Format yang didukung**: PDF, JPG, JPEG, PNG

**Tips:**
- Kompres file PDF sebelum upload untuk menghemat space
- Gunakan foto dengan resolusi wajar (tidak perlu 4K)
- Hapus file lama yang sudah tidak digunakan

## ❓ FAQ

### Q: Apakah data saya aman?
**A:** Ya, sangat aman. Data hanya disimpan di browser Anda dan tidak pernah dikirim ke server manapun.

### Q: Apakah bisa diakses dari perangkat lain?
**A:** Tidak. Data tersimpan di browser lokal, jadi hanya bisa diakses dari browser yang sama di perangkat yang sama.

### Q: Bagaimana jika saya clear cache browser?
**A:** Data localStorage akan terhapus, tapi IndexedDB biasanya tetap ada kecuali Anda pilih "Clear all data" atau "Clear site data". Pastikan backup data penting sebelum clear cache.

### Q: Apakah bisa digunakan offline?
**A:** Ya, setelah pertama kali dibuka, aplikasi bisa digunakan offline (PWA). Namun, library eksternal (jsPDF, pdf-lib) memerlukan koneksi internet saat pertama kali load.

### Q: Bagaimana cara backup data?
**A:** Saat ini belum ada fitur export/import. Anda bisa:
1. Screenshot form yang sudah diisi
2. Atau simpan PDF hasil download sebagai backup

### Q: Kenapa file yang dipilih tidak tersimpan?
**A:** ~~File yang dipilih (lampiran) **tidak tersimpan** di localStorage karena ukurannya terlalu besar.~~ **UPDATE:** File sekarang **tersimpan otomatis** di IndexedDB dengan kapasitas hingga ratusan MB! File akan otomatis dimuat kembali saat Anda membuka aplikasi.

## 🚀 Instalasi (PWA)

### Android/iOS:
1. Buka aplikasi di browser
2. Tap menu (⋮) > "Add to Home Screen"
3. Aplikasi akan muncul seperti aplikasi native

### Desktop (Chrome/Edge):
1. Buka aplikasi di browser
2. Klik ikon install (⊕) di address bar
3. Atau menu (⋮) > "Install LamarSaya"

## 📄 Lisensi

© 2024 LamarSaya. All rights reserved.

## 🤝 Kontribusi

Aplikasi ini dibuat untuk memudahkan pencari kerja dalam membuat surat lamaran profesional. Jika ada saran atau masukan, silakan hubungi developer.

---

**Dibuat dengan ❤️ untuk membantu pencari kerja Indonesia**

---

## 📸 Screenshot

### Desktop
![Buat Surat](screenshots/lamarsaya-buat-surat.png)
![Preview & Berkas](screenshots/lamarsaya-preview-berkas.png)
![Isi Email](screenshots/lamarsaya-isi-email.png)
![Pengaturan](screenshots/lamarsaya-pengaturan.png)

### Mobile
![Mobile Buat Surat](screenshots/lamarsaya-mobile-buat-surat.png)
![Mobile Preview & Berkas](screenshots/lamarsaya-mobile-preview-berkas.png)
![Mobile Isi Email](screenshots/lamarsaya-mobile-isi-email.png)
![Mobile Pengaturan](screenshots/lamarsaya-mobile-pengaturan.png)
