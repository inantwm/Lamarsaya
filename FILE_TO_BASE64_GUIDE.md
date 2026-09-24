# 📦 Convert File ke Base64 - Complete Guide

Panduan lengkap untuk convert file ke base64 agar bisa di-inject ke LamarSaya via Hermes API.

---

## 🌐 Method 1: Browser (Manual - User)

### Via File Input

```html
<!DOCTYPE html>
<html>
<body>
  <input type="file" id="fileInput" />
  <button onclick="convertToBase64()">Convert</button>
  <textarea id="output" rows="10" cols="50"></textarea>

  <script>
    function convertToBase64() {
      const file = document.getElementById('fileInput').files[0];
      const reader = new FileReader();
      
      reader.onloadend = function() {
        const base64 = reader.result;
        document.getElementById('output').value = base64;
        console.log('Base64:', base64);
        
        // Copy to clipboard
        navigator.clipboard.writeText(base64);
        alert('Base64 copied to clipboard!');
      };
      
      reader.readAsDataURL(file);
    }
  </script>
</body>
</html>
```

**Cara pakai:**
1. Save code di atas sebagai `convert.html`
2. Buka di browser
3. Pilih file → klik Convert
4. Base64 otomatis di-copy ke clipboard

---

## 🐍 Method 2: Python

### Simple Script

```python
import base64

def file_to_base64(file_path):
    """Convert file to base64 string"""
    with open(file_path, 'rb') as file:
        file_content = file.read()
        base64_encoded = base64.b64encode(file_content).decode('utf-8')
        
        # Get file extension for mime type
        ext = file_path.split('.')[-1].lower()
        mime_types = {
            'pdf': 'application/pdf',
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'png': 'image/png',
            'doc': 'application/msword',
            'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        }
        
        mime_type = mime_types.get(ext, 'application/octet-stream')
        data_url = f"data:{mime_type};base64,{base64_encoded}"
        
        return data_url

# Example usage
file_path = "CV.pdf"
base64_string = file_to_base64(file_path)
print(base64_string)

# Save to file for easy copy
with open("base64_output.txt", "w") as f:
    f.write(base64_string)

print(f"✅ Saved to base64_output.txt")
```

### Advanced Script (Multiple Files)

```python
import base64
import os

def convert_multiple_files(file_paths):
    """Convert multiple files to base64"""
    results = []
    
    for file_path in file_paths:
        if not os.path.exists(file_path):
            print(f"❌ File not found: {file_path}")
            continue
            
        with open(file_path, 'rb') as file:
            file_content = file.read()
            base64_encoded = base64.b64encode(file_content).decode('utf-8')
            
            filename = os.path.basename(file_path)
            ext = filename.split('.')[-1].lower()
            
            mime_types = {
                'pdf': 'application/pdf',
                'jpg': 'image/jpeg',
                'jpeg': 'image/jpeg',
                'png': 'image/png',
                'doc': 'application/msword',
                'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            }
            
            mime_type = mime_types.get(ext, 'application/octet-stream')
            data_url = f"data:{mime_type};base64,{base64_encoded}"
            
            results.append({
                'filename': filename,
                'type': mime_type,
                'base64': data_url,
                'size': len(file_content)
            })
            
            print(f"✅ {filename} - {len(file_content)} bytes")
    
    return results

# Example usage
files = ["CV.pdf", "foto.jpg", "ijazah.pdf"]
base64_files = convert_multiple_files(files)

# Save as JSON for easy use
import json
with open("files_base64.json", "w") as f:
    json.dump(base64_files, f, indent=2)

print(f"✅ Saved {len(base64_files)} files to files_base64.json")
```

---

## 🟢 Method 3: Node.js

### Simple Script

```javascript
const fs = require('fs');
const path = require('path');

function fileToBase64(filePath) {
  // Read file
  const fileBuffer = fs.readFileSync(filePath);
  
  // Convert to base64
  const base64 = fileBuffer.toString('base64');
  
  // Get mime type
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.pdf': 'application/pdf',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  };
  
  const mimeType = mimeTypes[ext] || 'application/octet-stream';
  const dataUrl = `data:${mimeType};base64,${base64}`;
  
  return dataUrl;
}

// Usage
const filePath = './CV.pdf';
const base64String = fileToBase64(filePath);

console.log('Base64 length:', base64String.length);

// Save to file
fs.writeFileSync('base64_output.txt', base64String);
console.log('✅ Saved to base64_output.txt');
```

