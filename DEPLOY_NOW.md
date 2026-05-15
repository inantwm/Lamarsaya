# 🚀 Deploy Sekarang - Panduan Cepat

## Langkah-Langkah Deploy ke GitHub Pages

### ✅ Prerequisites
- [x] Git sudah terinstall
- [x] GitHub account sudah ada
- [x] Repository sudah dibuat: https://github.com/inantwm/Lamarsaya

---

## 🎯 Cara Deploy (Pilih salah satu)

### Cara 1: Manual (Recommended untuk pertama kali)

#### 1. Buka Terminal/Command Prompt di folder project

**Windows:**
- Klik kanan di folder project
- Pilih "Git Bash Here" atau "Open in Terminal"

**Mac/Linux:**
- Buka Terminal
- `cd` ke folder project

#### 2. Initialize Git (jika belum)

```bash
git init
```

#### 3. Add Remote Repository

```bash
git remote add origin https://github.com/inantwm/Lamarsaya.git
```

Jika error "remote origin already exists":
```bash
git remote remove origin
git remote add origin https://github.com/inantwm/Lamarsaya.git
```

#### 4. Add All Files

```bash
git add .
```

#### 5. Commit

```bash
git commit -m "Initial commit - LamarSaya v2.0.1 with auto-save feature"
```

#### 6. Rename Branch ke Main (jika perlu)

```bash
git branch -M main
```

#### 7. Push ke GitHub

```bash
git push -u origin main
```

**Jika diminta username & password:**
- Username: `inantwm`
- Password: Gunakan **Personal Access Token** (bukan password GitHub)

**Cara buat Personal Access Token:**
1. GitHub → Settings → Developer settings
2. Personal access tokens → Tokens (classic)
3. Generate new token
4. Pilih scope: `repo` (full control)
5. Generate token
6. Copy token (simpan, tidak bisa dilihat lagi!)
7. Paste sebagai password saat git push

#### 8. Enable GitHub Pages

1. Buka: https://github.com/inantwm/Lamarsaya
2. Klik tab **Settings**
3. Scroll ke menu **Pages** (kiri)
4. Di **Source**:
   - Branch: `main`
   - Folder: `/ (root)`
5. Klik **Save**
6. Tunggu 1-2 menit
7. Refresh halaman
8. URL akan muncul: **https://inantwm.github.io/Lamarsaya/**

✅ **SELESAI!** Website Anda sudah live!

---

### Cara 2: Menggunakan Script (Untuk update selanjutnya)

#### Windows:
```bash
deploy.bat "Update: deskripsi perubahan"
```

#### Mac/Linux:
```bash
chmod +x deploy.sh
./deploy.sh "Update: deskripsi perubahan"
```

---

## 🔄 Update Website (Setelah Deploy Pertama)

Setiap kali ada perubahan:

```bash
# 1. Add changes
git add .

# 2. Commit
git commit -m "Update: deskripsi perubahan"

# 3. Push
git push origin main
```

Atau gunakan script:
```bash
# Windows
deploy.bat "Update: deskripsi perubahan"

# Mac/Linux
./deploy.sh "Update: deskripsi perubahan"
```

Website akan otomatis update dalam 1-2 menit.

---

## 🧪 Test Website

Setelah deploy, test:

1. **Buka:** https://inantwm.github.io/Lamarsaya/
2. **Test fitur:**
   - [ ] Form bisa diisi
   - [ ] Upload file bisa
   - [ ] Tanda tangan bisa
   - [ ] Download PDF bisa
   - [ ] Data tersimpan setelah refresh
   - [ ] Mobile responsive
3. **Test di browser lain:**
   - [ ] Chrome
   - [ ] Firefox
   - [ ] Safari
   - [ ] Edge
4. **Test di mobile:**
   - [ ] Android
   - [ ] iOS

---

## 🐛 Troubleshooting

### Error: "Permission denied (publickey)"

**Solusi 1: Gunakan HTTPS (Recommended)**
```bash
git remote set-url origin https://github.com/inantwm/Lamarsaya.git
```

**Solusi 2: Setup SSH Key**
```bash
# Generate SSH key
ssh-keygen -t ed25519 -C "your_email@example.com"

# Copy public key
cat ~/.ssh/id_ed25519.pub

# Add ke GitHub: Settings → SSH and GPG keys → New SSH key
```

### Error: "failed to push some refs"

```bash
# Pull first
git pull origin main --allow-unrelated-histories

# Resolve conflicts (jika ada)

# Push again
git push origin main
```

### Error: "fatal: not a git repository"

```bash
# Initialize git
git init
git remote add origin https://github.com/inantwm/Lamarsaya.git
```

### GitHub Pages tidak muncul

1. Check Settings → Pages
2. Pastikan Source = `main` branch
3. Tunggu 5-10 menit
4. Clear browser cache (Ctrl+Shift+Delete)
5. Try incognito mode
6. Check GitHub Actions (tab Actions di repo)

### Website error 404

1. Pastikan file `index.html` ada di root folder
2. Pastikan branch `main` sudah di-push
3. Pastikan GitHub Pages enabled
4. Tunggu beberapa menit
5. Clear cache dan coba lagi

---

## 📋 Checklist Deploy

### Pre-Deploy
- [ ] Semua file sudah di-save
- [ ] Test di localhost (buka index.html)
- [ ] Tidak ada error di console
- [ ] Git sudah terinstall
- [ ] Repository sudah dibuat

### Deploy
- [ ] `git init` (jika belum)
- [ ] `git remote add origin ...`
- [ ] `git add .`
- [ ] `git commit -m "..."`
- [ ] `git push -u origin main`
- [ ] Enable GitHub Pages di Settings

### Post-Deploy
- [ ] Website accessible
- [ ] All features work
- [ ] No console errors
- [ ] Mobile responsive
- [ ] Test di multiple browsers
- [ ] PWA installable

---

## 🎉 Success!

Jika semua berhasil, Anda akan melihat:

```
✅ Website live di: https://inantwm.github.io/Lamarsaya/
✅ Auto-save works
✅ File upload works
✅ PDF generation works
✅ Mobile responsive
✅ PWA installable
```

---

## 📞 Need Help?

Jika ada masalah:

1. Check error message di terminal
2. Check GitHub repository settings
3. Check browser console (F12)
4. Try incognito mode
5. Clear cache
6. Wait 5-10 minutes (GitHub Pages butuh waktu)

---

## 🔗 Useful Links

- **Repository:** https://github.com/inantwm/Lamarsaya
- **Live Site:** https://inantwm.github.io/Lamarsaya/
- **GitHub Pages Docs:** https://docs.github.com/en/pages
- **Git Docs:** https://git-scm.com/doc

---

**Good luck with your deployment!** 🚀

Jika berhasil, jangan lupa:
- Share link ke teman-teman
- Star repository di GitHub ⭐
- Update README dengan screenshot
