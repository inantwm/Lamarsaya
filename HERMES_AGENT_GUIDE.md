# 🤖 Hermes Agent API - Complete Guide

LamarSaya kini punya **Hermes Agent API** yang memungkinkan AI agent untuk mengotomasi pengisian form lamaran kerja, upload file, download PDF, dan kirim email.

## 🚀 Quick Start

Buka https://lamarsaya.vercel.app di browser, lalu jalankan di console:

```javascript
// Cek API tersedia
hermesAPI.getAPIInfo()

// Isi semua data sekaligus
hermesAPI.fillAllData({
  personal: {
    nama: "John Doe",
    email: "john@example.com",
    telepon: "08123456789",
    alamat: "Jl. Merdeka No. 123, Jakarta"
  },
  company: {
    namaPT: "PT Teknologi Maju",
    posisi: "Software Engineer"
  }
})
```

---

## 📋 Available Features

| Feature | Status | Description |
|---------|--------|-------------|
| Auto Fill Form | ✅ | Isi otomatis semua field form |
| File Injection | ✅ | Upload file via base64 (untuk agent) |
| PDF Download | ✅ | Trigger download PDF otomatis |
| Email Integration | ✅ | Buka email client dengan data |
| Complete Workflow | ✅ | Semua langkah otomatis |

---

## 🎯 API Functions

### 1. Fill Personal Data

```javascript
hermesAPI.fillPersonalData({
  nama: "John Doe",
  email: "john@example.com",
  telepon: "08123456789",
  alamat: "Jl. Merdeka No. 123"
})
```

**Response:**
```json
{
  "success": true,
  "message": "Data pribadi berhasil diisi",
  "data": {...}
}
```

---

### 2. Fill Company Data

```javascript
hermesAPI.fillCompanyData({
  namaPT: "PT Teknologi Maju",
  posisi: "Software Engineer"
})
```

---

### 3. Fill All Data (Recommended)

```javascript
hermesAPI.fillAllData({
  personal: {
    nama: "John Doe",
    email: "john@example.com",
    telepon: "08123456789"
  },
  company: {
    namaPT: "PT Teknologi Maju",
    posisi: "Software Engineer"
  }
})
```

---

### 4. Inject File (🆕 For Agents)

**Untuk agent yang punya file dalam base64:**

```javascript
hermesAPI.injectFile({
  base64: "data:application/pdf;base64,JVBERi0xLjQK...",
  filename: "CV_JohnDoe.pdf",
  type: "application/pdf"
})
```

**Response:**
```json
{
  "success": true,
  "message": "File berhasil diinjeksi",
  "filename": "CV_JohnDoe.pdf",
  "size": 245760,
  "type": "application/pdf"
}
```

**Inject Multiple Files:**

```javascript
hermesAPI.injectFiles([
  {
    base64: "data:application/pdf;base64,JVBERi0...",
    filename: "CV.pdf",
    type: "application/pdf"
  },
  {
    base64: "data:image/jpeg;base64,/9j/4AAQ...",
    filename: "foto.jpg",
    type: "image/jpeg"
  }
])
```

---

### 5. Download PDF

```javascript
hermesAPI.downloadPDF()
```

Akan trigger form submit dan download PDF surat lamaran.

---

### 6. Prepare Email

```javascript
hermesAPI.prepareEmail()
```

- Membuka tab Email
- Copy konten email ke clipboard
- Siap untuk paste ke Gmail/Outlook

---

### 7. Send Email (via mailto)

```javascript
hermesAPI.sendEmail(
  "hr@perusahaan.com",
  "Lamaran Pekerjaan - John Doe - Software Engineer",
  "Terlampir surat lamaran..."
)
```

Membuka default email client dengan data pre-filled.

---

### 8. Complete Workflow (🔥 All-in-One)

```javascript
hermesAPI.completeWorkflow({
  personal: {
    nama: "John Doe",
    email: "john@example.com",
    telepon: "08123456789"
  },
  company: {
    namaPT: "PT Teknologi Maju",
    posisi: "Software Engineer"
  }
}, "hr@perusahaan.com")
```

**Apa yang terjadi:**
1. ✅ Isi semua form data
2. ✅ Download PDF (1 detik kemudian)
3. ✅ Buka email client (3 detik kemudian)

---

### 9. Get Current Data

```javascript
hermesAPI.getCurrentData()
```