### CLI Tool

```javascript
#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

// Get file from command line argument
const filePath = process.argv[2];

if (!filePath) {
  console.error('❌ Usage: node convert.js <file-path>');
  process.exit(1);
}

if (!fs.existsSync(filePath)) {
  console.error('❌ File not found:', filePath);
  process.exit(1);
}

// Convert
const fileBuffer = fs.readFileSync(filePath);
const base64 = fileBuffer.toString('base64');

const ext = path.extname(filePath).toLowerCase();
const mimeTypes = {
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png'
};

const mimeType = mimeTypes[ext] || 'application/octet-stream';
const dataUrl = `data:${mimeType};base64,${base64}`;

// Output
console.log(dataUrl);

// Also save to file
const outputFile = 'base64_output.txt';
fs.writeFileSync(outputFile, dataUrl);
console.error(`✅ Saved to ${outputFile}`);
```

**Usage:**
```bash
node convert.js CV.pdf
```

---

## 💻 Method 4: Command Line (Linux/Mac)

### Using base64 command

```bash
# Basic conversion
base64 CV.pdf > CV_base64.txt

# With mime type (manual)
echo "data:application/pdf;base64,$(base64 CV.pdf)" > CV_dataurl.txt

# One-liner with clipboard (Mac)
echo "data:application/pdf;base64,$(base64 CV.pdf)" | pbcopy

# One-liner with clipboard (Linux)
echo "data:application/pdf;base64,$(base64 CV.pdf)" | xclip -selection clipboard
```

---

## 🪟 Method 5: PowerShell (Windows)

```powershell
# Function to convert file to base64
function ConvertTo-Base64 {
    param(
        [string]$FilePath
    )
    
    # Read file as bytes
    $fileContent = [System.IO.File]::ReadAllBytes($FilePath)
    
    # Convert to base64
    $base64 = [System.Convert]::ToBase64String($fileContent)
    
    # Get mime type
    $extension = [System.IO.Path]::GetExtension($FilePath).ToLower()
    $mimeTypes = @{
        '.pdf' = 'application/pdf'
        '.jpg' = 'image/jpeg'
        '.jpeg' = 'image/jpeg'
        '.png' = 'image/png'
        '.doc' = 'application/msword'
        '.docx' = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    }
    
    $mimeType = $mimeTypes[$extension]
    if (-not $mimeType) { $mimeType = 'application/octet-stream' }
    
    $dataUrl = "data:$mimeType;base64,$base64"
    
    return $dataUrl
}

# Usage
$base64String = ConvertTo-Base64 -FilePath "CV.pdf"
$base64String | Out-File -FilePath "base64_output.txt"

# Copy to clipboard
$base64String | Set-Clipboard

Write-Host "✅ Converted and copied to clipboard"
```

**Quick usage:**
```powershell
# Copy paste function above, then:
ConvertTo-Base64 "C:\path\to\CV.pdf" | Out-File base64.txt
```

---

## 🤖 Method 6: For AI Agents

### Hermes Agent / Windsurf / Cursor

Jika agent punya akses ke file system, bisa pakai function ini:

```javascript
// Agent helper function
async function convertFileForHermes(filePath) {
  const fs = require('fs').promises;
  const path = require('path');
  
  try {
    // Read file
    const buffer = await fs.readFile(filePath);
    const base64 = buffer.toString('base64');
    
    // Get file info
    const filename = path.basename(filePath);
    const ext = path.extname(filePath).toLowerCase();
    
    // Determine mime type
    const mimeTypes = {
      '.pdf': 'application/pdf',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    };
    
    const type = mimeTypes[ext] || 'application/octet-stream';
    const dataUrl = `data:${type};base64,${base64}`;
    
    // Return format ready for hermesAPI.injectFile()
    return {
      base64: dataUrl,
      filename: filename,
      type: type
    };
  } catch (error) {
    throw new Error(`Failed to convert file: ${error.message}`);
  }
}

// Usage in agent
const fileData = await convertFileForHermes('/path/to/CV.pdf');
await hermesAPI.injectFile(fileData);
```

---

## 🌍 Method 7: Online Tools (No Code)

Jika tidak mau coding, bisa pakai online converter:

1. **Base64 Encode** - https://www.base64encode.org/
2. **Base64 Guru** - https://base64.guru/converter/encode/file
3. **Code Beautify** - https://codebeautify.org/file-to-base64-converter

