# 🤖 Hermes Agent - AI Assistant untuk LamarSaya

## 🎯 Overview

**Hermes Agent** adalah JavaScript API yang memungkinkan automasi penuh website LamarSaya. **TIDAK MEMERLUKAN API KEY** eksternal - semua berjalan di browser!

---

## ⚡ Quick Start (30 detik)

1. Buka: https://inantwm.github.io/Lamarsaya/
2. Tekan **F12** → tab **Console**
3. Paste kode ini:

```javascript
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

4. Lihat form terisi otomatis! ✨
5. Klik **Download PDF** → Selesai!

---

## 🎉 Keunggulan

### ✅ Tanpa API Key
- **Tidak perlu** Gemini API Key
- **Tidak perlu** OpenAI API Key
- **Tidak perlu** API key apapun
- Built-in langsung di website

### 🔒 100% Private
- Data hanya di browser Anda
- Tidak ada transmisi ke server
- Tidak ada tracking
- Open source & auditable

### 🆓 Gratis Selamanya
- Tidak ada biaya
- Tidak ada quota limit
- Unlimited usage
- No registration required

### ⚡ Instant & Fast
- Tidak ada API delay
- Langsung terisi
- Offline capable (PWA)
- No dependencies

---

## 📚 Dokumentasi

| File | Deskripsi |
|------|-----------|
| **`HERMES_NO_APIKEY.md`** | ⭐ **START HERE** - Penjelasan lengkap tanpa API key |
| **`HERMES_QUICKSTART.md`** | Tutorial cepat untuk pemula |
| **`HERMES_API_DOCS.md`** | Referensi lengkap semua endpoint |
| **`HERMES_SUMMARY.md`** | Ringkasan fitur & use cases |
| **`hermes-config.json`** | Konfigurasi agent |

---

## 🚀 10 API Endpoints

| Endpoint | Fungsi |
|----------|--------|
| `fillPersonalData()` | Isi data pribadi |
| `fillCompanyData()` | Isi data perusahaan |
| `configureTemplate()` | Set template & lampiran |
| **`fillAllData()`** ⭐ | **Isi semua sekaligus (RECOMMENDED)** |
| `generatePDF()` | Generate & download PDF |
| `previewLetter()` | Tampilkan preview |
| `getEmailTemplate()` | Ambil template email |
| `openEmailClient()` | Buka email client |
| `getCurrentData()` | Ambil data form saat ini |
| `resetForm()` | Reset semua form |

---

## 💡 Use Cases

### 1. Manual Automation
```javascript
// Simpan data Anda sekali
const myData = {
  personal: { nama: "...", email: "...", ... },
  company: { namaPT: "PT ABC", posisi: "Developer" }
};

// Tinggal paste untuk auto-fill
hermesAPI.fillAllData(myData);
```

### 2. Batch Applications
```javascript
// Lamar ke 5 perusahaan sekaligus
const companies = [
  { namaPT: "PT ABC", posisi: "Developer" },
  { namaPT: "PT XYZ", posisi: "Engineer" },
  // ...
];

