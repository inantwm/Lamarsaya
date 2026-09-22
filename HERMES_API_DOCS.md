# 🤖 Hermes API Documentation

## Overview
**Hermes API** adalah JavaScript API yang memungkinkan AI Agent (seperti Google Gemini, ChatGPT, atau bot lainnya) untuk mengontrol website LamarSaya secara otomatis.

## 🚀 Cara Menggunakan

### 1. Load API di HTML
Tambahkan script ini di `index.html` sebelum `</body>`:

```html
<script src="hermes-api.js"></script>
```

### 2. Akses API dari Console/Script
```javascript
// API otomatis tersedia sebagai global variable
hermesAPI.getAPIInfo(); // Lihat dokumentasi
```

### 3. Cek Status API
```javascript
// Pastikan API sudah ready
const info = hermesAPI.getAPIInfo();
console.log(info.status); // "READY" atau "INITIALIZING"
```

---

## 📡 API Endpoints

### 1️⃣ `fillPersonalData(data)`
**Deskripsi:** Isi form data pribadi pelamar

**Parameters:**
```javascript
{
  nama: "string",              // Nama lengkap
  tempatLahir: "string",       // Tempat lahir
  tglLahir: "string",          // Format: YYYY-MM-DD
  pendidikan: "string",        // Pendidikan terakhir
  alamat: "string",            // Alamat lengkap
  email: "string",             // Email
  telepon: "string"            // Nomor WhatsApp
}
```

**Contoh:**
```javascript
const result = hermesAPI.fillPersonalData({
  nama: "Budi Santoso",
  tempatLahir: "Jakarta",
  tglLahir: "1995-05-15",
  pendidikan: "S1 Teknik Informatika",
  alamat: "Jl. Merdeka No. 10, Jakarta Pusat",
  email: "budi.santoso@email.com",
  telepon: "081234567890"
});

console.log(result);
// Output: { success: true, message: "Data pribadi berhasil diisi", filled: [...] }
```

---

### 2️⃣ `fillCompanyData(data)`
**Deskripsi:** Isi data perusahaan yang dilamar

**Parameters:**
```javascript
{
  kotaSurat: "string",         // Kota pembuatan surat
  tanggalSurat: "string",      // Format: YYYY-MM-DD (opsional, default: hari ini)
  namaPT: "string",            // Nama perusahaan
  posisi: "string"             // Posisi yang dilamar
}
```

**Contoh:**
```javascript
const result = hermesAPI.fillCompanyData({
  kotaSurat: "Jakarta",
  tanggalSurat: "2024-01-20",
  namaPT: "PT Maju Jaya Indonesia",
  posisi: "Software Engineer"
});
```

---

### 3️⃣ `configureTemplate(data)`
**Deskripsi:** Konfigurasi template surat dan lampiran

**Parameters:**
```javascript
{
  template: "string",          // Pilihan: "formal", "operator", "operatoraja", "fresh"
  includeCV: boolean,          // Sertakan CV (true/false)
  includePasFoto: boolean,     // Sertakan pas foto (true/false)
  includeSKCK: boolean,        // Sertakan SKCK (true/false)
  berkasLain: "string"         // Daftar berkas lain (comma separated)
}
```

**Contoh:**
```javascript
const result = hermesAPI.configureTemplate({
  template: "formal",
  includeCV: true,
  includePasFoto: true,
  includeSKCK: false,
  berkasLain: "Ijazah, Transkrip Nilai, Sertifikat"
});
```

---

### 4️⃣ `fillAllData(fullData)` ⭐ **RECOMMENDED**
**Deskripsi:** Isi semua data sekaligus (one-shot) - **Paling mudah untuk AI Agent!**

**Parameters:**
```javascript
{
  personal: {
    nama: "string",
    tempatLahir: "string",
    tglLahir: "string",
    pendidikan: "string",
    alamat: "string",
    email: "string",
    telepon: "string"
  },
  company: {
    kotaSurat: "string",
    tanggalSurat: "string",
    namaPT: "string",
    posisi: "string"
  },
  template: {
    template: "string",
    includeCV: boolean,
    includePasFoto: boolean,
    includeSKCK: boolean,
    berkasLain: "string"
  }
}
```

