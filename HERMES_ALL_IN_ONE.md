# 🚀 Hermes API - All-in-One Guide

Panduan lengkap penggunaan Hermes API dengan contoh data lengkap dan semua opsi template.

---

## 📋 Table of Contents

1. [Quick Start](#quick-start)
2. [Data Structure](#data-structure)
3. [Template Options](#template-options)
4. [Complete Examples](#complete-examples)
5. [File Upload](#file-upload)
6. [Step-by-Step Workflow](#step-by-step-workflow)

---

## 🎯 Quick Start

### Minimal Example

```javascript
await hermesAPI.completeWorkflow({
  personal: {
    nama: "Ahmad Rizki",
    email: "ahmad.rizki@email.com",
    telepon: "081234567890"
  },
  company: {
    namaPT: "PT Digital Indonesia",
    posisi: "Web Developer"
  }
}, "hr@digitalindonesia.com");
```

---

## 📊 Data Structure

### Complete Data Object

```javascript
{
  personal: {
    nama: "string",           // Required - Nama lengkap
    email: "string",          // Required - Email
    telepon: "string",        // Required - Nomor HP/WhatsApp
    alamat: "string",         // Optional - Alamat lengkap
    tempatLahir: "string",    // Optional - Tempat lahir
    tanggalLahir: "string",   // Optional - Tanggal lahir (YYYY-MM-DD)
    pendidikan: "string"      // Optional - Pendidikan terakhir
  },
  company: {
    namaPT: "string",         // Required - Nama perusahaan
    posisi: "string",         // Required - Posisi yang dilamar
    kotaSurat: "string",      // Optional - Kota untuk surat
    tanggalSurat: "string"    // Optional - Tanggal surat (YYYY-MM-DD)
  },
  template: "string",         // Optional - Template surat
  emailTemplate: "string"     // Optional - Template email
}
```

---

## 🎨 Template Options

### 1. Letter Templates (Surat Lamaran)

#### `formal` - Formal & Umum (Default)
**Digunakan untuk:**
- Posisi profesional (Manager, Staff, dll)
- Perusahaan korporat
- Fresh graduate ke perusahaan besar

**Karakteristik:**
- Bahasa formal dan profesional
- Struktur lengkap
- Menekankan kompetensi dan pengalaman

**Contoh:**
```javascript
template: "formal"
```

---

#### `operator` - Operator Pabrik
**Digunakan untuk:**
- Operator produksi
- Operator mesin
- Quality control
- Staff pabrik

**Karakteristik:**
- Bahasa lebih sederhana
- Fokus pada kesiapan kerja shift
- Menekankan kesehatan fisik dan kemauan belajar

**Contoh:**
```javascript
template: "operator"
```

---

#### `operatoraja` - Berdasarkan Iklan Lowongan
**Digunakan untuk:**
- Melamar dari iklan lowongan (JobStreet, Indeed, Instagram, dll)
- Ada sumber informasi yang jelas

**Karakteristik:**
- Menyebutkan sumber informasi
- Menyebutkan tanggal melihat iklan
- Referensi ke lowongan spesifik

**Contoh:**
```javascript
template: "operatoraja",
// Jangan lupa isi:
sumberInfo: "Instagram",
tanggalInfo: "2026-09-15"
```

---

#### `fresh` - Fresh Graduate
**Digunakan untuk:**
- Baru lulus kuliah/sekolah
- Belum punya pengalaman kerja
- Entry-level position

**Karakteristik:**
- Menekankan motivasi belajar
- Soft skills dan pendidikan
- Antusiasme dan kemauan berkembang

**Contoh:**
```javascript
template: "fresh"
```

---

### 2. Email Templates

#### `ringkas` - Ringkas (Default)
**Karakteristik:**
- Singkat, to the point
- Maksimal 3-4 kalimat
- Professional tapi tidak bertele-tele

**Contoh:**
```javascript
emailTemplate: "ringkas"
```

---

#### `formal` - Formal (Detail)
**Karakteristik:**
- Lebih lengkap dan detail
- Struktur formal penuh
- Cocok untuk perusahaan besar/korporat

**Contoh:**
```javascript
emailTemplate: "formal"
```

---

#### `v1` - Creative/Content Writer Style
**Karakteristik:**
- Bahasa lebih creative
- Cocok untuk posisi kreatif (content writer, designer, marketing)
- Personal dan engaging

**Contoh:**
```javascript
emailTemplate: "v1"
```

---

#### `v2` - Operator/Manufacturing Style
**Karakteristik:**
- Bahasa sederhana
- Cocok untuk posisi operator/pabrik
- Straightforward

**Contoh:**
```javascript
emailTemplate: "v2"
```

---

#### `v3` - Social Media Style
**Karakteristik:**
- Modern dan casual professional
- Cocok untuk startup/tech company
- Fresh dan friendly

**Contoh:**
```javascript
emailTemplate: "v3"
```

---

## 💼 Complete Examples

### Example 1: Fresh Graduate → Tech Company

```javascript
await hermesAPI.completeWorkflow({
  personal: {
    nama: "Budi Santoso",
    email: "budi.santoso@gmail.com",
    telepon: "081234567890",
    alamat: "Jl. Merdeka No. 45, Jakarta Selatan, DKI Jakarta 12345",
    tempatLahir: "Jakarta",
    tanggalLahir: "2000-05-15",
    pendidikan: "S1 Teknik Informatika - Universitas Indonesia"
  },
  company: {
    namaPT: "PT Teknologi Maju Indonesia",
    posisi: "Junior Software Engineer",
    kotaSurat: "Jakarta",
    tanggalSurat: "2026-09-20"
  },
  template: "fresh",           // Fresh graduate template
  emailTemplate: "v3"          // Social media style untuk startup
}, "careers@teknologimaju.com");
```

**Hasil:**
- ✅ Surat dengan tone fresh graduate (motivasi belajar)
- ✅ Email dengan style modern/startup
- ✅ PDF otomatis download
- ✅ Email client terbuka dengan konten siap kirim

---

### Example 2: Experienced → Corporate

```javascript
await hermesAPI.completeWorkflow({
  personal: {
    nama: "Siti Nurhaliza",
    email: "siti.nurhaliza@email.com",
    telepon: "082345678901",
    alamat: "Jl. Sudirman Kav. 52-53, Jakarta Pusat 10250",
    tempatLahir: "Bandung",
    tanggalLahir: "1995-08-20",
    pendidikan: "S1 Manajemen - Universitas Padjajaran"
  },
  company: {
    namaPT: "PT Bank Mandiri (Persero) Tbk",
    posisi: "Relationship Manager",
    kotaSurat: "Jakarta",
    tanggalSurat: "2026-09-20"
  },
  template: "formal",          // Template formal untuk korporat
  emailTemplate: "formal"      // Email formal lengkap
}, "recruitment@bankmandiri.co.id");
```

**Hasil:**
- ✅ Surat formal profesional
- ✅ Email formal lengkap
- ✅ Cocok untuk perusahaan BUMN/korporat besar

---

### Example 3: Operator Pabrik

```javascript
await hermesAPI.completeWorkflow({
  personal: {
    nama: "Ahmad Wijaya",
    email: "ahmad.wijaya123@gmail.com",
    telepon: "085678901234",
    alamat: "Jl. Raya Industri No. 100, Cikarang, Bekasi, Jawa Barat 17530",
    tempatLahir: "Bekasi",
    tanggalLahir: "1998-03-10",
    pendidikan: "SMK Teknik Mesin"
  },
  company: {
    namaPT: "PT Toyota Motor Manufacturing Indonesia",
    posisi: "Operator Produksi",
    kotaSurat: "Bekasi",
    tanggalSurat: "2026-09-20"
  },
  template: "operator",        // Template khusus operator
  emailTemplate: "v2"          // Email style operator
}, "hrd.recruitment@toyota.co.id");
```

**Hasil:**
- ✅ Surat dengan bahasa sederhana untuk operator
- ✅ Menekankan kesiapan kerja shift
- ✅ Email straightforward

---

### Example 4: Melamar dari Iklan Lowongan

```javascript
await hermesAPI.completeWorkflow({
  personal: {
    nama: "Dewi Lestari",
    email: "dewi.lestari@email.com",
    telepon: "081987654321",
    alamat: "Jl. Gatot Subroto No. 88, Surabaya, Jawa Timur 60000",
    tempatLahir: "Surabaya",
    tanggalLahir: "1997-11-25",
    pendidikan: "S1 Desain Komunikasi Visual"
  },
  company: {
    namaPT: "PT Kreatif Media Digital",
    posisi: "Graphic Designer",
    kotaSurat: "Surabaya",
    tanggalSurat: "2026-09-20",
    sumberInfo: "Instagram @kreatifmediadigital",  // Sumber lowongan
    tanggalInfo: "2026-09-15"                      // Tanggal lihat iklan
  },
  template: "operatoraja",     // Template dengan referensi iklan
  emailTemplate: "v1"          // Creative style
}, "recruitment@kreatifmedia.com");
```

**Hasil:**
- ✅ Surat menyebutkan sumber informasi (Instagram)
- ✅ Menyebutkan tanggal melihat iklan
- ✅ Email creative style

---

### Example 5: Content Writer → Startup

```javascript
await hermesAPI.completeWorkflow({
  personal: {
    nama: "Raka Pratama",
    email: "raka.pratama@email.com",
    telepon: "081122334455",
    alamat: "Jl. Senopati Raya No. 45, Jakarta Selatan 12190",
    tempatLahir: "Yogyakarta",
    tanggalLahir: "1999-07-08",
    pendidikan: "S1 Sastra Indonesia - UGM"
  },
  company: {
    namaPT: "Tokopedia",
    posisi: "Content Writer",
    kotaSurat: "Jakarta",
    tanggalSurat: "2026-09-20"
  },
  template: "fresh",           // Fresh graduate approach
  emailTemplate: "v1"          // Creative/content style
}, "careers@tokopedia.com");
```

**Hasil:**
- ✅ Tone creative dan engaging
- ✅ Cocok untuk posisi content/creative
- ✅ Email personal tapi profesional

---

## 📦 File Upload

### Upload Single File

```javascript
// Step 1: Convert file to base64
// Gunakan file-to-base64-converter.html atau script

// Step 2: Inject file
hermesAPI.injectFile({
  base64: "data:application/pdf;base64,JVBERi0xLjQK...",
  filename: "CV_Ahmad_Rizki.pdf",
  type: "application/pdf"
});

// Step 3: Fill & download
await hermesAPI.completeWorkflow({
  personal: {...},
  company: {...}
}, "hr@company.com");
```

---

### Upload Multiple Files

```javascript
// Upload CV, Foto, Ijazah sekaligus
hermesAPI.injectFiles([
  {
    base64: "data:application/pdf;base64,JVBERi0...",
    filename: "CV_Budi_Santoso.pdf",
    type: "application/pdf"
  },
  {
    base64: "data:image/jpeg;base64,/9j/4AAQ...",
    filename: "Foto_3x4.jpg",
    type: "image/jpeg"
  },
  {
    base64: "data:application/pdf;base64,JVBERi0...",
    filename: "Ijazah_S1.pdf",
    type: "application/pdf"
  }
]);

// Lanjut fill & download
await hermesAPI.completeWorkflow({...}, "hr@company.com");
```

---

## 🔄 Step-by-Step Workflow

### Manual Step-by-Step

```javascript
// Step 1: Fill personal data
hermesAPI.fillPersonalData({
  nama: "Ahmad Rizki",
  email: "ahmad@email.com",
  telepon: "081234567890",
  alamat: "Jl. Merdeka No. 45"
});

// Step 2: Fill company data
hermesAPI.fillCompanyData({
  namaPT: "PT Digital Indonesia",
  posisi: "Web Developer"
});

// Step 3: Set letter template
hermesAPI.setTemplate("formal");

// Step 4: Set email template
hermesAPI.setEmailTemplate("ringkas");

// Step 5: Inject file (optional)
hermesAPI.injectFile({
  base64: "data:application/pdf;base64,...",
  filename: "CV.pdf",
  type: "application/pdf"
});

// Step 6: Download PDF
hermesAPI.downloadPDF();

// Step 7: Get email content
const emailContent = await hermesAPI.getEmailContent();
console.log(emailContent.data.subject);
console.log(emailContent.data.text);

// Step 8: Send email (optional)
hermesAPI.sendEmail(
  "hr@company.com",
  emailContent.data.subject,
  emailContent.data.text
);
```

---

## 🎯 Use Case Scenarios

### Scenario 1: Bulk Application (Multiple Companies)

```javascript
const companies = [
  { namaPT: "PT Tokopedia", posisi: "Frontend Developer", email: "careers@tokopedia.com" },
  { namaPT: "PT Gojek Indonesia", posisi: "Software Engineer", email: "recruitment@gojek.com" },
  { namaPT: "PT Bukalapak", posisi: "Web Developer", email: "hr@bukalapak.com" }
];

const personalData = {
  nama: "Budi Santoso",
  email: "budi@email.com",
  telepon: "081234567890",
  alamat: "Jl. Merdeka No. 45, Jakarta"
};

for (const company of companies) {
  await hermesAPI.completeWorkflow({
    personal: personalData,
    company: {
      namaPT: company.namaPT,
      posisi: company.posisi
    },
    template: "formal",
    emailTemplate: "v3"
  }, company.email);
  
  // Wait 5 seconds between applications
  await new Promise(resolve => setTimeout(resolve, 5000));
  
  console.log(`✅ Applied to ${company.namaPT}`);
}
```

---

### Scenario 2: Fresh Graduate Mass Application

```javascript
const personalData = {
  nama: "Siti Nurhaliza",
  email: "siti@email.com",
  telepon: "082345678901",
  tempatLahir: "Bandung",
  tanggalLahir: "2002-05-15",
  pendidikan: "S1 Teknik Informatika - Institut Teknologi Bandung",
  alamat: "Jl. Ganesha No. 10, Bandung"
};

const positions = [
  "Junior Developer",
  "Frontend Developer",
  "Backend Developer",
  "Fullstack Developer",
  "Mobile Developer"
];

// Apply to same company, different positions
for (const position of positions) {
  await hermesAPI.completeWorkflow({
    personal: personalData,
    company: {
      namaPT: "PT Startup Teknologi",
      posisi: position
    },
    template: "fresh",
    emailTemplate: "v3"
  }, "careers@startup.com");
  
  await new Promise(resolve => setTimeout(resolve, 3000));
}
```

---

### Scenario 3: Custom Per Company

```javascript
const applications = [
  {
    company: "PT Bank Mandiri",
    position: "Relationship Manager",
    template: "formal",
    emailTemplate: "formal",
    email: "recruitment@bankmandiri.co.id"
  },
  {
    company: "PT Tokopedia",
    position: "Product Manager",
    template: "fresh",
    emailTemplate: "v3",
    email: "careers@tokopedia.com"
  },
  {
    company: "PT Toyota Manufacturing",
    position: "Operator Produksi",
    template: "operator",
    emailTemplate: "v2",
    email: "recruitment@toyota.co.id"
  }
];

const personalData = {
  nama: "Ahmad Wijaya",
  email: "ahmad@email.com",
  telepon: "081234567890",
  alamat: "Jl. Merdeka No. 45"
};

for (const app of applications) {
  await hermesAPI.completeWorkflow({
    personal: personalData,
    company: {
      namaPT: app.company,
      posisi: app.position
    },
    template: app.template,
    emailTemplate: app.emailTemplate
  }, app.email);
  
  console.log(`✅ Applied to ${app.company} as ${app.position}`);
  await new Promise(resolve => setTimeout(resolve, 5000));
}
```

---

## 🧪 Testing & Validation

### Test API Availability

```javascript
// Check if API is loaded
if (typeof hermesAPI !== 'undefined') {
  console.log('✅ Hermes API loaded');
  hermesAPI.getAPIInfo();
} else {
  console.error('❌ Hermes API not loaded - Hard refresh browser');
}
```

---

### Test with Sample Data

```javascript
// Test with minimal data
await hermesAPI.completeWorkflow({
  personal: {
    nama: "Test User",
    email: "test@email.com",
    telepon: "081234567890"
  },
  company: {
    namaPT: "PT Test Company",
    posisi: "Test Position"
  },
  template: "formal",
  emailTemplate: "ringkas"
}, "test@test.com");
```

---

### Validate Data Before Submit

```javascript
function validateData(data) {
  const errors = [];
  
  // Check required fields
  if (!data.personal?.nama) errors.push('Nama required');
  if (!data.personal?.email) errors.push('Email required');
  if (!data.personal?.telepon) errors.push('Telepon required');
  if (!data.company?.namaPT) errors.push('Nama PT required');
  if (!data.company?.posisi) errors.push('Posisi required');
  
  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (data.personal?.email && !emailRegex.test(data.personal.email)) {
    errors.push('Email format invalid');
  }
  
  // Validate phone format
  const phoneRegex = /^08\d{8,11}$/;
  if (data.personal?.telepon && !phoneRegex.test(data.personal.telepon)) {
    errors.push('Telepon format invalid (harus 08xxx)');
  }
  
  return errors;
}

// Usage
const myData = {
  personal: { nama: "Test", email: "invalid-email", telepon: "081234567890" },
  company: { namaPT: "PT Test", posisi: "Developer" }
};

const errors = validateData(myData);
if (errors.length > 0) {
  console.error('❌ Validation errors:', errors);
} else {
  console.log('✅ Data valid');
  await hermesAPI.completeWorkflow(myData, "hr@test.com");
}
```

---

## 📞 Quick Reference

### Minimum Required Data

```javascript
{
  personal: { nama, email, telepon },
  company: { namaPT, posisi }
}
```

### Full Data Structure

```javascript
{
  personal: { nama, email, telepon, alamat, tempatLahir, tanggalLahir, pendidikan },
  company: { namaPT, posisi, kotaSurat, tanggalSurat, sumberInfo?, tanggalInfo? },
  template: "formal" | "operator" | "operatoraja" | "fresh",
  emailTemplate: "ringkas" | "formal" | "v1" | "v2" | "v3"
}
```

### Available Functions

```javascript
hermesAPI.fillAllData(data)
hermesAPI.setTemplate(name)
hermesAPI.setEmailTemplate(name)
hermesAPI.getEmailContent()
hermesAPI.injectFile(fileData)
hermesAPI.downloadPDF()
hermesAPI.completeWorkflow(data, emailTo)
```

---

## 🆘 Troubleshooting

| Problem | Solution |
|---------|----------|
| hermesAPI undefined | Hard refresh: `Ctrl + Shift + R` |
| Template tidak berubah | Cek spelling: "formal" bukan "Formal" |
| File tidak muncul | Cek format base64: `data:type;base64,...` |
| Email tidak terbuka | Allow popup di browser |
| PDF tidak download | Cek data required sudah lengkap |

---

## 🎓 Best Practices

1. **Selalu isi data lengkap** - Semakin lengkap semakin profesional
2. **Pilih template yang sesuai** - Sesuaikan dengan posisi & perusahaan
3. **Test dulu** - Coba dengan data sample sebelum kirim real
4. **Validate data** - Pastikan email & phone format benar
5. **Delay antar aplikasi** - Jangan spam, kasih jeda 3-5 detik
6. **Save base64** - Simpan base64 file untuk reuse

---

**Website:** https://lamarsaya.vercel.app  
**Version:** 2.1.0-template  
**Updated:** September 2026

🎉 **Ready to automate your job applications!**
