# 🤖 Hermes Agent - LamarSaya API Guide

## 📌 Overview

**Website:** https://lamarsaya.vercel.app  
**Purpose:** Otomasi pembuatan surat lamaran kerja  
**API:** Frontend API + Backend API (auto-loaded)

---

## ✅ Auto-Loading (Tidak Perlu Paste Kode Lagi!)

API sudah otomatis ter-load di website. Buka https://lamarsaya.vercel.app lalu:

```javascript
// Test API ready
hermesAPI.getAPIInfo()

// Test backend
hermesBackend.healthCheck()
```

**Harus muncul object, bukan error!**

---

## 🎯 Main Function - fillAllData()

**Fungsi utama untuk Hermes Agent:**

```javascript
hermesAPI.fillAllData({
  personal: {
    nama: "string",           // Required
    email: "string",          // Required  
    telepon: "string",        // Required
    tempatLahir: "string",    // Optional
    tglLahir: "YYYY-MM-DD",   // Optional
    pendidikan: "string",     // Optional
    alamat: "string"          // Optional
  },
  company: {
    namaPT: "string",         // Required - Nama perusahaan
    posisi: "string",         // Required - Posisi dilamar
    kotaSurat: "string",      // Optional - Kota surat
    tanggalSurat: "YYYY-MM-DD" // Optional (default: today)
  },
  template: {
    template: "formal|operator|operatoraja|fresh", // Optional (default: formal)
    includeCV: boolean,       // Optional (default: false)
    includePasFoto: boolean,  // Optional (default: false) 
    includeSKCK: boolean      // Optional (default: false)
  }
})
```

---

## 📝 Complete Examples

### Example 1: Basic Application

```javascript
// User: "Saya mau lamar kerja sebagai Developer di PT ABC"
// Hermes extracts: posisi="Developer", namaPT="PT ABC"
// Then asks for: nama, email, telepon

hermesAPI.fillAllData({
  personal: {
    nama: "Budi Santoso",
    email: "budi@email.com", 
    telepon: "081234567890"
  },
  company: {
    namaPT: "PT ABC",
    posisi: "Developer"
  }
});

// Response: { success: true, message: "Semua data berhasil diisi!" }
```

### Example 2: Complete Application

```javascript
hermesAPI.fillAllData({
  personal: {
    nama: "Budi Santoso",
    email: "budi@email.com",
    telepon: "081234567890", 
    tempatLahir: "Jakarta",
    tglLahir: "1995-05-15",
    pendidikan: "S1 Teknik Informatika",
    alamat: "Jl. Merdeka No. 10, Jakarta"
  },
  company: {
    kotaSurat: "Jakarta", 
    namaPT: "PT Maju Jaya Indonesia",
    posisi: "Software Engineer"
  },
  template: {
    template: "formal",
    includeCV: true,
    includePasFoto: true,
    includeSKCK: false
  }
});
```

### Example 3: Batch Applications

```javascript
// Multiple companies with same personal data
const myData = {
  nama: "Budi Santoso",
  email: "budi@email.com", 
  telepon: "081234567890",
  tempatLahir: "Jakarta",
  tglLahir: "1995-05-15",
  pendidikan: "S1 Teknik Informatika",
  alamat: "Jl. Merdeka No. 10"
};

const companies = [
  { namaPT: "PT ABC", posisi: "Developer" },
  { namaPT: "PT XYZ", posisi: "Engineer" },
  { namaPT: "PT 123", posisi: "Designer" }
];

// Submit each
for (const company of companies) {
  hermesAPI.fillAllData({
    personal: myData,
    company: company,
    template: { template: "formal", includeCV: true }
  });
  
  // Submit to backend
  await hermesBackend.submitApplication();
  
  console.log(`✅ Submitted to ${company.namaPT}`);
  
  // Delay 1 second
  await new Promise(r => setTimeout(r, 1000));
}
```