**Contoh Lengkap:**
```javascript
const result = hermesAPI.fillAllData({
  personal: {
    nama: "Budi Santoso",
    tempatLahir: "Jakarta",
    tglLahir: "1995-05-15",
    pendidikan: "S1 Teknik Informatika - Universitas Indonesia",
    alamat: "Jl. Merdeka No. 10, Jakarta Pusat 10110",
    email: "budi.santoso@email.com",
    telepon: "081234567890"
  },
  company: {
    kotaSurat: "Jakarta",
    tanggalSurat: "2024-01-20",
    namaPT: "PT Teknologi Maju Indonesia",
    posisi: "Backend Developer"
  },
  template: {
    template: "formal",
    includeCV: true,
    includePasFoto: true,
    includeSKCK: false,
    berkasLain: "Ijazah, Transkrip Nilai"
  }
});

console.log(result);
// Output: { success: true, message: "Semua data berhasil diisi!", details: {...} }
```

---

### 5️⃣ `generatePDF()`
**Deskripsi:** Generate dan download PDF surat lamaran

**Parameters:** Tidak ada

**Contoh:**
```javascript
const result = await hermesAPI.generatePDF();
console.log(result);
// Output: { success: true, message: "PDF sedang di-generate..." }
// File PDF akan otomatis terunduh
```

---

### 6️⃣ `previewLetter()`
**Deskripsi:** Tampilkan preview surat di layar

**Parameters:** Tidak ada

**Contoh:**
```javascript
const result = hermesAPI.previewLetter();
// Preview surat akan muncul di sebelah kanan form
```

---

### 7️⃣ `getEmailTemplate()`
**Deskripsi:** Ambil template email lamaran

**Parameters:** Tidak ada

**Contoh:**
```javascript
const result = hermesAPI.getEmailTemplate();
console.log(result);
// Output: { success: true, html: "...", text: "..." }
```

---

### 8️⃣ `openEmailClient()`
**Deskripsi:** Buka aplikasi email (Gmail/Outlook) dengan template otomatis

**Parameters:** Tidak ada

**Contoh:**
```javascript
const result = hermesAPI.openEmailClient();
// User akan diarahkan ke aplikasi email dengan template pre-filled
```

---

### 9️⃣ `getCurrentData()`
**Deskripsi:** Ambil data form yang sedang terisi saat ini

**Parameters:** Tidak ada

**Contoh:**
```javascript
const result = hermesAPI.getCurrentData();
console.log(result.data);
// Output: { personal: {...}, company: {...}, template: {...} }
```

---

### 🔟 `resetForm()`
**Deskripsi:** Reset semua form ke kondisi kosong

**Parameters:** Tidak ada

**Contoh:**
```javascript
const result = hermesAPI.resetForm();
// Semua form akan dikosongkan
```

---

## 🎯 Complete Workflow Example

### Skenario: AI Agent membuat surat lamaran lengkap

```javascript
// Step 1: Isi semua data sekaligus
const fillResult = hermesAPI.fillAllData({
  personal: {
    nama: "Andi Pratama",
    tempatLahir: "Bandung",
    tglLahir: "1998-03-20",
    pendidikan: "SMK Negeri 1 Bandung - Jurusan Teknik Komputer",
    alamat: "Jl. Sudirman No. 45, Bandung 40123",
    email: "andi.pratama@gmail.com",
    telepon: "085712345678"
  },
  company: {
    kotaSurat: "Bandung",
    namaPT: "PT Garmen Modern Indonesia",
    posisi: "Operator Produksi"
  },
  template: {
    template: "operator",
    includeCV: true,
    includePasFoto: true,
    includeSKCK: true,
    berkasLain: "Surat Keterangan Sehat"
  }
});

console.log("✅ Data terisi:", fillResult.success);

// Step 2: Preview surat (opsional)
hermesAPI.previewLetter();
console.log("👀 Preview ditampilkan");

// Step 3: Generate PDF
setTimeout(async () => {
  const pdfResult = await hermesAPI.generatePDF();
  console.log("📄 PDF di-generate:", pdfResult.success);
}, 1000);

// Step 4: Buka email client (opsional)
setTimeout(() => {
  hermesAPI.openEmailClient();
  console.log("📧 Email client dibuka");
}, 2000);
```

---

## 🔗 Integrasi dengan Google Gemini API

### Setup untuk AI Agent (Gemini)

**1. Buat Function Tool untuk Gemini:**

