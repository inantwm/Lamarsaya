# 📚 LamarSaya - Dokumentasi Lengkap

## 🎯 Quick Links

| Dokumen | Deskripsi |
|---------|-----------|
| [**HERMES_ALL_IN_ONE.md**](./HERMES_ALL_IN_ONE.md) | 🌟 **START HERE** - Panduan lengkap dengan semua contoh |
| [HERMES_QUICKSTART.md](./HERMES_QUICKSTART.md) | 🚀 Panduan cepat Hermes API |
| [HERMES_FINAL_SUMMARY.md](./HERMES_FINAL_SUMMARY.md) | 📋 Summary lengkap semua fitur |
| [HERMES_AGENT_GUIDE.md](./HERMES_AGENT_GUIDE.md) | 🤖 Panduan untuk AI Agent |
| [FILE_TO_BASE64_GUIDE.md](./FILE_TO_BASE64_GUIDE.md) | 📦 Cara convert file ke base64 |
| [file-to-base64-converter.html](./file-to-base64-converter.html) | 🛠️ Tool converter (buka di browser) |

---

## 🌐 Website

**Production:** https://lamarsaya.vercel.app

**GitHub:** https://github.com/inantwm/Lamarsaya

---

## ⚡ Quick Start

### 1. Buka Website
```
https://lamarsaya.vercel.app
```

### 2. Test API di Console
```javascript
// Cek API tersedia
hermesAPI.getAPIInfo()

// Fill data
hermesAPI.fillAllData({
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
})
```

### 3. Complete Workflow
```javascript
await hermesAPI.completeWorkflow({
  personal: { nama: "John", email: "john@email.com" },
  company: { namaPT: "PT ABC", posisi: "Dev" },
  template: "formal",
  emailTemplate: "ringkas"
}, "hr@abc.com");
```

---

## 📦 Convert File ke Base64

### Option 1: HTML Tool (Recommended)
1. Buka `file-to-base64-converter.html` di browser
2. Drag & drop file atau klik untuk pilih
3. Copy base64 string
4. Inject ke website:
```javascript
hermesAPI.injectFile({
  base64: "data:application/pdf;base64,JVBERi0...",
  filename: "CV.pdf",
  type: "application/pdf"
});
```

### Option 2: Python Script
```python
import base64

def file_to_base64(file_path):
    with open(file_path, 'rb') as file:
        return base64.b64encode(file.read()).decode('utf-8')

base64_string = file_to_base64("CV.pdf")
print(f"data:application/pdf;base64,{base64_string}")
```

### Option 3: Node.js
```javascript
const fs = require('fs');
const buffer = fs.readFileSync('CV.pdf');
const base64 = buffer.toString('base64');
console.log(`data:application/pdf;base64,${base64}`);
```

Lihat panduan lengkap: [FILE_TO_BASE64_GUIDE.md](./FILE_TO_BASE64_GUIDE.md)

---

## 🎨 Available Features

| Feature | Status |
|---------|--------|
| Auto Fill Form | ✅ |
| Template Surat (4 pilihan) | ✅ |
| Template Email (5 pilihan) | ✅ |
| Get Email Content | ✅ |
| File Injection (base64) | ✅ |
| PDF Download | ✅ |
| Email Integration | ✅ |
| Complete Workflow | ✅ |

---

## 🤖 Untuk AI Agent

### Scenario 1: Fill & Download
```javascript
// Fill data
await hermesAPI.fillAllData({
  personal: { nama: "John", email: "john@email.com" },
  company: { namaPT: "PT ABC", posisi: "Developer" }
});

// Download PDF
hermesAPI.downloadPDF();
```

### Scenario 2: With File Upload
```javascript
// Convert file to base64 first (see FILE_TO_BASE64_GUIDE.md)
const cvBase64 = "data:application/pdf;base64,JVBERi0...";

// Inject file
hermesAPI.injectFile({
  base64: cvBase64,
  filename: "CV.pdf",
  type: "application/pdf"
});

// Fill form
hermesAPI.fillAllData({...});

// Download
hermesAPI.downloadPDF();
```

### Scenario 3: Complete Automation
```javascript
// One command - all automated
await hermesAPI.completeWorkflow({
  personal: {
    nama: "John Doe",
    email: "john@email.com",
    telepon: "08123456789"
  },
  company: {
    namaPT: "PT Teknologi Maju",
    posisi: "Software Engineer"
  },
  template: "formal",
  emailTemplate: "ringkas"
}, "hr@teknologi.com");

// This will:
// 1. Fill all form fields
// 2. Set letter template to "formal"
// 3. Set email template to "ringkas"
// 4. Download PDF (1 second delay)
// 5. Open email client with generated content (3 seconds delay)
```

---

## 📖 Template Options

### Letter Templates
- `formal` - Formal & Umum (default)
- `operator` - Operator Pabrik
- `operatoraja` - Berdasarkan Iklan Lowongan
- `fresh` - Fresh Graduate

### Email Templates
- `ringkas` - Ringkas (Default)
- `formal` - Formal (Detail)
- `v1` - Versi 1 (Creative/Content)
- `v2` - V2 (Operator/Pabrik)
- `v3` - V3 (Media Sosial)

---

## 🔧 Local Development

### Run Locally
```bash
# Clone repo
git clone https://github.com/inantwm/Lamarsaya.git
cd Lamarsaya

# Open index.html di browser
# Atau pakai local server:
python -m http.server 8000
# Buka: http://localhost:8000
```

### Deploy ke Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

**Note:** Tidak perlu `package.json` - ini pure static site + serverless functions.

---

## 🐛 Troubleshooting

### hermesAPI is undefined
**Solution:** Hard refresh browser (`Ctrl + Shift + R`)

### File injection gagal
**Solution:**
- Pastikan base64 format: `data:type;base64,xxxxx`
- Max file size: 10MB
- Check console for errors

### Email tidak terbuka
**Solution:**
- Allow popup untuk `lamarsaya.vercel.app`
- Check browser popup settings

### API health check error
**Solution:**
- Check network connection
- API menggunakan mock fallback jika endpoint tidak tersedia

---

## 📞 Support

- **GitHub Issues:** https://github.com/inantwm/Lamarsaya/issues
- **Website:** https://lamarsaya.vercel.app
- **Dokumentasi:** Lihat file-file `.md` di repo ini

---

## 📜 License

MIT License - Free to use

---

## 🎉 Contributors

Created with ❤️ for automation enthusiasts and AI agents

**Version:** 2.1.0-template  
**Last Updated:** September 2026
