# 🚀 Backend Integration Guide - LamarSaya

## 📌 Overview

Website: **https://lamarsaya.vercel.app**  
Backend API: **https://lamarsaya.vercel.app/api**

Hermes Agent sekarang bisa submit data ke backend Vercel serverless functions!

---

## ⚡ Quick Start (3 menit)

### 1. Test Backend API

Buka **https://lamarsaya.vercel.app** → Tekan **F12** → Console:

```javascript
// Test health check
await hermesBackend.healthCheck();

// Output:
// {
//   status: "ok",
//   version: "1.0.0",
//   endpoint: "https://lamarsaya.vercel.app/api"
// }
```

### 2. Submit Application ke Backend

```javascript
// Isi form terlebih dahulu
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

// Submit ke backend
const result = await hermesBackend.submitApplication();

// Output:
// {
//   success: true,
//   message: "Lamaran berhasil disubmit",
//   data: {
//     applicationId: "app_1234567890_abc123",
//     pdfUrl: "https://lamarsaya.vercel.app/files/...",
//     downloadUrl: "https://lamarsaya.vercel.app/download/...",
//     createdAt: "2024-01-20T10:30:00Z"
//   }
// }
```

### 3. Generate PDF dari Backend

```javascript
const pdfResult = await hermesBackend.generatePDF();

console.log(pdfResult);
// {
//   success: true,
//   data: {
//     pdfUrl: "https://lamarsaya.vercel.app/temp/temp_xyz.pdf",
//     size: 245760,
//     pages: 5
//   }
// }
```

---

## 📡 Available API Endpoints

### Base URL:
```
https://lamarsaya.vercel.app/api
```

### Endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/applications` | Submit application |
| POST | `/api/generate-pdf` | Generate PDF only |
| POST | `/api/send-email` | Send email (coming soon) |
| GET | `/api/applications/:id` | Get application (coming soon) |

---

## 🎯 Complete Workflow Examples

### Workflow 1: Submit to Backend Only

```javascript
// 1. Isi form
hermesAPI.fillAllData({
  personal: { nama: "Budi", email: "budi@email.com", telepon: "08123" },
  company: { namaPT: "PT ABC", posisi: "Developer" }
});

// 2. Submit ke backend
const result = await hermesBackend.submitApplication();

if (result.success) {
  console.log('✅ Application ID:', result.data.applicationId);
  console.log('📄 PDF URL:', result.data.pdfUrl);
}
```

### Workflow 2: Submit + Auto Download PDF

```javascript
// Submit dengan options
const result = await hermesBackend.submitApplication({
  generatePDF: true,
  saveToDatabase: true
});

if (result.success) {
  // Auto download dari URL
  window.open(result.data.pdfUrl, '_blank');
}
```

### Workflow 3: Batch Submit Multiple Companies

```javascript
const companies = [
  { namaPT: "PT ABC", posisi: "Developer" },
  { namaPT: "PT XYZ", posisi: "Engineer" },
  { namaPT: "PT 123", posisi: "Designer" }
];

// Submit satu per satu
for (const company of companies) {
  const result = await hermesBackend.submitApplication({
    personal: myPersonalData, // Data pribadi sama
    company: company          // Company berbeda
  });
  
  console.log(`✅ Submitted to ${company.namaPT}:`, result.data.applicationId);
  
  // Delay 1 detik antar submit
  await new Promise(resolve => setTimeout(resolve, 1000));
}
```

### Workflow 4: Complete Automation (Fill → Submit → Email)

```javascript
// Complete workflow dengan email
const result = await hermesBackend.completeWorkflow(
  {
    personal: { ... },
    company: { ... }
  },
  true, // Send email
  {
    to: "hr@ptabc.com",
    subject: "Lamaran Pekerjaan - Budi Santoso - Developer",
    body: "Kepada Yth. HRD PT ABC..."
  }
);

if (result.success) {
  console.log('✅ Application submitted');
  console.log('✅ Email sent');
  console.log('Application ID:', result.application.applicationId);
}
```

---

## 🔧 Setup untuk Development

### 1. Install Vercel CLI

```bash
npm install -g vercel
```

### 2. Test Locally

```bash
# Di folder project
cd "d:\SEMUA PROJEK\lamaran"

# Login ke Vercel
vercel login

# Run development server
vercel dev
```

Server akan jalan di `http://localhost:3000`

### 3. Test API Locally

```javascript
// Set base URL ke local
hermesBackend.baseURL = 'http://localhost:3000';

// Test
await hermesBackend.healthCheck();
```

---

## 🚀 Deploy ke Vercel

### Option 1: Via Vercel CLI

```bash
# Deploy
vercel

# Deploy to production
vercel --prod
```

### Option 2: Via GitHub (Recommended)

1. Push code ke GitHub:
```bash
git add .
git commit -m "feat: Add backend API endpoints"
git push origin main
```

2. Link ke Vercel:
- Buka https://vercel.com/dashboard
- Import GitHub repository
- Vercel otomatis deploy!

### Option 3: Via Vercel Dashboard

1. Buka https://vercel.com/new
2. Import GitHub repo: `inantwm/Lamarsaya`
3. Deploy automatically

---

## 📝 Struktur File Backend

```
lamaran/
├── api/
│   ├── applications.js    # POST /api/applications
│   ├── generate-pdf.js    # POST /api/generate-pdf
│   └── health.js          # GET /api/health
├── hermes-backend-client.js  # Backend client
├── hermes-api.js          # Local API
├── vercel.json            # Vercel config
└── index.html
```

