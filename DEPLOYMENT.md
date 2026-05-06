# Deployment Guide - GitHub Pages

## 🚀 Quick Deploy

### Prerequisites
- Git installed
- GitHub account
- Repository: https://github.com/inantwm/Lamarsaya

---

## 📦 Step-by-Step Deployment

### 1. Initialize Git (Jika belum)

```bash
# Di folder project
git init
```

### 2. Add Remote Repository

```bash
git remote add origin https://github.com/inantwm/Lamarsaya.git
```

### 3. Add All Files

```bash
git add .
```

### 4. Commit

```bash
git commit -m "Initial commit - LamarSaya v2.0.1"
```

### 5. Push to GitHub

```bash
# Push ke branch main
git push -u origin main
```

Jika error "branch main doesn't exist", gunakan:
```bash
git branch -M main
git push -u origin main
```

### 6. Enable GitHub Pages

1. Buka repository: https://github.com/inantwm/Lamarsaya
2. Klik **Settings** (tab paling kanan)
3. Scroll ke **Pages** (menu kiri)
4. Di **Source**, pilih:
   - Branch: `main`
   - Folder: `/ (root)`
5. Klik **Save**
6. Tunggu 1-2 menit
7. Refresh halaman
8. URL akan muncul: `https://inantwm.github.io/Lamarsaya/`

---

## 🔄 Update Deployment

Setiap kali ada perubahan:

```bash
# 1. Add changes
git add .

# 2. Commit with message
git commit -m "Update: deskripsi perubahan"

# 3. Push to GitHub
git push origin main
```

GitHub Pages akan otomatis update dalam 1-2 menit.

---

## 🛠️ Troubleshooting

### Error: "remote origin already exists"

```bash
# Remove existing remote
git remote remove origin

# Add again
git remote add origin https://github.com/inantwm/Lamarsaya.git
```

### Error: "failed to push some refs"

```bash
# Pull first
git pull origin main --allow-unrelated-histories

# Then push
git push origin main
```

### Error: "Permission denied"

```bash
# Setup SSH key atau gunakan Personal Access Token
# GitHub Settings → Developer settings → Personal access tokens
# Generate token, copy, dan gunakan sebagai password
```

### GitHub Pages tidak muncul

1. Check Settings → Pages
2. Pastikan Source = main branch
3. Tunggu 5-10 menit
4. Clear browser cache
5. Coba akses: https://inantwm.github.io/Lamarsaya/

---

## 📁 File Structure

```
Lamarsaya/
├── index.html          # Main HTML
├── script.js           # Main JavaScript
├── style.css           # Main CSS
├── sw.js              # Service Worker (PWA)
├── manifest.json      # PWA Manifest
├── icon-192.png       # PWA Icon
├── icon-512.png       # PWA Icon
├── README.md          # Documentation
├── TECHNICAL.md       # Technical docs
├── TROUBLESHOOTING.md # Troubleshooting guide
├── DEBUG_GUIDE.md     # Debug guide
├── FIX_NOTES.md       # Bug fix notes
├── CHANGELOG.md       # Version history
├── DEPLOYMENT.md      # This file
└── .gitignore         # Git ignore rules
```

---

## 🌐 Custom Domain (Optional)

Jika ingin menggunakan domain sendiri:

### 1. Buat file CNAME

```bash
echo "yourdomain.com" > CNAME
git add CNAME
git commit -m "Add custom domain"
git push origin main
```

### 2. Setup DNS

Di DNS provider Anda, tambahkan:

**A Records:**
```
185.199.108.153
185.199.109.153
185.199.110.153
185.199.111.153
```

**CNAME Record:**
```
www.yourdomain.com → inantwm.github.io
```

### 3. Enable HTTPS

1. GitHub Settings → Pages
2. Check "Enforce HTTPS"
3. Tunggu SSL certificate provisioning (beberapa menit)

---

## 📊 Analytics (Optional)

### Google Analytics

1. Buat property di Google Analytics
2. Copy tracking ID
3. Tambahkan di `index.html` sebelum `</head>`:

```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

---

## 🔒 Security

### HTTPS
- ✅ GitHub Pages otomatis menggunakan HTTPS
- ✅ SSL certificate gratis dari Let's Encrypt

### Content Security Policy (Optional)

Tambahkan di `index.html` di dalam `<head>`:

```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; 
               style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; 
               font-src 'self' https://fonts.gstatic.com; 
               img-src 'self' data:;">
```

---

## 📈 Performance

### Lighthouse Score Target
- Performance: > 90
- Accessibility: > 90
- Best Practices: > 90
- SEO: > 90
- PWA: ✅

### Optimization Tips
1. ✅ Minify CSS/JS (optional)
2. ✅ Compress images
3. ✅ Enable PWA
4. ✅ Use CDN for libraries
5. ✅ Lazy load images

---

## 🎯 Post-Deployment Checklist

- [ ] Website accessible di https://inantwm.github.io/Lamarsaya/
- [ ] All pages load correctly
- [ ] Forms work properly
- [ ] File upload works
- [ ] PDF generation works
- [ ] PWA installable
- [ ] Mobile responsive
- [ ] IndexedDB works
- [ ] localStorage works
- [ ] No console errors
- [ ] Test di multiple browsers (Chrome, Firefox, Safari, Edge)
- [ ] Test di mobile devices

---

## 📞 Support

Jika ada masalah deployment:

1. Check GitHub Actions (jika ada)
2. Check repository Settings → Pages
3. Check browser console untuk errors
4. Clear browser cache
5. Try incognito mode
6. Check GitHub Status: https://www.githubstatus.com/

---

## 🔄 Version Control Best Practices

### Commit Messages
```bash
# Good commit messages:
git commit -m "feat: Add file upload feature"
git commit -m "fix: Fix IndexedDB transaction error"
git commit -m "docs: Update README with deployment guide"
git commit -m "style: Improve mobile responsive design"
git commit -m "refactor: Optimize file processing"
```

### Branching (Optional)
```bash
# Create feature branch
git checkout -b feature/new-feature

# Work on feature...
git add .
git commit -m "feat: Add new feature"

# Merge to main
git checkout main
git merge feature/new-feature
git push origin main
```

---

## 📝 Maintenance

### Regular Updates
```bash
# Pull latest changes
git pull origin main

# Make changes...

# Commit and push
git add .
git commit -m "Update: description"
git push origin main
```

### Backup
```bash
# Clone to another location
git clone https://github.com/inantwm/Lamarsaya.git backup-folder

# Or download ZIP from GitHub
```

---

**Deployment Date:** 2024-01-20  
**Version:** 2.0.1  
**Status:** ✅ Production Ready
