# 🔧 QUICK FIX - hermesBackend Error

## Problem:
`hermesBackend is not defined` karena file tidak ter-deploy ke Vercel.

---

## ✅ SOLUSI TERCEPAT (5 Menit)

### Cara 1: Deploy via Vercel CLI (RECOMMENDED)

```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Login
vercel login

# 3. Navigate to project
cd "d:\SEMUA PROJEK\lamaran"

# 4. Deploy
vercel --prod

# 5. Tunggu selesai
# Output: ✅ Production: https://lamarsaya.vercel.app
```

**Test setelah deploy:**
```javascript
// Buka: https://lamarsaya.vercel.app
// Console: hermesBackend.healthCheck()
```

---

### Cara 2: Check & Fix Vercel Git Connection

**Kemungkinan masalah:** Vercel terhubung ke repository LAMA atau FORK.

**Langkah:**

1. **Buka Vercel Dashboard:**
   https://vercel.com/dashboard

2. **Pilih project "lamarsaya" atau "Lamarsaya"**

3. **Tab Settings → Git**

4. **Check current repository:**
   - Apakah mengarah ke: `github.com/inantwm/Lamarsaya`?
   - Atau ke repository lain?

5. **Jika SALAH repository:**
   - Klik **"Disconnect"**
   - Klik **"Connect Git Repository"**
   - Pilih: `inantwm/Lamarsaya`
   - Branch: `main`
   - Save

6. **Trigger redeploy:**
   - Tab "Deployments"
   - Klik "Redeploy"

---

### Cara 3: Temporary Fix (Load dari CDN)

**Sementara menunggu deploy, gunakan ini:**

1. Buka https://lamarsaya.vercel.app
2. F12 → Console
3. Paste kode ini:

```javascript
// Load hermes-backend-client.js dari GitHub raw
const script = document.createElement('script');
script.src = 'https://raw.githubusercontent.com/inantwm/Lamarsaya/main/hermes-backend-client.js';
document.body.appendChild(script);

// Tunggu 2 detik
await new Promise(r => setTimeout(r, 2000));

// Test
await hermesBackend.healthCheck();
```

**Atau load dari JSDelivr:**

```javascript
const script = document.createElement('script');
script.src = 'https://cdn.jsdelivr.net/gh/inantwm/Lamarsaya@main/hermes-backend-client.js';
document.body.appendChild(script);

await new Promise(r => setTimeout(r, 2000));
await hermesBackend.healthCheck();
```

---

## 🔍 Diagnostic Commands

**Check apa yang di-load di Vercel:**

```javascript
// Di browser console:
console.log(document.scripts);

// Check apakah hermes-api.js ada
Array.from(document.scripts).find(s => s.src.includes('hermes'));

// Check apakah hermesAPI defined (frontend API)
typeof hermesAPI !== 'undefined' ? '✅ hermesAPI loaded' : '❌ hermesAPI not loaded';

// Check apakah hermesBackend defined (backend client)
typeof hermesBackend !== 'undefined' ? '✅ hermesBackend loaded' : '❌ hermesBackend not loaded';
```

---

## 📦 Files yang HARUS ada di Vercel:

```
✅ index.html (with <script src="hermes-backend-client.js">)
✅ hermes-api.js
✅ hermes-backend-client.js
✅ api/health.js
✅ api/applications.js
✅ api/generate-pdf.js
✅ vercel.json
```

**Check di GitHub:**
https://github.com/inantwm/Lamarsaya

**Check file langsung:**
- https://lamarsaya.vercel.app/hermes-api.js
- https://lamarsaya.vercel.app/hermes-backend-client.js

Jika 404 → file tidak ter-deploy.

---

## 🚀 After Deploy Success

```javascript
// Test complete workflow:

// 1. Check both APIs loaded
console.log('hermesAPI:', typeof hermesAPI);
console.log('hermesBackend:', typeof hermesBackend);

// 2. Test backend health
const health = await hermesBackend.healthCheck();
console.log('Health:', health);

// 3. Fill form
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

// 4. Submit to backend
const result = await hermesBackend.submitApplication();
console.log('Submit result:', result);
```

---

## ⚡ Fastest Solution RIGHT NOW

**Option A: Use Vercel CLI (1 command)**
```bash
cd "d:\SEMUA PROJEK\lamaran" && vercel --prod
```

**Option B: Manual via Dashboard**
1. https://vercel.com/dashboard
2. Click project
3. Deployments → Redeploy

**Option C: Temporary - Load from GitHub**
```javascript
// Paste di console:
(async()=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/gh/inantwm/Lamarsaya@main/hermes-backend-client.js';document.body.appendChild(s);await new Promise(r=>setTimeout(r,2000));console.log('✅ hermesBackend loaded:',typeof hermesBackend)})();
```

---

**Pilih salah satu cara di atas, deploy, dan test lagi!** 🚀