**Response:**
```json
{
  "success": true,
  "data": {
    "personal": {
      "nama": "John Doe",
      "email": "john@example.com",
      "telepon": "08123456789",
      "alamat": "..."
    },
    "company": {
      "namaPT": "PT Teknologi Maju",
      "posisi": "Software Engineer"
    }
  }
}
```

---

### 10. Reset Form

```javascript
hermesAPI.resetForm()
```

Hapus semua data di form.

---

## 🤖 For AI Agents (Hermes, Windsurf, Cursor, etc.)

### Scenario 1: Fill Form & Download PDF

```javascript
// Step 1: Fill data
await hermesAPI.fillAllData({
  personal: {
    nama: "John Doe",
    email: "john@example.com",
    telepon: "08123456789"
  },
  company: {
    namaPT: "PT Teknologi Maju",
    posisi: "Software Engineer"
  }
});

// Step 2: Download PDF
await hermesAPI.downloadPDF();
```

---

### Scenario 2: Upload Files via Base64

```javascript
// Assume agent has file as base64
const cvBase64 = "data:application/pdf;base64,JVBERi0xLjQK...";
const fotoBase64 = "data:image/jpeg;base64,/9j/4AAQ...";

// Inject files
await hermesAPI.injectFiles([
  { base64: cvBase64, filename: "CV.pdf", type: "application/pdf" },
  { base64: fotoBase64, filename: "foto.jpg", type: "image/jpeg" }
]);
```

---

### Scenario 3: Complete Automation

```javascript
// One command to rule them all
await hermesAPI.completeWorkflow({
  personal: {
    nama: "John Doe",
    email: "john@example.com",
    telepon: "08123456789"
  },
  company: {
    namaPT: "PT Teknologi Maju",
    posisi: "Software Engineer"
  }
}, "hr@perusahaan.com");

// Wait for PDF download and email to open
await new Promise(resolve => setTimeout(resolve, 5000));
```

---

## 📦 File Injection Details

### Converting File to Base64

**Jika agent punya file path:**

```javascript
// Node.js example
const fs = require('fs');
const fileBuffer = fs.readFileSync('/path/to/CV.pdf');
const base64 = fileBuffer.toString('base64');
const dataUrl = `data:application/pdf;base64,${base64}`;
```

**Jika agent punya URL:**

```javascript
// Fetch and convert
const response = await fetch('https://example.com/CV.pdf');
const blob = await response.blob();
const base64 = await new Promise((resolve) => {
  const reader = new FileReader();
  reader.onloadend = () => resolve(reader.result);
  reader.readAsDataURL(blob);
});
```

---

## 🔒 Security Notes

- ✅ Semua operasi dilakukan di client-side
- ✅ Tidak ada data dikirim ke server eksternal
- ✅ File disimpan di browser (IndexedDB) saja
- ✅ API hanya bisa diakses dari console/script di halaman yang sama

---

## 🐛 Troubleshooting

### hermesAPI is undefined

**Solution:** Hard refresh browser (`Ctrl + Shift + R`)

### File injection gagal

**Solution:** 
- Pastikan base64 valid
- Pastikan format: `data:type;base64,xxxxx`
- Cek ukuran file tidak terlalu besar (< 10MB recommended)

### Email tidak terbuka

**Solution:**
- Browser mungkin block popup
- Allow popup untuk `lamarsaya.vercel.app`

---

## 🎓 Examples

### Example 1: Basic Usage

```javascript
// Fill form
hermesAPI.fillAllData({
  personal: { nama: "John", email: "john@email.com", telepon: "0812" },
  company: { namaPT: "PT ABC", posisi: "Dev" }
});

// Download
hermesAPI.downloadPDF();
```

### Example 2: With File Upload

```javascript
// Fill + Upload + Download
hermesAPI.fillAllData({...});
hermesAPI.injectFile({
  base64: "data:application/pdf;base64,JVBERi0...",
  filename: "CV.pdf",
  type: "application/pdf"
});
hermesAPI.downloadPDF();
```

### Example 3: Complete Workflow

```javascript
// One liner
hermesAPI.completeWorkflow({
  personal: { nama: "John", email: "john@email.com" },
  company: { namaPT: "PT ABC", posisi: "Dev" }
}, "hr@abc.com");
```

---

## 📞 Support

- Website: https://lamarsaya.vercel.app
- GitHub: https://github.com/inantwm/Lamarsaya
- Issues: Report di GitHub Issues

---

**Version:** 2.0.0-full  
**Last Updated:** September 2026  
**Status:** ✅ Production Ready
