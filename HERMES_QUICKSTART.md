# 🚀 Hermes API - Quick Start

## Cek API Tersedia

```javascript
hermesAPI.getAPIInfo()
```

---

## Fill Data & Download PDF

```javascript
// Step 1: Fill all data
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
});

// Step 2: Download PDF
hermesAPI.downloadPDF();
```

---

## Upload File (Base64)

```javascript
hermesAPI.injectFile({
  base64: "data:application/pdf;base64,JVBERi0xLjQK...",
  filename: "CV_JohnDoe.pdf",
  type: "application/pdf"
});
```

---

## Complete Workflow (All-in-One)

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
}, "hr@perusahaan.com");
```

**Ini akan:**
1. Isi semua form
2. Download PDF (1 detik)
3. Buka email client (3 detik)

---

## Get Current Data

```javascript
hermesAPI.getCurrentData()
```

---

## Available Functions

| Function | Description |
|----------|-------------|
| `fillPersonalData(data)` | Isi data pribadi |
| `fillCompanyData(data)` | Isi data perusahaan |
| `fillAllData(data)` | Isi semua data |
| `injectFile(fileData)` | Upload 1 file (base64) |
| `injectFiles(filesArray)` | Upload multiple files |
| `downloadPDF()` | Download PDF surat |
| `prepareEmail()` | Buka tab email |
| `sendEmail(to, subject, body)` | Buka email client |
| `completeWorkflow(data, emailTo)` | Semua otomatis |
| `getCurrentData()` | Ambil data form |
| `resetForm()` | Reset form |

---

## Website

https://lamarsaya.vercel.app
