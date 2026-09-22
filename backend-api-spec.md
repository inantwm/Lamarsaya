# 🔌 LamarSaya Backend API Specification

## Overview

Backend API untuk LamarSaya yang dapat dipanggil oleh Hermes Agent untuk submit data lamaran kerja, generate PDF di server, dan kirim email otomatis.

---

## 🌐 Base URL

```
Production: https://api.lamarsaya.com
Development: http://localhost:3000
```

---

## 🔑 Authentication

### API Key (Recommended)
```http
Authorization: Bearer YOUR_API_KEY
```

### Optional: JWT Token
```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📡 Endpoints

### 1. Submit Job Application

**POST** `/api/v1/applications`

Submit data lamaran kerja lengkap.

#### Request Body:
```json
{
  "personal": {
    "nama": "Budi Santoso",
    "tempatLahir": "Jakarta",
    "tglLahir": "1995-05-15",
    "pendidikan": "S1 Teknik Informatika",
    "alamat": "Jl. Merdeka No. 10, Jakarta",
    "email": "budi@email.com",
    "telepon": "081234567890"
  },
  "company": {
    "kotaSurat": "Jakarta",
    "tanggalSurat": "2024-01-20",
    "namaPT": "PT Maju Jaya Indonesia",
    "posisi": "Software Engineer"
  },
  "template": {
    "template": "formal",
    "includeCV": true,
    "includePasFoto": true,
    "includeSKCK": false,
    "berkasLain": "Ijazah, Transkrip Nilai"
  },
  "signature": {
    "type": "base64",
    "data": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
  },
  "attachments": [
    {
      "filename": "CV_Budi_Santoso.pdf",
      "type": "application/pdf",
      "data": "base64_encoded_file_data",
      "size": 204800
    }
  ],
  "options": {
    "generatePDF": true,
    "sendEmail": false,
    "saveToDatabase": true
  }
}
```

#### Response Success (201):
```json
{
  "success": true,
  "message": "Lamaran berhasil disubmit",
  "data": {
    "applicationId": "app_abc123xyz",
    "pdfUrl": "https://api.lamarsaya.com/files/app_abc123xyz.pdf",
    "downloadUrl": "https://api.lamarsaya.com/download/app_abc123xyz",
    "createdAt": "2024-01-20T10:30:00Z",
    "expiresAt": "2024-01-27T10:30:00Z"
  }
}
```

#### Response Error (400):
```json
{
  "success": false,
  "error": "Validation error",
  "details": {
    "personal.email": "Email tidak valid",
    "company.namaPT": "Nama perusahaan wajib diisi"
  }
}
```

---

### 2. Generate PDF Only

**POST** `/api/v1/generate-pdf`

Generate PDF tanpa menyimpan ke database.

#### Request Body:
```json
{
  "personal": { ... },
  "company": { ... },
  "template": { ... },
  "signature": { ... },
  "options": {
    "compress": true,
    "dpi": 150,
    "quality": 75
  }
}
```

#### Response Success (200):
```json
{
  "success": true,
  "data": {
    "pdfUrl": "https://api.lamarsaya.com/temp/temp_xyz789.pdf",
    "size": 245760,
    "pages": 5,
    "expiresIn": 3600
  }
}
```

---

### 3. Send Email with Application

**POST** `/api/v1/send-email`

Kirim email lamaran dengan PDF attachment.

#### Request Body:
```json
{
  "applicationId": "app_abc123xyz",
  "emailConfig": {
    "to": "hr@ptabcjaya.com",
    "cc": "budi@email.com",
    "subject": "Lamaran Pekerjaan - Budi Santoso - Software Engineer",
    "body": "Kepada Yth. HRD PT ABC Jaya...",
    "bodyType": "html"
  },
  "attachPDF": true
}
```

#### Response Success (200):
```json
{
  "success": true,
  "message": "Email berhasil dikirim",
  "data": {
    "emailId": "email_xyz456",
    "sentAt": "2024-01-20T10:35:00Z",
    "to": ["hr@ptabcjaya.com"],
    "cc": ["budi@email.com"]
  }
}
```

---

### 4. Get Application by ID

**GET** `/api/v1/applications/:id`

Retrieve data lamaran yang sudah disubmit.

#### Response Success (200):
```json
{
  "success": true,
  "data": {
    "applicationId": "app_abc123xyz",
    "personal": { ... },
    "company": { ... },
    "template": { ... },
    "status": "submitted",
    "pdfUrl": "https://api.lamarsaya.com/files/app_abc123xyz.pdf",
    "createdAt": "2024-01-20T10:30:00Z",
    "updatedAt": "2024-01-20T10:30:00Z"
  }
}
```

---

### 5. List User Applications

**GET** `/api/v1/applications?userId=user123&limit=10&offset=0`

List semua lamaran user.

#### Query Parameters:
- `userId` (required): User ID
- `limit` (optional): Jumlah data per page (default: 10)
- `offset` (optional): Offset untuk pagination (default: 0)
- `status` (optional): Filter by status (submitted, sent, archived)

#### Response Success (200):
```json
{
  "success": true,
  "data": {
    "applications": [
      {
        "applicationId": "app_abc123xyz",
        "company": "PT Maju Jaya",
        "posisi": "Software Engineer",
        "status": "submitted",
        "createdAt": "2024-01-20T10:30:00Z"
      }
    ],
    "pagination": {
      "total": 25,
      "limit": 10,
      "offset": 0,
      "hasNext": true
    }
  }
}
```

---

### 6. Delete Application

**DELETE** `/api/v1/applications/:id`

Hapus data lamaran.

#### Response Success (200):
```json
{
  "success": true,
  "message": "Lamaran berhasil dihapus"
}
```

---

### 7. Upload Attachment

**POST** `/api/v1/upload`

Upload file attachment (CV, foto, dll).

#### Request (multipart/form-data):
```
POST /api/v1/upload
Content-Type: multipart/form-data

