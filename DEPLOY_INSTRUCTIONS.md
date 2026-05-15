# 🚀 Instruksi Deploy ke GitHub Pages

## Langkah 1: Buat Repository di GitHub

1. Buka [GitHub](https://github.com) dan login
2. Klik tombol **"+"** di pojok kanan atas → **"New repository"**
3. Isi nama repository (contoh: `lamaran-app`)
4. Pilih **Public** (untuk GitHub Pages gratis)
5. **JANGAN** centang "Initialize this repository with a README"
6. Klik **"Create repository"**

## Langkah 2: Push ke GitHub

Setelah repository dibuat, jalankan perintah berikut di terminal:

```bash
# Tambahkan remote repository (ganti USERNAME dan REPO_NAME)
git remote add origin https://github.com/USERNAME/REPO_NAME.git

# Push ke GitHub
git push -u origin main
```

**Contoh:**
```bash
git remote add origin https://github.com/anantwm/lamaran-app.git
git push -u origin main
```

## Langkah 3: Aktifkan GitHub Pages

1. Buka repository di GitHub
2. Klik tab **"Settings"**
3. Scroll ke bawah, klik **"Pages"** di sidebar kiri
4. Di bagian **"Source"**, pilih:
   - Branch: **main**
   - Folder: **/ (root)**
5. Klik **"Save"**
6. Tunggu beberapa menit, website akan tersedia di:
   ```
   https://USERNAME.github.io/REPO_NAME/
   ```

## Langkah 4: Update di Masa Depan

Setiap kali ada perubahan:

```bash
git add .
git commit -m "Deskripsi perubahan"
git push
```

GitHub Pages akan otomatis update dalam 1-2 menit.

---

## ✅ Commit Terbaru

**Fix: Perbaiki file corrupt pada fitur Dialog Simpan**
- Mengkonversi blob ke ArrayBuffer sebelum menulis file
- Mengatasi masalah file PDF corrupt saat menggunakan showSaveFilePicker API

---

## 🔧 Troubleshooting

### Jika push gagal karena authentication:
1. Gunakan **Personal Access Token** sebagai password
2. Buat token di: Settings → Developer settings → Personal access tokens → Tokens (classic)
3. Pilih scope: `repo` (full control)
4. Copy token dan gunakan sebagai password saat push

### Jika website tidak muncul:
1. Pastikan file `index.html` ada di root folder
2. Tunggu 5-10 menit setelah push pertama
3. Cek di Settings → Pages apakah ada error message
4. Clear cache browser atau coba incognito mode

---

## 📝 Catatan

- Repository ini sudah di-init dengan git
- Branch utama: `main`
- Semua file sudah di-commit
- Siap untuk di-push ke GitHub!
