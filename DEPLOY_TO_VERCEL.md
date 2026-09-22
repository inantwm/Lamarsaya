# 🚀 Deploy ke Vercel - Instruksi Lengkap

## ❌ Error yang Muncul:
```
VM284:2 Uncaught ReferenceError: hermesBackend is not defined
```

**Penyebab:** File `hermes-backend-client.js` belum ter-deploy ke Vercel.

---

## ✅ Solusi - 3 Cara Deploy

### Cara 1: Manual Push Deploy (Tercepat)

1. **Trigger Vercel Deploy via Git Tag:**
```bash
cd "d:\SEMUA PROJEK\lamaran"

# Create tag
git tag v1.0.0

# Push tag
git push origin v1.0.0
```

2. **Atau Force Re-deploy:**
```bash
# Push dengan empty commit untuk trigger deploy
git commit --allow-empty -m "trigger: Force Vercel redeploy"
git push origin main
```

3. Tunggu 1-2 menit, Vercel akan auto-deploy

4. Check: https://lamarsaya.vercel.app
   - Refresh browser (Ctrl + F5)
   - Console: ketik `hermesBackend` (harus defined)

---

### Cara 2: Via Vercel Dashboard (Paling Mudah)

1. **Buka Vercel Dashboard:**
   - https://vercel.com/dashboard
   - Login dengan akun Anda

2. **Pilih Project:**
   - Cari project **"Lamarsaya"** atau **"lamaran"**
   - Klik project tersebut

3. **Check Git Connection:**
   - Tab **Settings** → **Git**
   - Pastikan connected ke: `github.com/inantwm/Lamarsaya`
   - Branch: `main`

4. **Manual Redeploy:**
   - Tab **Deployments**
   - Klik tombol **"Redeploy"** di deployment terakhir
   - Atau klik **"Deploy"** → pilih branch `main`

5. **Wait:**
   - Deploy memakan waktu ~1-2 menit
   - Status: Building → Ready

6. **Verify:**
   - Buka: https://lamarsaya.vercel.app
   - F12 → Console → ketik: `hermesBackend`
   - Harus muncul object, bukan error

---

### Cara 3: Via Vercel CLI (Advanced)

1. **Install Vercel CLI:**
```bash
npm install -g vercel
```

2. **Login:**
```bash
vercel login
```

3. **Link Project:**
```bash
cd "d:\SEMUA PROJEK\lamaran"
vercel link
```
   - Pilih scope/team
   - Pilih project "Lamarsaya"
   - Confirm

4. **Deploy:**
```bash
# Deploy to production
vercel --prod
```

5. **Output:**
```
✅ Production: https://lamarsaya.vercel.app [1m 23s]
```

6. **Verify:**
```bash
curl https://lamarsaya.vercel.app/api/health
```

---

## 🔍 Troubleshooting

### Problem 1: Repository Tidak Ter-connect ke Vercel

**Cek:**
1. Buka https://vercel.com/dashboard
2. Pilih project "Lamarsaya"
3. Settings → Git
4. Check apakah connected ke `inantwm/Lamarsaya`

**Jika tidak connected:**
1. Disconnect dulu (jika ada repo lain)
2. Connect ke GitHub repo yang benar
3. Pilih repository: `inantwm/Lamarsaya`
4. Branch: `main`
5. Save

**Vercel akan auto-deploy setiap push ke main branch**

---

### Problem 2: Vercel Deploy Gagal (Build Error)

**Check build logs:**
1. Vercel Dashboard → Deployments
2. Klik deployment yang failed
3. Lihat build logs

**Common issues:**
- Missing files
- Wrong file structure
- Syntax errors

**Fix:**
```bash
# Check locally first
cd "d:\SEMUA PROJEK\lamaran"

# Verify all files exist
ls api/
ls hermes-api.js
ls hermes-backend-client.js
ls vercel.json

# If files exist, push again
git add .
git commit -m "fix: Ensure all files are tracked"
git push origin main
```

---

