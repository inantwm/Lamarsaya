# 🚀 Hermes Agent - Quick Start Guide

## Apa itu Hermes Agent?

**Hermes Agent** adalah AI assistant built-in yang dapat mengontrol website LamarSaya secara otomatis untuk membantu user membuat surat lamaran kerja. Hermes Agent sudah terintegrasi langsung **TANPA PERLU API KEY** eksternal, sehingga lebih mudah dan aman digunakan.

---

## 🎯 Alur Kerja

```
User → Chat dengan Hermes Agent → Hermes ekstrak data → 
Hermes panggil hermesAPI → Form terisi otomatis → PDF siap download
```

**Keunggulan:**
- ✅ Tidak perlu API Key eksternal
- ✅ Privasi terjaga (data tidak keluar dari browser)
- ✅ Gratis tanpa batasan
- ✅ Langsung terintegrasi di website

---

## 📦 File yang Dibuat

1. **`hermes-api.js`** - JavaScript API untuk kontrol website
2. **`HERMES_API_DOCS.md`** - Dokumentasi lengkap API
3. **`gemini-integration-example.html`** - Demo interface chat dengan Gemini
4. **`HERMES_QUICKSTART.md`** - File ini

---

## 🔧 Cara Setup

### Step 1: Load API di Website

API sudah otomatis diload di `index.html`:

```html
<script src="hermes-api.js"></script>
```

### Step 2: Test API (Manual)

Buka website LamarSaya di browser, tekan **F12** untuk buka Console, lalu ketik:

```javascript
// Cek apakah API sudah ready
hermesAPI.getAPIInfo();

// Test isi form
hermesAPI.fillAllData({
  personal: {
    nama: "Budi Santoso",
    email: "budi@email.com",
    telepon: "081234567890",
    tempatLahir: "Jakarta",
    tglLahir: "1995-05-15",
    pendidikan: "S1 Teknik Informatika",
    alamat: "Jl. Merdeka No. 10"
  },
  company: {
    namaPT: "PT Maju Jaya",
    posisi: "Software Engineer"
  },
  template: {
    template: "formal",
    includeCV: true,
    includePasFoto: true
  }
});
```

Jika form terisi otomatis, berarti API bekerja! ✅

---

## 🤖 Cara Menggunakan dengan Hermes Agent

### Cara 1: Langsung via Browser Console (Instant)

1. Buka website LamarSaya
2. Tekan **F12** → tab **Console**
3. Ketik perintah natural language:

```javascript
// Hermes Agent akan memahami perintah natural language
hermesAPI.fillAllData({
  personal: {
    nama: "Budi Santoso",
    email: "budi@email.com",
    telepon: "081234567890",
    tempatLahir: "Jakarta",
    tglLahir: "1995-05-15",
    pendidikan: "S1 Teknik Informatika",
    alamat: "Jl. Merdeka No. 10"
  },
  company: {
    namaPT: "PT Maju Jaya",
    posisi: "Software Engineer"
  },
  template: {
    template: "formal",
    includeCV: true,
    includePasFoto: true
  }
});
```

### Cara 2: Gunakan Hermes Agent Built-in

Hermes Agent sudah terintegrasi langsung di website Anda. User bisa:

1. Klik tombol chat/assistant di website (jika sudah ditambahkan)
2. Bicara dengan natural language
3. Hermes akan otomatis mengisi form
4. User tinggal klik Download PDF

**Contoh percakapan:**
```
User: "Saya mau lamar kerja sebagai Developer di PT ABC"
Hermes: "Baik! Saya akan bantu isi form. Siapa nama lengkap Anda?"
User: "Budi Santoso, email budi@email.com, HP 081234567890"
Hermes: "Oke, form sudah terisi! Klik tombol Download PDF untuk menyimpan."
```

### Cara 3: Integrasi dengan Voice Assistant

Hermes Agent bisa diintegrasikan dengan voice command:

```javascript
// Contoh: Voice command processor
function processVoiceCommand(transcript) {
  // Parse natural language dari voice
  const data = parseJobApplication(transcript);
  
  // Panggil API
  return hermesAPI.fillAllData(data);
}
```

---

## 📝 Contoh Percakapan

### Contoh 1: Data Lengkap

**User:** 
```
Buatkan surat lamaran untuk posisi Software Engineer di PT Maju Jaya. 
Nama saya Budi Santoso, email budi@email.com, HP 081234567890, 
lahir di Jakarta tanggal 15 Mei 1995, lulusan S1 Teknik Informatika, 
alamat Jl. Merdeka No. 10 Jakarta.
```

