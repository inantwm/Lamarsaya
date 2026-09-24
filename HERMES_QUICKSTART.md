# 🚀 Hermes API - Quick Start

## Cek API Tersedia

```javascript
hermesAPI.getAPIInfo()
```

---

## Fill Data dengan Template

```javascript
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
  },
  template: "formal",        // formal | operator | operatoraja | fresh
  emailTemplate: "ringkas"   // ringkas | formal | v1 | v2 | v3
});
```

---

## Set Template Surat

```javascript
// Template options: formal, operator, operatoraja, fresh
hermesAPI.setTemplate("formal");
```

---

## Set Template Email

```javascript
// Template options: ringkas, formal, v1, v2, v3
hermesAPI.setEmailTemplate("ringkas");
```

---

## Get Email Content

```javascript
// Returns generated email subject & body
const emailContent = await hermesAPI.getEmailContent();
console.log(emailContent.data.subject);
console.log(emailContent.data.text);
```

---

## Upload File (Base64)

**[📦 Gunakan Converter Tool](./file-to-base64-converter.html)**

```javascript
hermesAPI.injectFile({
  base64: "data:application/pdf;base64,JVBERi0xLjQK...",
  filename: "CV_JohnDoe.pdf",
  type: "application/pdf"
});
```

**Cara convert file ke base64:**
- Lihat panduan lengkap: [`FILE_TO_BASE64_GUIDE.md`](./FILE_TO_BASE64_GUIDE.md)
- Atau buka `file-to-base64-converter.html` di browser

---

## Complete Workflow (All-in-One)

```javascript
await hermesAPI.completeWorkflow({
  personal: {
    nama: "John Doe",
    email: "john@example.com",
    telepon: "08123456789"
  },
  company: {
    namaPT: "PT Teknologi Maju",
    posisi: "Software Engineer"
  },
  template: "formal",
  emailTemplate: "ringkas"
}, "hr@perusahaan.com");
```

**Ini akan:**
1. Isi semua form + set template
2. Download PDF (1 detik)
3. Buka email client dengan konten yang sudah di-generate (3 detik)

---

## Prepare Email (tanpa kirim)

```javascript
// Hanya buka tab email dan copy konten
const result = await hermesAPI.prepareEmail();
console.log(result.data.subject);  // Subject email
console.log(result.data.text);     // Body email
```

---

## Available Functions

| Function | Description |
|----------|-------------|
| `fillPersonalData(data)` | Isi data pribadi |
| `fillCompanyData(data)` | Isi data perusahaan |
| `fillAllData(data)` | Isi semua data + template |
| `setTemplate(name)` | Set template surat |
| `setEmailTemplate(name)` | Set template email |
| `getEmailContent()` | Ambil konten email yang di-generate |
| `injectFile(fileData)` | Upload 1 file (base64) |
| `injectFiles(filesArray)` | Upload multiple files |
| `downloadPDF()` | Download PDF surat |
| `prepareEmail()` | Buka tab email + copy konten |
| `sendEmail(to, subject, body)` | Buka email client |
| `completeWorkflow(data, emailTo)` | Semua otomatis |
| `getCurrentData()` | Ambil data form |
| `resetForm()` | Reset form |

---

## Template Options

### Surat Lamaran
- `formal` - Formal & Umum
- `operator` - Operator Pabrik
- `operatoraja` - Berdasarkan Iklan Lowongan
- `fresh` - Fresh Graduate

### Email
- `ringkas` - Ringkas (Default)
- `formal` - Formal (Detail)
- `v1` - Versi 1 (Creative/Content)
- `v2` - V2 (Operator/Pabrik)
- `v3` - V3 (Media Sosial)

---

## Website

https://lamarsaya.vercel.app