**Cara pakai:**
1. Upload file
2. Convert to Base64
3. Copy hasilnya
4. Tambahkan prefix: `data:application/pdf;base64,` (sesuaikan mime type)

---

## 📋 Mime Type Reference

| File Type | Extension | Mime Type |
|-----------|-----------|-----------|
| PDF | .pdf | `application/pdf` |
| JPEG Image | .jpg, .jpeg | `image/jpeg` |
| PNG Image | .png | `image/png` |
| Word 97-2003 | .doc | `application/msword` |
| Word 2007+ | .docx | `application/vnd.openxmlformats-officedocument.wordprocessingml.document` |
| Excel | .xlsx | `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` |
| Text | .txt | `text/plain` |

---

## 💡 Tips & Best Practices

### 1. File Size Limit
- Browser biasanya limit ~10MB untuk base64 injection
- Untuk file besar, compress dulu

### 2. Format Base64
Always include the data URL prefix:
```
data:[mime-type];base64,[base64-string]
```

Example:
```
data:application/pdf;base64,JVBERi0xLjQKJeLjz9MK...
```

### 3. Testing
Test dulu dengan file kecil (~100KB) sebelum file besar.

### 4. Multiple Files
Untuk upload multiple files, pakai array:
```javascript
hermesAPI.injectFiles([
  { base64: "data:application/pdf;base64,...", filename: "CV.pdf", type: "application/pdf" },
  { base64: "data:image/jpeg;base64,...", filename: "foto.jpg", type: "image/jpeg" }
]);
```

---

## 🧪 Quick Test

### Test dengan sample file:

```javascript
// Create tiny test PDF (base64)
const testPDF = "data:application/pdf;base64,JVBERi0xLjQKJeLjz9MKMyAwIG9iago8PC9UeXBlL1BhZ2UvUGFyZW50IDIgMCBSL1Jlc291cmNlczw8L0ZvbnQ8PC9GMSA1IDAgUj4+Pj4vTWVkaWFCb3hbMCAwIDYxMiA3OTJdL0NvbnRlbnRzIDQgMCBSPj4KZW5kb2JqCjQgMCBvYmoKPDwvTGVuZ3RoIDQ0Pj4Kc3RyZWFtCkJUCi9GMSA3MiBUZgowIDAgVGQKKEhlbGxvIFdvcmxkKSBUagpFVAplbmRzdHJlYW0KZW5kb2JqCjEgMCBvYmoKPDwvVHlwZS9DYXRhbG9nL1BhZ2VzIDIgMCBSPj4KZW5kb2JqCjIgMCBvYmoKPDwvVHlwZS9QYWdlcy9LaWRzWzMgMCBSXS9Db3VudCAxPj4KZW5kb2JqCjUgMCBvYmoKPDwvVHlwZS9Gb250L1N1YnR5cGUvVHlwZTEvQmFzZUZvbnQvSGVsdmV0aWNhPj4KZW5kb2JqCnhyZWYKMCA2CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMDE5NyAwMDAwMCBuIAowMDAwMDAwMjQ2IDAwMDAwIG4gCjAwMDAwMDAwMDkgMDAwMDAgbiAKMDAwMDAwMDEyNiAwMDAwMCBuIAowMDAwMDAwMzAzIDAwMDAwIG4gCnRyYWlsZXIKPDwvU2l6ZSA2L1Jvb3QgMSAwIFI+PgpzdGFydHhyZWYKMzgwCiUlRU9G";

// Test inject
hermesAPI.injectFile({
  base64: testPDF,
  filename: "test.pdf",
  type: "application/pdf"
});
```

---

## 🆘 Troubleshooting

### Error: "Invalid base64"
- Pastikan format: `data:mime-type;base64,xxxxx`
- Pastikan tidak ada newline/spaces di base64 string

### Error: "File too large"
- Compress file dulu
- Atau split jadi beberapa bagian

### Error: "Failed to inject"
- Hard refresh browser (`Ctrl + Shift + R`)
- Check console for detailed error

---

**Rekomendasi:** 
- **User**: Pakai browser method atau online tool
- **Developer**: Pakai Python/Node.js script
- **Agent**: Pakai built-in file system API + converter function

🎯 **Ready to use!** Pilih method yang paling sesuai dengan use case kamu.