```javascript
const hermesTools = [
  {
    name: "fill_job_application",
    description: "Isi form lamaran kerja di website LamarSaya",
    parameters: {
      type: "object",
      properties: {
        nama: { type: "string", description: "Nama lengkap pelamar" },
        tempatLahir: { type: "string", description: "Tempat lahir" },
        tglLahir: { type: "string", description: "Tanggal lahir (YYYY-MM-DD)" },
        pendidikan: { type: "string", description: "Pendidikan terakhir" },
        alamat: { type: "string", description: "Alamat lengkap" },
        email: { type: "string", description: "Email" },
        telepon: { type: "string", description: "Nomor WhatsApp" },
        namaPT: { type: "string", description: "Nama perusahaan" },
        posisi: { type: "string", description: "Posisi yang dilamar" },
        kotaSurat: { type: "string", description: "Kota surat" }
      },
      required: ["nama", "email", "telepon", "namaPT", "posisi"]
    }
  },
  {
    name: "generate_pdf",
    description: "Generate dan download PDF surat lamaran",
    parameters: { type: "object", properties: {} }
  }
];
```

**2. Handler Function untuk Gemini:**

```javascript
function handleGeminiTool(toolName, args) {
  switch(toolName) {
    case "fill_job_application":
      return hermesAPI.fillAllData({
        personal: {
          nama: args.nama,
          tempatLahir: args.tempatLahir,
          tglLahir: args.tglLahir,
          pendidikan: args.pendidikan,
          alamat: args.alamat,
          email: args.email,
          telepon: args.telepon
        },
        company: {
          kotaSurat: args.kotaSurat || "Jakarta",
          namaPT: args.namaPT,
          posisi: args.posisi
        },
        template: {
          template: args.template || "formal",
          includeCV: true,
          includePasFoto: true
        }
      });
    
    case "generate_pdf":
      return hermesAPI.generatePDF();
    
    default:
      return { success: false, error: "Unknown tool" };
  }
}
```

**3. Contoh Prompt untuk Gemini:**

```
Kamu adalah Hermes, asisten AI yang membantu user membuat surat lamaran kerja.

Tools yang tersedia:
- fill_job_application: Isi form lamaran
- generate_pdf: Generate PDF surat

User berkata: "Buatkan surat lamaran untuk posisi Software Engineer di PT ABC, nama saya Budi, email budi@email.com, no HP 081234567890"

Langkah:
1. Ekstrak data dari user
2. Panggil fill_job_application dengan data lengkap
3. Konfirmasi ke user
4. Tanya apakah ingin generate PDF
5. Jika ya, panggil generate_pdf
```

---

## 🧪 Testing di Browser Console

Buka website LamarSaya di browser, tekan **F12** untuk buka Console, lalu coba:

```javascript
// 1. Cek API ready
hermesAPI.getAPIInfo();

// 2. Test isi data
hermesAPI.fillAllData({
  personal: {
    nama: "Test User",
    email: "test@email.com",
    telepon: "081234567890",
    tempatLahir: "Jakarta",
    tglLahir: "1995-01-01",
    pendidikan: "S1 Teknik Informatika",
    alamat: "Jl. Test No. 1"
  },
  company: {
    namaPT: "PT Test",
    posisi: "Developer"
  },
  template: {
    template: "formal",
    includeCV: true
  }
});

// 3. Preview
hermesAPI.previewLetter();

// 4. Generate PDF (JANGAN jalankan jika hanya testing!)
// hermesAPI.generatePDF();
```

---

## 📝 Response Format

Semua endpoint mengembalikan object dengan format:

### Success Response:
```javascript
{
  success: true,
  message: "Deskripsi hasil",
  data: {...}  // Data tambahan (opsional)
}
```

### Error Response:
```javascript
{
  success: false,
  error: "Pesan error"
}
```

---

## ⚠️ Catatan Penting

1. **API Initialization**: Tunggu 1-2 detik setelah page load sebelum memanggil API
2. **Auto-Save**: Semua data yang diisi akan otomatis tersimpan di browser (localStorage)
3. **File Upload**: API ini TIDAK bisa upload file secara programmatic (batasan browser security). User harus upload file secara manual.
4. **PDF Generation**: Membutuhkan semua field required terisi
5. **Browser Support**: Chrome, Firefox, Edge (modern browsers)

---

## 🎓 Use Cases

### 1. AI Assistant (Gemini/ChatGPT)
User chat dengan AI → AI ekstrak data → AI panggil API → Surat jadi

### 2. Automation Script
Script otomatis untuk testing atau demo

### 3. Browser Extension
Extension yang membantu user mengisi form lebih cepat

### 4. Mobile App Integration
WebView di mobile app yang memanggil API via JavaScript bridge

---

## 📧 Support

Jika ada pertanyaan atau bug, hubungi developer website.

**Version:** 1.0.0  
**Last Updated:** 2024

---

## 📄 License

API ini adalah bagian dari website LamarSaya dan hanya boleh digunakan untuk tujuan yang sah sesuai kebijakan website.