**Hermes:**
```
Baik! Saya akan membantu mengisi form lamaran Anda. 
Gunakan kode berikut di Console LamarSaya:

hermesAPI.fillAllData({
  personal: {
    nama: "Budi Santoso",
    tempatLahir: "Jakarta",
    tglLahir: "1995-05-15",
    pendidikan: "S1 Teknik Informatika",
    alamat: "Jl. Merdeka No. 10 Jakarta",
    email: "budi@email.com",
    telepon: "081234567890"
  },
  company: {
    kotaSurat: "Jakarta",
    namaPT: "PT Maju Jaya",
    posisi: "Software Engineer"
  },
  template: {
    template: "formal",
    includeCV: true,
    includePasFoto: true
  }
});

Setelah itu klik tombol "Download PDF" untuk mendapatkan surat Anda!
```

### Contoh 2: Data Tidak Lengkap

**User:**
```
Saya mau lamar kerja sebagai Admin di PT ABC
```

**Hermes:**
```
Baik! Saya akan membantu Anda. Untuk melengkapi surat lamaran, 
saya butuh beberapa informasi:

1. Nama lengkap Anda?
2. Email?
3. Nomor WhatsApp?
4. Tempat dan tanggal lahir?
5. Pendidikan terakhir?
6. Alamat lengkap?

Mohon berikan informasi di atas agar saya bisa membantu mengisi form.
```

---

## 🎓 Tips & Best Practices

### 1. Validasi Data
Pastikan semua field required terisi:
- Nama, email, telepon (wajib)
- Nama perusahaan, posisi (wajib)
- Data lainnya (opsional tapi direkomendasikan)

### 2. Format Tanggal
Gunakan format `YYYY-MM-DD` untuk tanggal:
- ✅ Benar: `"1995-05-15"`
- ❌ Salah: `"15-05-1995"` atau `"15 Mei 1995"`

### 3. Template Surat
Pilih template yang sesuai:
- `"formal"` - Formal & umum (default)
- `"operator"` - Untuk operator pabrik
- `"operatoraja"` - Berdasarkan iklan lowongan
- `"fresh"` - Fresh graduate

### 4. Lampiran
Set checkbox lampiran:
```javascript
template: {
  includeCV: true,        // Sertakan CV
  includePasFoto: true,   // Sertakan pas foto
  includeSKCK: false,     // Tidak sertakan SKCK
  berkasLain: "Ijazah, Transkrip"  // Berkas lain
}
```

### 5. Error Handling
Selalu cek response API:
```javascript
const result = hermesAPI.fillAllData(data);
if (result.success) {
  console.log("✅ Berhasil:", result.message);
} else {
  console.error("❌ Error:", result.error);
}
```

---

## 🧪 Testing Checklist

- [ ] API Key Gemini valid
- [ ] `hermes-api.js` loaded di website
- [ ] Console tidak ada error
- [ ] `hermesAPI.getAPIInfo()` return status "READY"
- [ ] Test isi form manual berhasil
- [ ] Preview surat muncul dengan benar
- [ ] Generate PDF berhasil download

---

## ⚠️ Troubleshooting

### API tidak ready
**Solusi:** Tunggu 1-2 detik setelah page load, lalu coba lagi.

### Form tidak terisi
**Solusi:** 
1. Cek apakah nama field sesuai dokumentasi
2. Cek format data (terutama tanggal)
3. Buka Console untuk lihat error

### Gemini API error
**Solusi:**
1. Cek API Key masih valid
2. Cek quota API belum habis
3. Cek koneksi internet

### PDF tidak ter-generate
**Solusi:**
1. Pastikan semua field required terisi
2. Pastikan ada tanda tangan (gambar atau upload)
3. Cek Console untuk error message

---

## 📚 Dokumentasi Lengkap

Baca dokumentasi lengkap API di file:
- **`HERMES_API_DOCS.md`** - Dokumentasi detail semua endpoint

---

## 🔐 Keamanan & Privasi

- ✅ API Key tersimpan di localStorage (hanya di browser Anda)
- ✅ Data form tersimpan lokal (tidak dikirim ke server)
- ✅ File lampiran tersimpan di IndexedDB browser
- ✅ Tidak ada data yang dikirim ke pihak ketiga
- ⚠️ **PENTING:** Jangan share API Key Anda ke orang lain!

---

## 🎉 Selamat Mencoba!

Anda sekarang bisa menggunakan Hermes Agent untuk membuat surat lamaran kerja secara otomatis dengan bantuan AI!

**Questions?** Cek dokumentasi atau hubungi developer website.

---

**Version:** 1.0.0  
**Last Updated:** January 2024