companies.forEach(company => {
  hermesAPI.fillAllData({
    personal: myData,
    company: company
  });
  hermesAPI.generatePDF();
});
```

### 3. Bookmarklet (Super Mudah!)
Buat bookmark dengan code ini:
```javascript
javascript:(function(){hermesAPI.fillAllData({personal:{nama:"Budi",email:"budi@email.com",telepon:"08123",tempatLahir:"Jakarta",tglLahir:"1995-05-15",pendidikan:"S1 TI",alamat:"Jl. Merdeka"},company:{namaPT:"PT ABC",posisi:"Developer"},template:{template:"formal",includeCV:true}});})();
```

Klik bookmark = form terisi otomatis! 🎯

### 4. Browser Extension
```javascript
// Di content script extension Anda
chrome.tabs.executeScript({
  code: `hermesAPI.fillAllData(${JSON.stringify(data)});`
});
```

### 5. Voice Command
```javascript
const recognition = new webkitSpeechRecognition();
recognition.onresult = (event) => {
  const command = event.results[0][0].transcript;
  if (command.includes("lamar")) {
    hermesAPI.fillAllData(parseVoiceCommand(command));
  }
};
```

---

## 🆚 Perbandingan

| Fitur | Hermes Agent | Gemini API | ChatGPT API |
|-------|-------------|-----------|-------------|
| API Key | ❌ Tidak perlu | ✅ Wajib | ✅ Wajib |
| Biaya | 🆓 Gratis | 💰 Berbayar | 💰 Berbayar |
| Privasi | 🔒 100% Private | ⚠️ Data ke Google | ⚠️ Data ke OpenAI |
| Offline | ✅ Ya | ❌ Tidak | ❌ Tidak |
| Speed | 🚀 Instant | 🐌 1-3 detik | 🐌 2-5 detik |
| Setup | ⚡ 0 detik | 🔧 5-10 menit | 🔧 5-10 menit |
| Limit | ♾️ Unlimited | ⚠️ Ada quota | ⚠️ Ada quota |

---

## 🔐 Keamanan & Privasi

### Arsitektur:
```
┌─────────────────────────────────┐
│  Browser (Client-Side Only)     │
│                                  │
│  ┌─────────────────────────┐   │
│  │  Hermes Agent API       │   │
│  │  (JavaScript)           │   │
│  └─────────────────────────┘   │
│             ↓                    │
│  ┌─────────────────────────┐   │
│  │  localStorage           │   │
│  │  IndexedDB              │   │
│  └─────────────────────────┘   │
│                                  │
└─────────────────────────────────┘

      ❌ NO SERVER
      ❌ NO CLOUD
      ❌ NO API CALLS
```

**100% client-side. Data tidak pernah meninggalkan browser Anda.**

---

## 🎓 Untuk Developer

### Extend API:
```javascript
// Tambah fungsi custom
hermesAPI.customFill = function(linkedInProfile) {
  const data = this.parseLinkedIn(linkedInProfile);
  return this.fillAllData(data);
};
```

### Event Hooks:
```javascript
// Listen untuk events
document.addEventListener('hermesAPI:filled', (e) => {
  console.log('Form filled:', e.detail);
});
```

### Validation:
```javascript
// Add custom validation
const originalFill = hermesAPI.fillAllData;
hermesAPI.fillAllData = function(data) {
  if (!validateMyData(data)) {
    return { success: false, error: "Invalid" };
  }
  return originalFill.call(this, data);
};
```

---

## 📊 Status

✅ **DEPLOYED & LIVE**
- URL: https://inantwm.github.io/Lamarsaya/
- Version: 1.0.0
- Status: Production Ready
- Last Update: January 2024

---

## ❓ FAQ

**Q: Kok bisa tanpa API key?**  
A: Hermes Agent pure JavaScript di browser. Tidak perlu AI eksternal karena fungsinya cuma mengisi form.

**Q: Data saya aman?**  
A: 100% aman! Data hanya di browser Anda, tidak ke server manapun.

**Q: Bisa offline?**  
A: Ya! LamarSaya adalah PWA, install sebagai app dan pakai offline.

**Q: Gratis selamanya?**  
A: Ya! Tidak ada biaya, no catch, 100% gratis.

**Q: Bisa untuk commercial?**  
A: Ya, silakan gunakan untuk apapun (personal/commercial).

---

## 🎯 Next Steps

1. ✅ Baca: `HERMES_NO_APIKEY.md` (start here!)
2. ✅ Coba: Buka console dan test API
3. ✅ Explore: Baca dokumentasi lengkap
4. ✅ Build: Integrasikan ke aplikasi Anda
5. ✅ Share: Bagikan ke teman yang membutuhkan

---

## 🤝 Contributing

Punya ide untuk improve Hermes Agent?
1. Fork repository
2. Buat branch baru
3. Commit changes
4. Push & create Pull Request

---

## 📄 License

Open source untuk penggunaan personal & commercial.

---

## 🎉 Kesimpulan

**Hermes Agent = Automasi Mudah + Privasi Terjaga + Gratis Selamanya**

Tidak perlu API key, tidak perlu setup ribet, langsung pakai!

**Start now:** https://inantwm.github.io/Lamarsaya/

---

**Happy Automating!** 🚀✨

---

## 📞 Support

- 📖 Documentation: Baca files `HERMES_*.md`
- 💬 Issues: Report di GitHub Issues
- 📧 Contact: Via repository GitHub

---

*Made with ❤️ for job seekers everywhere*