file: [binary file data]
type: cv|photo|skck|other
```

#### Response Success (200):
```json
{
  "success": true,
  "data": {
    "fileId": "file_xyz789",
    "filename": "CV_Budi_Santoso.pdf",
    "url": "https://api.lamarsaya.com/files/file_xyz789.pdf",
    "size": 204800,
    "mimeType": "application/pdf",
    "uploadedAt": "2024-01-20T10:30:00Z"
  }
}
```

---

### 8. Get Email Template

**GET** `/api/v1/email-template?template=formal&company=PT+ABC`

Generate template email berdasarkan data.

#### Query Parameters:
- `template`: Template type (formal, operator, fresh)
- `company`: Nama perusahaan
- `position`: Posisi yang dilamar
- `name`: Nama pelamar

#### Response Success (200):
```json
{
  "success": true,
  "data": {
    "subject": "Lamaran Pekerjaan - Budi Santoso - Software Engineer",
    "bodyHtml": "<html>...",
    "bodyText": "Kepada Yth. HRD PT ABC...",
    "signature": "Hormat saya,\nBudi Santoso"
  }
}
```

---

### 9. Health Check

**GET** `/api/v1/health`

Check API status.

#### Response Success (200):
```json
{
  "status": "ok",
  "version": "1.0.0",
  "timestamp": "2024-01-20T10:30:00Z",
  "services": {
    "database": "ok",
    "storage": "ok",
    "email": "ok"
  }
}
```

---

### 10. Batch Submit Applications

**POST** `/api/v1/applications/batch`

Submit multiple applications sekaligus.

#### Request Body:
```json
{
  "applications": [
    {
      "personal": { ... },
      "company": { "namaPT": "PT ABC", "posisi": "Developer" }
    },
    {
      "personal": { ... },
      "company": { "namaPT": "PT XYZ", "posisi": "Engineer" }
    }
  ],
  "options": {
    "generatePDF": true,
    "sendEmail": false
  }
}
```

#### Response Success (200):
```json
{
  "success": true,
  "data": {
    "submitted": 2,
    "failed": 0,
    "applications": [
      {
        "applicationId": "app_001",
        "company": "PT ABC",
        "status": "success"
      },
      {
        "applicationId": "app_002",
        "company": "PT XYZ",
        "status": "success"
      }
    ]
  }
}
```

---

## 🔒 Rate Limiting

```
Limit: 100 requests per hour per API key
Header: X-RateLimit-Remaining: 95
```

---

## 🌍 CORS

```
Access-Control-Allow-Origin: https://inantwm.github.io
Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
```

---

## 📊 Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 429 | Too Many Requests |
| 500 | Internal Server Error |

---

## 🔐 Security

### API Key Generation
```bash
# Generate API key
curl -X POST https://api.lamarsaya.com/api/v1/auth/generate-key \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "app": "hermes-agent"}'
```

### API Key Format
```
Format: ls_live_1234567890abcdefghijklmnopqrstuvwxyz
Prefix: ls_live_ (production) | ls_test_ (development)
```

---

## 📝 Webhook (Optional)

Subscribe to events:

**POST** `/api/v1/webhooks`

```json
{
  "url": "https://your-server.com/webhook",
  "events": ["application.created", "email.sent", "pdf.generated"]
}
```

Webhook payload:
```json
{
  "event": "application.created",
  "data": {
    "applicationId": "app_abc123xyz",
    "timestamp": "2024-01-20T10:30:00Z"
  }
}
```

---

## 🧪 Testing

### cURL Example:
```bash
curl -X POST https://api.lamarsaya.com/api/v1/applications \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "personal": {
      "nama": "Budi Santoso",
      "email": "budi@email.com",
      "telepon": "081234567890"
    },
    "company": {
      "namaPT": "PT ABC",
      "posisi": "Developer"
    }
  }'
```

### Postman Collection:
```
Download: https://api.lamarsaya.com/postman-collection.json
```

---

## 📚 SDK & Libraries

### JavaScript/Node.js:
```javascript
npm install lamarsaya-sdk

const LamarSaya = require('lamarsaya-sdk');
const client = new LamarSaya('YOUR_API_KEY');

await client.submitApplication({
  personal: { ... },
  company: { ... }
});
```

### Python:
```python
pip install lamarsaya

from lamarsaya import Client

client = Client('YOUR_API_KEY')
result = client.submit_application({
    'personal': {...},
    'company': {...}
})
```

---

## 🚀 Next Steps

1. Get API Key from dashboard
2. Test with cURL or Postman
3. Integrate with Hermes Agent
4. Deploy to production

---

## 📞 Support

- Documentation: https://docs.lamarsaya.com
- API Status: https://status.lamarsaya.com
- Email: api@lamarsaya.com

---

**API Version:** v1.0.0  
**Last Updated:** January 2024
