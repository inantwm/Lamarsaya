# ⚡ Quick Deploy Guide

## 🎯 Langkah Cepat (3 Menit)

### 1️⃣ Buat Repository GitHub
```
1. Buka https://github.com/new
2. Nama repository: lamaran-app (atau nama lain)
3. Pilih: Public
4. JANGAN centang "Initialize with README"
5. Klik "Create repository"
```

### 2️⃣ Hubungkan dengan GitHub
Ganti `USERNAME` dan `REPO_NAME` dengan milik Anda:

```bash
git remote add origin https://github.com/USERNAME/REPO_NAME.git
git push -u origin main
```

**Contoh:**
```bash
git remote add origin https://github.com/anantwm/lamaran-app.git
git push -u origin main
```

### 3️⃣ Aktifkan GitHub Pages
```
1. Buka repository di GitHub
2. Settings → Pages
3. Source: Branch "main", folder "/ (root)"
4. Save
```

### 4️⃣ Akses Website
Tunggu 2-3 menit, lalu buka:
```
https://USERNAME.github.io/REPO_NAME/
```

---

## 🔄 Update Selanjutnya

Gunakan script otomatis:
```bash
deploy.bat
```

Atau manual:
```bash
git add .
git commit -m "Pesan perubahan"
git push
```

---

## ✅ Status Saat Ini

- ✅ Git repository sudah diinisialisasi
- ✅ Branch: `main`
- ✅ Commit terakhir: "Fix: Perbaiki file corrupt pada fitur Dialog Simpan"
- ⏳ Menunggu: Konfigurasi remote GitHub

---

## 📚 Dokumentasi Lengkap

Lihat `DEPLOY_INSTRUCTIONS.md` untuk panduan detail dan troubleshooting.