---

## 🔐 Authentication (Optional)

### Tambah API Key Protection:

Edit `api/applications.js`:

```javascript
export default async function handler(req, res) {
  // Check API key
  const apiKey = req.headers.authorization?.replace('Bearer ', '');
  
  if (!apiKey || apiKey !== process.env.API_KEY) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized'
    });
  }
  
  // ... rest of code
}
```

Set di Vercel Dashboard:
- Settings → Environment Variables
- Add: `API_KEY` = `your_secret_key_here`

Gunakan di frontend:
```javascript
hermesBackend.setApiKey('your_secret_key_here');
```

---

## 💾 Database Integration (Optional)

### Tambah Supabase/MongoDB untuk persistence:

```bash
npm install @supabase/supabase-js
```

Edit `api/applications.js`:

```javascript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

export default async function handler(req, res) {
  // ... validation
  
  // Save to database
  const { data, error } = await supabase
    .from('applications')
    .insert([application]);
  
  if (error) {
    return res.status(500).json({
      success: false,
      error: 'Database error'
    });
  }
  
  return res.status(201).json({
    success: true,
    data: data[0]
  });
}
```

---

## 📧 Email Integration (Optional)

### Tambah Resend/SendGrid:

```bash
npm install resend
```

Create `api/send-email.js`:

```javascript
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  const { to, subject, body, attachmentUrl } = req.body;
  
  const result = await resend.emails.send({
    from: 'noreply@lamarsaya.com',
    to: to,
    subject: subject,
    html: body,
    attachments: [
      {
        filename: 'Lamaran.pdf',
        path: attachmentUrl
      }
    ]
  });
  
  return res.status(200).json({
    success: true,
    data: result
  });
}
```

---

## 🧪 Testing

### Test dengan cURL:

```bash
# Health check
curl https://lamarsaya.vercel.app/api/health

# Submit application
curl -X POST https://lamarsaya.vercel.app/api/applications \
  -H "Content-Type: application/json" \
  -d '{
    "personal": {
      "nama": "Test User",
      "email": "test@example.com",
      "telepon": "08123456789"
    },
    "company": {
      "namaPT": "PT Test",
      "posisi": "Developer"
    }
  }'
```

### Test dengan JavaScript:

```javascript
// Test semua endpoints
async function testAllEndpoints() {
  console.log('Testing health...');
  const health = await hermesBackend.healthCheck();
  console.log('✅ Health:', health);
  
  console.log('Testing submit...');
  const submit = await hermesBackend.submitApplication({
    personal: { nama: "Test", email: "test@email.com", telepon: "08123" },
    company: { namaPT: "PT Test", posisi: "Developer" }
  });
  console.log('✅ Submit:', submit);
  
  console.log('Testing PDF generation...');
  const pdf = await hermesBackend.generatePDF();
  console.log('✅ PDF:', pdf);
}

testAllEndpoints();
```

---

## 🎯 Environment Variables

Create `.env` file (local development):

```env
# API Configuration
API_KEY=your_secret_api_key_here

# Database (optional)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your_supabase_key

# Email (optional)
RESEND_API_KEY=re_your_resend_key

# Storage (optional)
AWS_S3_BUCKET=lamarsaya-files
AWS_ACCESS_KEY=your_aws_key
AWS_SECRET_KEY=your_aws_secret
```

Add ke Vercel:
```bash
vercel env add API_KEY
vercel env add SUPABASE_URL
vercel env add SUPABASE_KEY
```

---

## 📊 Monitoring & Logs

### Lihat logs di Vercel:

1. Buka https://vercel.com/dashboard
2. Pilih project `Lamarsaya`
3. Tab **Logs** → real-time logs
4. Tab **Analytics** → traffic stats

### Add custom logging:

```javascript
export default async function handler(req, res) {
  console.log('[API] Request received:', {
    method: req.method,
    url: req.url,
    timestamp: new Date().toISOString()
  });
  
  // ... your code
  
  console.log('[API] Response sent:', {
    status: 200,
    success: true
  });
}
```

---

## ⚠️ Limitations & Best Practices

### Vercel Limits:
- **Function Timeout:** 10 seconds (hobby), 60 seconds (pro)
- **Request Size:** 4.5 MB
- **Response Size:** 4.5 MB
- **Bandwidth:** 100 GB/month (hobby)

### Best Practices:
1. ✅ Compress attachments before sending
2. ✅ Use pagination for list endpoints
3. ✅ Implement rate limiting
4. ✅ Cache frequently accessed data
5. ✅ Use environment variables for secrets
6. ✅ Add proper error handling
7. ✅ Validate input data
8. ✅ Add CORS headers

---

## 🎉 Kesimpulan

Anda sekarang punya:
- ✅ Backend API di Vercel Serverless Functions
- ✅ Frontend integration dengan Hermes Backend Client
- ✅ Endpoints untuk submit, generate PDF, health check
- ✅ Ready to extend dengan database & email

**Next steps:**
1. Deploy ke Vercel
2. Test semua endpoints
3. (Optional) Add database persistence
4. (Optional) Add email sending
5. (Optional) Add authentication

---

**Happy Coding!** 🚀

Website: https://lamarsaya.vercel.app  
API: https://lamarsaya.vercel.app/api
