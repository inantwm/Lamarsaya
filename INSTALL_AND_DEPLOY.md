# 🚀 Install Node.js & Deploy ke Vercel - Panduan Lengkap

## Step 1: Install Node.js

### Download Node.js:
1. Buka browser
2. Kunjungi: https://nodejs.org/
3. Download versi **LTS** (Long Term Support) - yang direkomendasikan
4. File: `node-v20.x.x-x64.msi` (sekitar 30-40 MB)

### Install Node.js:
1. Double-click file installer `.msi` yang sudah didownload
2. Klik **Next** → **Accept** → **Next** → **Next**
3. **PENTING:** Centang opsi **"Add to PATH"**
4. Klik **Install**
5. Tunggu hingga selesai (~2-3 menit)
6. Klik **Finish**

### Verify Installation:
Buka **Command Prompt** atau **PowerShell** baru, ketik:
```bash
node --version
# Harus muncul: v20.x.x

npm --version
# Harus muncul: 10.x.x
```

**❗ PENTING:** Tutup dan buka ulang PowerShell/CMD setelah install!

---

## Step 2: Install Vercel CLI

Setelah Node.js terinstall, jalankan:

```bash
npm install -g vercel
```

Tunggu hingga selesai (~1-2 menit)

### Verify:
```bash
vercel --version
# Harus muncul: Vercel CLI 33.x.x
```

---

## Step 3: Login ke Vercel

```bash
vercel login
```

**Akan muncul pilihan:**
```
? Log in to Vercel
❯ Continue with GitHub
  Continue with GitLab  
  Continue with Bitbucket
  Continue with Email
```

**Pilih:** `Continue with GitHub` (tekan Enter)

Browser akan terbuka → Klik **"Authorize Vercel"**

Setelah authorized, kembali ke terminal:
```
✅ Success! You are now logged in.
```

---

## Step 4: Navigate ke Project

```bash
cd "d:\SEMUA PROJEK\lamaran"
```

---

## Step 5: Deploy!

```bash
vercel --prod
```

**Akan muncul pertanyaan:**

### Question 1:
```
? Set up and deploy "d:\SEMUA PROJEK\lamaran"? [Y/n]
```
**Jawab:** `Y` (tekan Enter)

### Question 2:
```
? Which scope do you want to deploy to?
```
**Jawab:** Pilih username/organization Anda (biasanya yang pertama)

### Question 3:
```
? Link to existing project? [y/N]
```
**Jawab:** `Y` (jika project sudah ada) atau `N` (jika baru)

### Question 4 (jika jawab Y):
```
? What's the name of your existing project?
```
**Jawab:** `Lamarsaya` atau nama project Anda

### Question 5:
```
? In which directory is your code located?
```
**Jawab:** `.` (titik, artinya current directory) → Enter

---

## Step 6: Tunggu Deploy

Output akan seperti ini:
```
🔍  Inspect: https://vercel.com/your-username/lamarsaya/xxx [1s]
✅  Production: https://lamarsaya.vercel.app [1m 23s]
```

**Deploy selesai!** 🎉

---

## Step 7: Verify Deploy

### Check di Browser:
1. Buka: https://lamarsaya.vercel.app
2. Tekan **Ctrl + F5** (hard refresh)
3. Buka Console (F12)
4. Ketik: `hermesBackend`
5. **Harus muncul:** `HermesBackendClient {apiKey: '', baseURL: '...', ...}`
6. **BUKAN:** `ReferenceError: hermesBackend is not defined`

### Test Backend:
```javascript
// Di console:
await hermesBackend.healthCheck()

// Expected output:
// {
//   status: "ok",
//   version: "1.0.0",
//   timestamp: "2024-01-20...",
//   services: {...}
// }
```

### Test Submit:
```javascript
hermesAPI.fillAllData({
  personal: {
    nama: "Test User",
    email: "test@email.com",
    telepon: "08123456789"
  },
  company: {
    namaPT: "PT Test",
    posisi: "Developer"
  }
});

const result = await hermesBackend.submitApplication();
console.log(result);
```

---

## 🔧 Troubleshooting

### Error: "node is not recognized"
**Fix:** Node.js belum terinstall atau PATH belum di-set.
- Re-install Node.js dengan centang "Add to PATH"
- Tutup dan buka ulang PowerShell

### Error: "vercel is not recognized"
**Fix:** Vercel CLI belum terinstall atau PATH belum di-set.
```bash
npm install -g vercel
```
Tutup dan buka ulang PowerShell

### Error: "Permission denied"
**Fix:** Jalankan PowerShell sebagai Administrator
- Klik kanan PowerShell → Run as Administrator
- Jalankan ulang command

### Deploy stuck atau lambat
**Fix:** 
- Check koneksi internet
- Tunggu beberapa menit
- Jika timeout, coba lagi: `vercel --prod`

### Error: "No existing project found"
**Fix:** Create new project
- Jawab `N` untuk "Link to existing project"
- Beri nama baru untuk project

---

## 📋 Quick Reference

### Deploy Commands:
```bash
# Deploy to production
vercel --prod

# Deploy to preview (testing)
vercel

# Check deployment status
vercel ls

# Remove deployment
vercel remove [deployment-url]
```

### Useful Commands:
```bash
# Check Vercel CLI version
vercel --version

# Logout
vercel logout

# Help
vercel --help
```

---

## ✅ Success Checklist

- [ ] Node.js installed (v20+)
- [ ] npm installed (v10+)
- [ ] Vercel CLI installed
- [ ] Logged in to Vercel
- [ ] Project deployed
- [ ] Website accessible: https://lamarsaya.vercel.app
- [ ] `hermesBackend` defined in console
- [ ] Backend health check working
- [ ] API endpoints working

---

## 🎉 Done!

Setelah semua langkah di atas, website Anda akan:
- ✅ Ter-deploy di Vercel
- ✅ Semua file ter-upload (termasuk hermes-backend-client.js)
- ✅ API endpoints aktif
- ✅ hermesBackend ready to use!

---

**Total waktu:** ~10-15 menit (termasuk download & install Node.js)

**Questions?** Ikuti langkah demi langkah di atas. Setiap error ada solusinya di bagian Troubleshooting.

**Happy Deploying!** 🚀