### Problem 3: File Ada di GitHub tapi Tidak di Vercel

**Possible causes:**
- Vercel caching
- Wrong branch deployed
- File ignored by .vercelignore

**Fix:**
1. **Clear cache & redeploy:**
   - Vercel Dashboard → Deployments
   - Redeploy from dashboard

2. **Check .vercelignore:**
```bash
# Make sure these files are NOT in .vercelignore:
# api/
# hermes-backend-client.js
# hermes-api.js
```

3. **Force push:**
```bash
git commit --allow-empty -m "fix: Force redeploy"
git push origin main
```

---

### Problem 4: Script Loaded tapi Error CORS

**Check CORS headers di vercel.json:**
```json
{
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        {
          "key": "Access-Control-Allow-Origin",
          "value": "*"
        }
      ]
    }
  ]
}
```

**Test CORS:**
```bash
curl -H "Origin: https://lamarsaya.vercel.app" \
     -H "Access-Control-Request-Method: POST" \
     -X OPTIONS \
     https://lamarsaya.vercel.app/api/applications
```

---

## ✅ Verification Steps

### 1. Check Files di GitHub:
```bash
# Buka browser:
# https://github.com/inantwm/Lamarsaya

# Pastikan ada:
# ✓ api/health.js
# ✓ api/applications.js
# ✓ api/generate-pdf.js
# ✓ hermes-api.js
# ✓ hermes-backend-client.js
# ✓ vercel.json
```

### 2. Check Vercel Deployment:
```bash
# Open: https://vercel.com/dashboard
# Check: Latest deployment status
# Should be: ✅ Ready
```

### 3. Check Website:
```bash
# Open: https://lamarsaya.vercel.app
# F12 → Console
# Type: hermesBackend
# Expected: HermesBackendClient {apiKey: '', baseURL: '...', ...}
# NOT: ReferenceError
```

### 4. Check API:
```bash
# Health check
curl https://lamarsaya.vercel.app/api/health

# Expected:
# {"status":"ok","version":"1.0.0",...}
```

### 5. Full Test:
```javascript
// Di browser console (F12):

// 1. Check hermesAPI
console.log(hermesAPI); // Should be defined

// 2. Check hermesBackend
console.log(hermesBackend); // Should be defined

// 3. Test health
await hermesBackend.healthCheck();

// 4. Test submit (with fake data)
await hermesBackend.submitApplication({
  personal: {
    nama: "Test",
    email: "test@test.com",
    telepon: "08123"
  },
  company: {
    namaPT: "PT Test",
    posisi: "Developer"
  }
});
```

---

## 🎯 Quick Fix Checklist

- [ ] Files ada di GitHub? → Check https://github.com/inantwm/Lamarsaya
- [ ] Vercel connected ke repo? → Check Vercel Dashboard Settings
- [ ] Latest commit deployed? → Check Vercel Deployments
- [ ] Deployment success? → Check build logs
- [ ] Files accessible? → Check https://lamarsaya.vercel.app/hermes-backend-client.js
- [ ] Scripts loaded? → Check browser console: `hermesBackend`
- [ ] API working? → Test: `curl https://lamarsaya.vercel.app/api/health`

---

## 🚀 After Deploy Success

```javascript
// Test di browser console:

// 1. Health check
await hermesBackend.healthCheck();
// ✅ { status: "ok", version: "1.0.0" }

// 2. Fill form
hermesAPI.fillAllData({
  personal: {
    nama: "Budi Santoso",
    email: "budi@email.com",
    telepon: "081234567890"
  },
  company: {
    namaPT: "PT Maju Jaya",
    posisi: "Software Engineer"
  }
});

// 3. Submit to backend
const result = await hermesBackend.submitApplication();
console.log(result);
// ✅ { success: true, data: { applicationId: "...", pdfUrl: "..." } }
```

---

## 📞 Need Help?

Jika masih error setelah deploy:
1. Screenshot error message
2. Check Vercel deployment logs
3. Share logs untuk debugging

---

**Happy Deploying!** 🎉
