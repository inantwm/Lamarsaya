(() => {
  const form = document.getElementById("formLamaran");
  const previewArea = document.getElementById("previewArea");
  const btnPreview = document.getElementById("btnPreview");
  const badgeStatus = document.getElementById("badgeStatus");

  // ── Auto-Save & Restore Form (localStorage) ───────────
  const SAVE_KEY = "lamarsaya_form_data";
  const SIGNATURE_KEY = "lamarsaya_signature_data";
  const SIGNATURE_MODE_KEY = "lamarsaya_signature_mode";
  const ACTIVE_VIEW_KEY = "lamarsaya_active_view";

  const FORM_FIELDS = [
    { id: "namaPelamar", type: "text" },
    { id: "tempatLahir", type: "text" },
    { id: "tglLahir", type: "text" },
    { id: "pendidikan", type: "text" },
    { id: "alamatPelamar", type: "textarea" },
    { id: "email", type: "text" },
    { id: "telepon", type: "text" },
    { id: "kotaSurat", type: "text" },
    { id: "tanggalSurat", type: "text" },
    { id: "showLampiranCount", type: "checkbox" },
    { id: "namaPT", type: "text" },
    { id: "posisi", type: "text" },
    { id: "berkasLain", type: "text" },
    { id: "template", type: "select" },
    { id: "includeCV", type: "checkbox" },
    { id: "includePasFoto", type: "checkbox" },
    { id: "includeSKCK", type: "checkbox" },
    { id: "sumberInfo", type: "text" },
    { id: "tglInfo", type: "text" },
    { id: "compressPdf", type: "checkbox" },
    { id: "compDpi", type: "text" },
    { id: "compQuality", type: "text" },
    { id: "useSaveDialog", type: "checkbox" },
    { id: "useCustomFilename", type: "checkbox" },
    { id: "filenameFormat", type: "select" },
    { id: "customFilenameText", type: "text" },
    { id: "useCustomEmailSubject", type: "checkbox" },
    { id: "customEmailSubjectText", type: "text" },
  ];

  function saveFormData() {
    const data = {};
    FORM_FIELDS.forEach(({ id, type }) => {
      const el = document.getElementById(id);
      if (!el) return;
      data[id] = type === "checkbox" ? el.checked : el.value;
    });
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      showAutoSaveIndicator();
    } catch (e) { /* storage penuh / private mode */ }
  }

  function showAutoSaveIndicator() {
    const indicator = document.getElementById("autoSaveIndicator");
    if (!indicator) return;
    indicator.classList.add("show");
    setTimeout(() => {
      indicator.classList.remove("show");
    }, 2000);
  }

  function restoreFormData() {
    let raw;
    try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { return; }
    if (!raw) return;
    try {
      const data = JSON.parse(raw);
      FORM_FIELDS.forEach(({ id, type }) => {
        const el = document.getElementById(id);
        if (!el || !(id in data)) return;
        if (type === "checkbox") el.checked = data[id];
        else el.value = data[id];
      });
    } catch (e) { /* data korup, abaikan */ }
  }

  // Simpan tanda tangan ke localStorage
  function saveSignature() {
    try {
      if (signatureMode === 'draw') {
        const sigData = canvas.toDataURL();
        localStorage.setItem(SIGNATURE_KEY, sigData);
      } else {
        localStorage.setItem(SIGNATURE_KEY, uploadedSignatureData);
      }
      localStorage.setItem(SIGNATURE_MODE_KEY, signatureMode);
      showAutoSaveIndicator();
    } catch (e) { /* storage penuh */ }
  }

  // Restore tanda tangan dari localStorage
  function restoreSignature() {
    try {
      const savedMode = localStorage.getItem(SIGNATURE_MODE_KEY);
      const savedSig = localStorage.getItem(SIGNATURE_KEY);
      
      if (!savedSig || savedSig === "data:,") return;

      if (savedMode === 'upload') {
        // Switch to upload tab
        if (tabUpload) tabUpload.click();
        uploadedSignatureData = savedSig;
        uploadPreview.src = savedSig;
        uploadPreview.style.display = 'block';
        clearUploadBtn.style.display = 'block';
        uploadLabel.style.display = 'none';
      } else {
        // Draw mode
        if (tabDraw) tabDraw.click();
        const img = new Image();
        img.onload = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.offsetWidth, canvas.offsetHeight);
        };
        img.src = savedSig;
      }
    } catch (e) { /* error restore */ }
  }

  // Pasang listener auto-save pada setiap field
  FORM_FIELDS.forEach(({ id }) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", saveFormData);
    el.addEventListener("change", saveFormData);
  });

  // Restore data saat load
  restoreFormData();

  // Sync custom dropdowns after autosave restore
  setTimeout(function () {
    document.querySelectorAll('.custom-dropdown').forEach(function (dropdownEl) {
      var targetId = dropdownEl.getAttribute('data-target');
      var selectEl = targetId ? document.getElementById(targetId) : null;
      if (!selectEl) return;
      var currentVal = selectEl.value;
      var options = dropdownEl.querySelectorAll('.cd-option');
      var labelEl = dropdownEl.querySelector('.cd-label');
      options.forEach(function (o) {
        if (o.getAttribute('data-value') === currentVal) {
          var name = o.querySelector('.cd-option-name').textContent.trim();
          if (labelEl) labelEl.textContent = name;
          o.classList.add('selected');
          o.setAttribute('aria-selected', 'true');
        } else {
          o.classList.remove('selected');
          o.setAttribute('aria-selected', 'false');
        }
      });
    });
  }, 0);

  // 2. Signature Logic
  const canvas = document.getElementById("signaturePad");
  const ctx = canvas.getContext("2d");
  const clearBtn = document.getElementById("clearTtd");

  function resizeCanvas() {
    if (!canvas) return;
    const ratio = window.devicePixelRatio || 1;
    const oldData = canvas.toDataURL();
    canvas.width = canvas.offsetWidth * ratio;
    canvas.height = canvas.offsetHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.strokeStyle = "#000";
    if (oldData !== "data:,") {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, canvas.offsetWidth, canvas.offsetHeight);
      img.src = oldData;
    }
  }
  window.onresize = resizeCanvas;
  resizeCanvas();

  let drawing = false;
  const getPos = (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
    const y = (e.touches ? e.touches[0].clientY : e.clientY) - r.top;
    return { x, y };
  };

  canvas.onmousedown = (e) => { drawing = true; ctx.beginPath(); const p = getPos(e); ctx.moveTo(p.x, p.y); };
  canvas.onmousemove = (e) => { if (!drawing) return; e.preventDefault(); const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); };
  canvas.onmouseup = () => { drawing = false; saveSignature(); };
  canvas.ontouchstart = (e) => { drawing = true; ctx.beginPath(); const p = getPos(e); ctx.moveTo(p.x, p.y); };
  canvas.ontouchmove = (e) => { if (!drawing) return; e.preventDefault(); const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); };
  canvas.ontouchend = () => { drawing = false; saveSignature(); };
  clearBtn.onclick = () => { 
    ctx.clearRect(0, 0, canvas.width, canvas.height); 
    saveSignature(); 
  };

  // ── Signature Tab & Upload Logic ───────────────
  let signatureMode = 'draw';
  let uploadedSignatureData = '';

  const tabDraw = document.getElementById('tabDrawTtd');
  const tabUpload = document.getElementById('tabUploadTtd');
  const drawArea = document.getElementById('ttdDrawArea');
  const uploadArea = document.getElementById('ttdUploadArea');
  const uploadInput = document.getElementById('uploadTtdInput');
  const uploadPreview = document.getElementById('uploadTtdPreview');
  const clearUploadBtn = document.getElementById('clearUploadTtd');
  const uploadLabel = document.getElementById('uploadTtdLabel');

  if (tabDraw && tabUpload) {
    tabDraw.onclick = () => {
      signatureMode = 'draw';
      tabDraw.style.background = '#eff6ff'; tabDraw.style.color = '#2563eb'; tabDraw.style.borderColor = '#2563eb';
      tabUpload.style.background = 'transparent'; tabUpload.style.color = 'inherit'; tabUpload.style.borderColor = 'transparent';
      drawArea.style.display = 'block'; uploadArea.style.display = 'none';
      resizeCanvas();
      localStorage.setItem(SIGNATURE_MODE_KEY, 'draw');
    };
    tabUpload.onclick = () => {
      signatureMode = 'upload';
      tabUpload.style.background = '#eff6ff'; tabUpload.style.color = '#2563eb'; tabUpload.style.borderColor = '#2563eb';
      tabDraw.style.background = 'transparent'; tabDraw.style.color = 'inherit'; tabDraw.style.borderColor = 'transparent';
      uploadArea.style.display = 'flex'; drawArea.style.display = 'none';
      localStorage.setItem(SIGNATURE_MODE_KEY, 'upload');
    };
  }

  if (uploadInput) {
    uploadInput.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        uploadedSignatureData = ev.target.result;
        uploadPreview.src = uploadedSignatureData;
        uploadPreview.style.display = 'block';
        clearUploadBtn.style.display = 'block';
        uploadLabel.style.display = 'none';
        saveSignature();
      };
      reader.readAsDataURL(file);
    };
  }

  if (clearUploadBtn) {
    clearUploadBtn.onclick = () => {
      uploadedSignatureData = '';
      uploadInput.value = '';
      uploadPreview.style.display = 'none';
      uploadPreview.src = '';
      clearUploadBtn.style.display = 'none';
      uploadLabel.style.display = 'flex';
      saveSignature();
    };
  }

  const getSignatureData = () => {
    if (signatureMode === 'draw') {
      // Check if canvas is empty
      const blank = document.createElement('canvas');
      blank.width = canvas.width;
      blank.height = canvas.height;
      if (canvas.toDataURL() === blank.toDataURL()) return "data:,";
      return canvas.toDataURL();
    }
    return uploadedSignatureData || "data:,";
  };

  // ── Extra Info Visibility Logic ───────────────
  const templateSelect = document.getElementById("template");
  const extraInfoLowongan = document.getElementById("extraInfoLowongan");

  function updateExtraInfoVisibility() {
    const emailTemplate = document.getElementById("emailTemplateType") ? document.getElementById("emailTemplateType").value : "";
    const isEmailView = document.querySelector(".nav-view-link[data-view='email']") ? document.querySelector(".nav-view-link[data-view='email']").classList.contains("active") : false;

    if (templateSelect.value === "operatoraja" || (isEmailView && (emailTemplate === "v1" || emailTemplate === "v2" || emailTemplate === "v3"))) {
      extraInfoLowongan.style.display = "block";
    } else {
      extraInfoLowongan.style.display = "none";
    }
  }

  templateSelect.addEventListener("change", updateExtraInfoVisibility);
  if (document.getElementById("emailTemplateType")) {
    document.getElementById("emailTemplateType").addEventListener("change", updateExtraInfoVisibility);
  }
  // Panggil sekali saat load (setelah restoreFormData)
  updateExtraInfoVisibility();

  // ── Compression Logic UI ───────────────
  const compressPdfCheckbox = document.getElementById("compressPdf");
  const compressionOptions = document.getElementById("compressionOptions");

  function updateCompressionUI() {
    if (compressPdfCheckbox.checked) {
      compressionOptions.style.display = "block";
    } else {
      compressionOptions.style.display = "none";
    }
  }

  compressPdfCheckbox.addEventListener("change", updateCompressionUI);
  updateCompressionUI();
  [["compDpi","compDpiVal"],["compQuality","compQualityVal"]].forEach(([id,vid])=>{
    const el=document.getElementById(id), lab=document.getElementById(vid);
    if(!el) return;
    const sync=()=>{ if(lab) lab.textContent=el.value;
      const p=(el.value-el.min)/(el.max-el.min)*100; el.style.setProperty("--fill",p+"%"); };
    el.addEventListener("input",sync); sync();
  });

  // ── Custom Filename Logic UI ───────────────
  const useCustomFilenameCheckbox = document.getElementById("useCustomFilename");
  const customFilenameOptions = document.getElementById("customFilenameOptions");
  const filenameFormatSelect = document.getElementById("filenameFormat");
  const customFilenameInput = document.getElementById("customFilenameInput");
  const customFilenameText = document.getElementById("customFilenameText");
  const filenamePreview = document.getElementById("filenamePreview");

  function updateCustomFilenameUI() {
    if (useCustomFilenameCheckbox.checked) {
      customFilenameOptions.style.display = "block";
      updateFilenamePreview();
    } else {
      customFilenameOptions.style.display = "none";
    }
  }

  function updateFilenameFormatUI() {
    if (filenameFormatSelect.value === "custom") {
      customFilenameInput.style.display = "block";
    } else {
      customFilenameInput.style.display = "none";
    }
    updateFilenamePreview();
  }

  function updateFilenamePreview() {
    const nama = document.getElementById("namaPelamar").value || "Nama";
    const posisi = document.getElementById("posisi").value || "Posisi";
    const pt = document.getElementById("namaPT").value || "Perusahaan";
    
    let preview = "";
    
    if (!useCustomFilenameCheckbox.checked) {
      preview = `Lamaran Pekerjaan_${nama}_${pt}_${posisi}.pdf`;
    } else {
      const format = filenameFormatSelect.value;
      
      switch(format) {
        case "default":
          preview = `Lamaran Pekerjaan - ${nama} - ${pt} - ${posisi}.pdf`;
          break;
        case "nama-posisi-pt":
          preview = `${nama} - ${posisi} - ${pt}.pdf`;
          break;
        case "posisi-nama":
          preview = `${posisi} - ${nama}.pdf`;
          break;
        case "pt-posisi-nama":
          preview = `${pt} - ${posisi} - ${nama}.pdf`;
          break;
        case "nama-pt":
          preview = `${nama} - ${pt}.pdf`;
          break;
        case "custom":
          const customName = customFilenameText.value.trim();
          preview = customName ? `${customName}.pdf` : "Nama_File_Kustom.pdf";
          break;
        default:
          preview = `Lamaran Pekerjaan - ${nama} - ${posisi}.pdf`;
      }
    }
    
    filenamePreview.textContent = preview;
  }

  function getFilename() {
    const nama = document.getElementById("namaPelamar").value || "Nama";
    const posisi = document.getElementById("posisi").value || "Posisi";
    const pt = document.getElementById("namaPT").value || "Perusahaan";
    
    if (!useCustomFilenameCheckbox.checked) {
      return `Lamaran Pekerjaan_${nama}_${pt}_${posisi}.pdf`;
    }
    
    const format = filenameFormatSelect.value;
    
    switch(format) {
      case "default":
        return `Lamaran Pekerjaan_${nama}_${pt}_${posisi}.pdf`;
      case "nama-posisi-pt":
        return `${nama} - ${posisi} - ${pt}.pdf`;
      case "posisi-nama":
        return `${posisi} - ${nama}.pdf`;
      case "pt-posisi-nama":
        return `${pt} - ${posisi} - ${nama}.pdf`;
      case "nama-pt":
        return `${nama} - ${pt}.pdf`;
      case "custom":
        const customName = customFilenameText.value.trim();
        return customName ? `${customName}.pdf` : `Lamaran Pekerjaan_${nama}_${pt}_${posisi}.pdf`;
      default:
        return `Lamaran Pekerjaan_${nama}_${pt}_${posisi}.pdf`;
    }
  }

  useCustomFilenameCheckbox.addEventListener("change", updateCustomFilenameUI);
  filenameFormatSelect.addEventListener("change", updateFilenameFormatUI);
  customFilenameText.addEventListener("input", updateFilenamePreview);
  
  // Update preview when relevant fields change
  document.getElementById("namaPelamar").addEventListener("input", updateFilenamePreview);
  document.getElementById("posisi").addEventListener("input", updateFilenamePreview);
  document.getElementById("namaPT").addEventListener("input", updateFilenamePreview);
  
  updateCustomFilenameUI();
  updateFilenameFormatUI();

  // ── Custom Email Subject Logic UI ───────────────
  const useCustomEmailSubjectCheckbox = document.getElementById("useCustomEmailSubject");
  const customEmailSubjectInput = document.getElementById("customEmailSubjectInput");
  const customEmailSubjectText = document.getElementById("customEmailSubjectText");
  const emailSubjectPreview = document.getElementById("emailSubjectPreview");

  function updateCustomEmailSubjectUI() {
    if (useCustomEmailSubjectCheckbox && useCustomEmailSubjectCheckbox.checked) {
      customEmailSubjectInput.style.display = "block";
      updateEmailSubjectPreview();
    } else {
      if (customEmailSubjectInput) customEmailSubjectInput.style.display = "none";
      updateEmailSubjectPreview();
    }
  }

  function updateEmailSubjectPreview() {
    const nama = document.getElementById("namaPelamar").value || "Nama";
    const posisi = document.getElementById("posisi").value || "Posisi";
    
    let preview = "";
    
    if (!useCustomEmailSubjectCheckbox || !useCustomEmailSubjectCheckbox.checked) {
      preview = `Lamaran Pekerjaan - ${nama} - ${posisi}`;
    } else {
      const customSubject = customEmailSubjectText.value.trim();
      preview = customSubject ? customSubject : `Lamaran Pekerjaan - ${nama} - ${posisi}`;
    }
    
    if (emailSubjectPreview) {
      emailSubjectPreview.textContent = preview;
    }
  }

  function getEmailSubject() {
    const nama = document.getElementById("namaPelamar").value || "Nama";
    const posisi = document.getElementById("posisi").value || "Posisi";
    
    if (!useCustomEmailSubjectCheckbox || !useCustomEmailSubjectCheckbox.checked) {
      return `Lamaran Pekerjaan - ${nama} - ${posisi}`;
    }
    
    const customSubject = customEmailSubjectText.value.trim();
    return customSubject ? customSubject : `Lamaran Pekerjaan - ${nama} - ${posisi}`;
  }

  if (useCustomEmailSubjectCheckbox) {
    useCustomEmailSubjectCheckbox.addEventListener("change", updateCustomEmailSubjectUI);
  }
  if (customEmailSubjectText) {
    customEmailSubjectText.addEventListener("input", updateEmailSubjectPreview);
  }
  
  // Update preview when relevant fields change
  document.getElementById("namaPelamar").addEventListener("input", updateEmailSubjectPreview);
  document.getElementById("posisi").addEventListener("input", updateEmailSubjectPreview);
  
  updateCustomEmailSubjectUI();

  // ── IndexedDB Setup for File Storage ───────────────
  const DB_NAME = "LamarSayaDB";
  const DB_VERSION = 1;
  const STORE_NAME = "files";
  let db = null;

  // Initialize IndexedDB
  function initDB() {
    return new Promise((resolve, reject) => {
      console.log("🔧 Initializing IndexedDB...");
      
      if (!window.indexedDB) {
        console.error("❌ IndexedDB not supported in this browser");
        reject(new Error("IndexedDB not supported"));
        return;
      }
      
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      
      request.onerror = (event) => {
        console.error("❌ IndexedDB error:", event.target.error);
        reject(request.error);
      };
      
      request.onsuccess = (event) => {
        db = event.target.result;
        console.log("✅ IndexedDB initialized successfully");
        
        // Handle database errors
        db.onerror = (event) => {
          console.error("Database error:", event.target.error);
        };
        
        resolve(db);
      };
      
      request.onupgradeneeded = (event) => {
        console.log("🔄 Upgrading database schema...");
        const db = event.target.result;
        
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const objectStore = db.createObjectStore(STORE_NAME, { 
            keyPath: "id", 
            autoIncrement: true 
          });
          console.log("✅ Object store created:", STORE_NAME);
        }
      };
      
      request.onblocked = () => {
        console.warn("⚠️ Database upgrade blocked. Close other tabs using this app.");
      };
    });
  }

  // Save files to IndexedDB
  async function saveFilesToDB(files) {
    try {
      if (!db) await initDB();
      
      // IMPORTANT: Process all files BEFORE creating transaction
      // to avoid TransactionInactiveError
      console.log("📦 Processing files to ArrayBuffer...");
      const processedFiles = [];
      
      for (const file of files) {
        try {
          const fileData = {
            name: file.name,
            type: file.type,
            size: file.size,
            lastModified: file.lastModified,
            data: await file.arrayBuffer() // Process BEFORE transaction
          };
          processedFiles.push(fileData);
          console.log(`  ✓ Processed: ${file.name} (${formatFileSize(file.size)})`);
        } catch (e) {
          console.error(`  ✗ Error processing file ${file.name}:`, e);
          throw e;
        }
      }
      
      console.log(`✅ All ${processedFiles.length} files processed, creating transaction...`);
      
      // NOW create transaction and save
      return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], "readwrite");
        const store = transaction.objectStore(STORE_NAME);
        
        transaction.oncomplete = () => {
          console.log("✅ Transaction completed - Files saved to IndexedDB");
          resolve();
        };
        
        transaction.onerror = (event) => {
          console.error("❌ Transaction error:", event.target.error);
          reject(transaction.error);
        };
        
        transaction.onabort = (event) => {
          console.error("❌ Transaction aborted:", event.target.error);
          reject(new Error("Transaction aborted"));
        };
        
        // Clear existing files first
        try {
          store.clear();
          console.log("  🗑️ Cleared old files");
        } catch (e) {
          console.error("Error clearing store:", e);
        }
        
        // Add all processed files (synchronously now)
        for (const fileData of processedFiles) {
          try {
            store.add(fileData);
            console.log(`  💾 Added to store: ${fileData.name}`);
          } catch (e) {
            console.error(`  ✗ Error adding ${fileData.name}:`, e);
            reject(e);
            return;
          }
        }
        
        console.log("  ⏳ Waiting for transaction to complete...");
      });
    } catch (error) {
      console.error("❌ Error in saveFilesToDB:", error);
      throw error;
    }
  }

  // Load files from IndexedDB
  async function loadFilesFromDB() {
    try {
      if (!db) await initDB();
      const transaction = db.transaction([STORE_NAME], "readonly");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();
      
      return new Promise((resolve, reject) => {
        request.onsuccess = () => {
          const filesData = request.result;
          console.log(`📂 Loaded ${filesData.length} files from IndexedDB`);
          
          const files = filesData.map(fileData => {
            const blob = new Blob([fileData.data], { type: fileData.type });
            return new File([blob], fileData.name, {
              type: fileData.type,
              lastModified: fileData.lastModified
            });
          });
          resolve(files);
        };
        request.onerror = () => {
          console.error("Error loading files:", request.error);
          reject(request.error);
        };
      });
    } catch (error) {
      console.error("Error in loadFilesFromDB:", error);
      return []; // Return empty array on error
    }
  }

  // Clear files from IndexedDB
  async function clearFilesFromDB() {
    try {
      if (!db) await initDB();
      
      return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], "readwrite");
        const store = transaction.objectStore(STORE_NAME);
        
        transaction.oncomplete = () => {
          console.log("✅ All files cleared from IndexedDB");
          resolve();
        };
        transaction.onerror = () => {
          console.error("Error clearing files:", transaction.error);
          reject(transaction.error);
        };
        
        store.clear();
      });
    } catch (error) {
      console.error("Error in clearFilesFromDB:", error);
      throw error;
    }
  }

  // ── File List Manager Logic ───────────────
  let selectedFiles = [];
  const btnAddFiles = document.getElementById("btnAddFiles");
  const multiFileInp = document.getElementById("multiFileInp");
  const fileListContainer = document.getElementById("fileListContainer");
  const noFilesMsg = document.getElementById("noFilesMsg");

  // Berkas yang animasi progresnya sudah selesai (per render tidak diulang)
  const fuDoneFiles = new Set();
  function fuFileKey(file) { return file.name + "|" + file.size + "|" + (file.lastModified || 0); }

  function renderFileList() {
    rebuildPages();
    fileListContainer.innerHTML = "";
    if (selectedFiles.length === 0) {
      fileListContainer.appendChild(noFilesMsg);
      return;
    }

    selectedFiles.forEach((file, index) => {
      const row = document.createElement("div");
      row.className = "fu-item";

      const main = document.createElement("div");
      main.className = "fu-item-main";

      const icon = document.createElement("span");
      icon.className = "fu-file-icon";
      icon.innerHTML = '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>';

      const meta = document.createElement("div");
      meta.className = "fu-file-meta";

      const name = document.createElement("span");
      name.className = "fu-file-name";
      name.textContent = `${index + 1}. ${file.name}`;
      name.title = file.name;

      const sub = document.createElement("p");
      sub.className = "fu-file-sub";
      const sizeSpan = document.createElement("span");
      sizeSpan.textContent = formatFileSize(file.size);
      const pct = document.createElement("span");
      pct.className = "fu-pct";
      pct.textContent = "0%";
      sub.appendChild(sizeSpan);
      sub.appendChild(document.createTextNode(" \u00B7 "));
      sub.appendChild(pct);

      meta.appendChild(name);
      meta.appendChild(sub);

      const btnRemove = document.createElement("button");
      btnRemove.type = "button";
      btnRemove.className = "fu-remove";
      btnRemove.setAttribute("aria-label", "Hapus berkas");
      btnRemove.innerHTML = '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>';
      btnRemove.onclick = async () => {
        console.log(`\uD83D\uDDD1\uFE0F Removing file: ${file.name}`);
        fuDoneFiles.delete(fuFileKey(file));
        selectedFiles.splice(index, 1);
        renderFileList();

        try {
          await saveFilesToDB(selectedFiles);
          showAutoSaveIndicator();
          console.log("\u2705 File removed and IndexedDB updated");
        } catch (error) {
          console.error("\u274C Error updating IndexedDB after remove:", error);
          // Don't show alert for remove errors, just log
        }
      };

      main.appendChild(icon);
      main.appendChild(meta);
      main.appendChild(btnRemove);

      const track = document.createElement("div");
      track.className = "fu-bar-track";
      const bar = document.createElement("div");
      bar.className = "fu-bar";
      track.appendChild(bar);

      row.appendChild(main);
      row.appendChild(track);
      fileListContainer.appendChild(row);

      // Progres: berkas lama/restore langsung Selesai; berkas baru dianimasikan 0 -> 100%
      const key = fuFileKey(file);
      if (fuDoneFiles.has(key)) {
        bar.style.width = "100%";
        pct.textContent = "Selesai";
        pct.classList.add("fu-done");
      } else {
        let prog = 0;
        const iv = setInterval(() => {
          if (!document.body.contains(row)) { clearInterval(iv); return; }
          prog = Math.min(100, prog + Math.random() * 18);
          bar.style.width = prog + "%";
          pct.textContent = Math.round(prog) + "%";
          if (prog >= 100) {
            clearInterval(iv);
            fuDoneFiles.add(key);
            pct.textContent = "Selesai";
            pct.classList.add("fu-done");
          }
        }, 200);
      }
    });
  }


  // ── Organizer berkas per halaman (slider) ───────────────
  let pageState = [{ kind: "surat", label: "Surat", rot: 0 }];
  let orgBuilding = false;
  async function rebuildPages() {
    if (orgBuilding) return; orgBuilding = true;
    try {
      const pages = [{ kind: "surat", label: "Surat", rot: 0 }];
      for (let fi = 0; fi < selectedFiles.length; fi++) {
        const file = selectedFiles[fi];
        const ext = file.name.split(".").pop().toLowerCase();
        let count = 1;
        if (ext === "pdf" && window.PDFLib) {
          try { count = (await window.PDFLib.PDFDocument.load(await file.arrayBuffer())).getPageCount(); } catch (e) {}
        }
        for (let p = 0; p < count; p++)
          pages.push({ kind: "file", fileIdx: fi, pageIdx: p, label: file.name.replace(/\.[^.]+$/, ""), rot: 0 });
      }
      pageState = pages; renderOrganizer();
    } finally { orgBuilding = false; }
  }
  function renderOrganizer() {
    const slider = document.getElementById("orgSlider");
    if (!slider) return;
    // Panah slider hanya bila ada halaman berkas (selain Surat);
    // tanpa berkas panah absolute-nya jatuh menimpa tombol Preview/Download.
    const hasBerkas = pageState.some(pg => pg.kind === "file");
    ["orgPrev","orgNext"].forEach(id => {
      const b = document.getElementById(id);
      if (b) b.hidden = !hasBerkas;
    });
    // HP: tampilkan 4 halaman dulu, sisanya dibuka lewat tombol
    let more = document.getElementById("orgMore");
    if (!more) {
      more = document.createElement("button");
      more.type = "button"; more.id = "orgMore"; more.className = "org-more";
      slider.classList.add("collapsed"); slider.parentElement.after(more);
    }
    const label = () => {
      const shut = slider.classList.contains("collapsed");
      more.textContent = shut ? `Tampilkan semua (${pageState.length} halaman) ▾` : "Ringkas ▴";
      more.setAttribute("aria-expanded", String(!shut));
    };
    more.hidden = pageState.length <= 4;
    more.onclick = () => {
      slider.classList.toggle("collapsed"); label();
      if (slider.classList.contains("collapsed")) slider.scrollIntoView({ block: "nearest" });
    };
    label();
    scheduleSize();
    slider.innerHTML = "";
    pageState.forEach((pg, i) => {
      const card = document.createElement("div"); card.className = "org-card"; card.draggable = true;
      card.innerHTML = `<div class="org-thumb">
          <img class="org-img" alt="" style="display:none">
          <span class="org-placeholder"><b></b>
          <span class="org-lines"><i></i><i></i><i></i><i></i><i></i></span></span>
          <span class="org-handle" title="Seret untuk memindah">⠿</span>
          <span class="org-num">${i+1}</span></div>
        <div class="org-label"></div>
        <div class="org-sub"></div>
        <div class="org-tools"><button type="button" data-a="left" class="" title="Pindah ke sebelumnya" aria-label="Pindah ke sebelumnya"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></button><button type="button" data-a="rot" class="" title="Putar" aria-label="Putar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7M21 4v5h-5"/></svg></button><button type="button" data-a="del" class="org-del" title="Hapus" aria-label="Hapus"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button><button type="button" data-a="right" class="" title="Pindah ke berikutnya" aria-label="Pindah ke berikutnya"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg></button></div>`;
      card.dataset.i = i;
      card.querySelector(".org-placeholder b").textContent = pg.label.slice(0,14).toUpperCase();
      const nameEl = card.querySelector(".org-label");
      nameEl.textContent = nameEl.title = pg.label;
      const total = pageState.filter(x => x.kind === pg.kind && x.fileIdx === pg.fileIdx).length;
      card.querySelector(".org-sub").textContent =
        pg.kind !== "file" ? "Surat lamaran" : total > 1 ? `Halaman ${pg.pageIdx + 1} dari berkas` : "Lampiran";
      card.querySelector('[data-a="left"]').disabled = i === 0;
      card.querySelector('[data-a="right"]').disabled = i === pageState.length - 1;
      // Seret lewat pegangan: jalan untuk sentuhan (HP) maupun mouse
      const handle = card.querySelector(".org-handle");
      handle.onclick = e => e.stopPropagation();
      handle.onpointerdown = e => {
        e.preventDefault(); handle.setPointerCapture(e.pointerId);
        card.classList.add("dragging");
        let over = null;
        const clear = () => over && over.classList.remove("drop-target");
        handle.onpointermove = ev => {
          clear();
          over = document.elementFromPoint(ev.clientX, ev.clientY)?.closest(".org-card");
          if (over && over !== card) over.classList.add("drop-target");
        };
        const end = ev => {
          handle.onpointermove = handle.onpointerup = handle.onpointercancel = null;
          clear(); card.classList.remove("dragging");
          if (ev.type === "pointerup" && over && over !== card) {
            const [moved] = pageState.splice(i, 1);
            pageState.splice(+over.dataset.i, 0, moved); renderOrganizer();
          }
        };
        handle.onpointerup = handle.onpointercancel = end;
      };
      card.querySelectorAll("button").forEach(b => b.onclick = () => {
        const a = b.dataset.a;
        if (a === "rot") pg.rot = (pg.rot + 90) % 360;
        if (a === "del") pageState.splice(i, 1);
        if (a === "left" && i > 0) [pageState[i-1], pageState[i]] = [pageState[i], pageState[i-1]];
        if (a === "right" && i < pageState.length-1) [pageState[i+1], pageState[i]] = [pageState[i], pageState[i+1]];
        renderOrganizer();
      });
      card.ondragstart = e => e.dataTransfer.setData("text/plain", i);
      card.ondragover = e => e.preventDefault();
      card.ondrop = e => { e.preventDefault();
        const from = +e.dataTransfer.getData("text/plain");
        const [moved] = pageState.splice(from, 1); pageState.splice(i, 0, moved); renderOrganizer(); };
      const thumbEl = card.querySelector(".org-thumb");
      thumbEl.title = "Klik untuk melihat halaman";
      thumbEl.onclick = () => openPagePreview(pg, i);
      slider.appendChild(card);
      fillOrgThumb(pg, card);
    });
  }

  // Thumbnail halaman asli (PDF via pdf.js, gambar via object URL)
  const orgThumbCache = new Map(); const orgDocCache = new Map(); let orgWorkerPromise = null;
  async function fillOrgThumb(pg, card) {
    const thumb = card.querySelector(".org-thumb");
    // Surat = A4 potret; halaman berkas mengikuti rasio aslinya (di-set setelah render)
    if (pg.kind !== "file") { return; }
    const file = selectedFiles[pg.fileIdx]; if (!file) return;
    const img = card.querySelector(".org-img"); const ph = card.querySelector(".org-placeholder");
    const key = [file.name, file.size, file.lastModified || 0, pg.pageIdx, pg.rot].join("|");
    try {
      let entry = orgThumbCache.get(key);
      if (!entry) {
        const ext = file.name.split(".").pop().toLowerCase();
        if (["png","jpg","jpeg","webp","gif"].includes(ext)) {
          const bmp = await createImageBitmap(file);
          const swap = pg.rot % 180 !== 0;
          const cv = document.createElement("canvas");
          cv.width = swap ? bmp.height : bmp.width;
          cv.height = swap ? bmp.width : bmp.height;
          const ctx = cv.getContext("2d");
          ctx.translate(cv.width/2, cv.height/2);
          ctx.rotate(pg.rot * Math.PI/180);
          ctx.drawImage(bmp, -bmp.width/2, -bmp.height/2);
          entry = { url: cv.toDataURL("image/jpeg", 0.82), ratio: cv.width + " / " + cv.height };
        } else if (ext === "pdf" && window.pdfjsLib) {
          if (!orgWorkerPromise) orgWorkerPromise = fetch(
            "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js")
            .then(r => r.blob()).then(b => URL.createObjectURL(b));
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = await orgWorkerPromise;
          const dkey = [file.name, file.size, file.lastModified || 0].join("|");
          if (!orgDocCache.has(dkey))
            orgDocCache.set(dkey, window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise);
          const pdf = await orgDocCache.get(dkey);
          const page = await pdf.getPage(pg.pageIdx + 1);
          const vp0 = page.getViewport({ scale: 1, rotation: pg.rot });
          const vp = page.getViewport({ scale: 360 / vp0.width, rotation: pg.rot });
          const cv = document.createElement("canvas");
          cv.width = vp.width; cv.height = vp.height;
          await page.render({ canvasContext: cv.getContext("2d"), viewport: vp }).promise;
          entry = { url: cv.toDataURL("image/jpeg", 0.82), ratio: vp0.width + " / " + vp0.height };
        } else return;
        orgThumbCache.set(key, entry);
      }
      if (!card.isConnected) return;
      img.src = entry.url; img.style.display = "block"; if (ph) ph.style.display = "none";
    } catch (e) { console.warn("[organizer] thumbnail gagal:", e); }
  }
  // Preview halaman besar saat thumbnail dipencet
  async function renderPageLarge(pg) {
    const file = selectedFiles[pg.fileIdx]; if (!file) return null;
    const ext = file.name.split(".").pop().toLowerCase();
    if (["png","jpg","jpeg","webp","gif"].includes(ext)) {
      const bmp = await createImageBitmap(file);
      const swap = pg.rot % 180 !== 0;
      const cv = document.createElement("canvas");
      cv.width = swap ? bmp.height : bmp.width;
      cv.height = swap ? bmp.width : bmp.height;
      const ctx = cv.getContext("2d");
      ctx.translate(cv.width/2, cv.height/2);
      ctx.rotate(pg.rot * Math.PI/180);
      ctx.drawImage(bmp, -bmp.width/2, -bmp.height/2);
      return cv.toDataURL("image/jpeg", 0.9);
    }
    if (ext === "pdf" && window.pdfjsLib) {
      if (!orgWorkerPromise) orgWorkerPromise = fetch(
        "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js")
        .then(r => r.blob()).then(b => URL.createObjectURL(b));
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = await orgWorkerPromise;
      const dkey = [file.name, file.size, file.lastModified || 0].join("|");
      if (!orgDocCache.has(dkey))
        orgDocCache.set(dkey, window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise);
      const pdf = await orgDocCache.get(dkey);
      const page = await pdf.getPage(pg.pageIdx + 1);
      const vp0 = page.getViewport({ scale: 1, rotation: pg.rot });
      const vp = page.getViewport({ scale: Math.min(1400 / vp0.width, 3), rotation: pg.rot });
      const cv = document.createElement("canvas");
      cv.width = vp.width; cv.height = vp.height;
      await page.render({ canvasContext: cv.getContext("2d"), viewport: vp }).promise;
      return cv.toDataURL("image/jpeg", 0.9);
    }
    return null;
  }
  async function openPagePreview(pg, i) {
    if (pg.kind !== "file") {
      document.getElementById("btnPreview")?.click();
      document.getElementById("preview-section")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    let overlay = document.getElementById("orgLightbox");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "orgLightbox"; overlay.className = "org-lightbox";
      overlay.innerHTML = `<div class="org-lb-head"><span class="org-lb-title"></span>
        <button type="button" class="org-lb-close" aria-label="Tutup preview">✕</button></div>
        <div class="org-lb-body"><p class="org-lb-loading">Memuat halaman…</p>
        <img class="org-lb-img" alt="Preview halaman" style="display:none"></div>`;
      document.body.appendChild(overlay);
      overlay.addEventListener("click", e => {
        if (e.target === overlay || e.target.closest(".org-lb-close")) overlay.style.display = "none";
      });
      document.addEventListener("keydown", e => {
        if (e.key === "Escape") overlay.style.display = "none";
      });
    }
    overlay.querySelector(".org-lb-title").textContent = `Halaman ${i+1} — ${pg.label}`;
    const img = overlay.querySelector(".org-lb-img");
    const loading = overlay.querySelector(".org-lb-loading");
    img.style.display = "none"; loading.style.display = "block";
    loading.textContent = "Memuat halaman…";
    overlay.style.display = "flex";
    try {
      const url = await renderPageLarge(pg);
      if (!url) { loading.textContent = "Preview halaman ini tidak tersedia."; return; }
      img.src = url; img.style.display = "block"; loading.style.display = "none";
    } catch (e) {
      console.warn("[organizer] preview gagal:", e);
      loading.textContent = "Preview halaman gagal dimuat.";
    }
  }
  document.getElementById("orgPrev")?.addEventListener("click", () =>
    document.getElementById("orgSlider")?.scrollBy({ left: -300, behavior: "smooth" }));
  document.getElementById("orgNext")?.addEventListener("click", () =>
    document.getElementById("orgSlider")?.scrollBy({ left: 300, behavior: "smooth" }));
  window.__lsrPages = () => pageState;

  function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }

  async function addFiles(files) {
    if (!files || files.length === 0) return;

    console.log(`\uD83D\uDCC1 Adding ${files.length} file(s)...`);
    selectedFiles = [...selectedFiles, ...files];

    // Render immediately for better UX
    renderFileList();

    try {
      await saveFilesToDB(selectedFiles);
      showAutoSaveIndicator();
      console.log("\u2705 Files saved successfully!");

      // VERIFY: Load back to confirm save
      console.log("\uD83D\uDD0D Verifying save...");
      const verifyFiles = await loadFilesFromDB();
      console.log(`\u2705 Verification: ${verifyFiles.length} files in database`);

      if (verifyFiles.length !== selectedFiles.length) {
        console.warn(`\u26A0\uFE0F Mismatch! Expected ${selectedFiles.length}, got ${verifyFiles.length}`);
      }

    } catch (error) {
      console.error("\u274C Error saving files:", error);
      console.error("Error details:", {
        name: error.name,
        message: error.message,
        stack: error.stack
      });

      // Show more specific error message
      let errorMsg = "\u26A0\uFE0F Gagal menyimpan file.\n\n";

      if (error.name === "QuotaExceededError") {
        errorMsg += "Storage penuh! Coba:\n";
        errorMsg += "\u2022 Hapus file lama yang tidak digunakan\n";
        errorMsg += "\u2022 Kompres file PDF sebelum upload\n";
        errorMsg += "\u2022 Gunakan file dengan ukuran lebih kecil";
      } else if (error.message && error.message.includes("aborted")) {
        errorMsg += "Transaksi dibatalkan. Coba lagi.";
      } else {
        errorMsg += `Error: ${error.message || "Unknown error"}\n\n`;
        errorMsg += "Coba:\n";
        errorMsg += "\u2022 Refresh halaman dan coba lagi\n";
        errorMsg += "\u2022 Gunakan file dengan ukuran lebih kecil\n";
        errorMsg += "\u2022 Buka console (F12) untuk detail error";
      }

      alert(errorMsg);

      // Rollback on error
      selectedFiles = selectedFiles.filter(f => !files.includes(f));
      renderFileList();
    }
  }

  if (btnAddFiles) {
    btnAddFiles.onclick = () => multiFileInp.click();
    btnAddFiles.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); multiFileInp.click(); }
    };
    multiFileInp.onchange = async (e) => {
      const files = Array.from(e.target.files);
      multiFileInp.value = "";
      await addFiles(files);
    };
    // Tarik & letakkan berkas langsung ke dropzone
    btnAddFiles.addEventListener("dragover", (e) => { e.preventDefault(); btnAddFiles.classList.add("fu-drag"); });
    btnAddFiles.addEventListener("dragleave", () => btnAddFiles.classList.remove("fu-drag"));
    btnAddFiles.addEventListener("drop", async (e) => {
      e.preventDefault();
      btnAddFiles.classList.remove("fu-drag");
      const dropped = Array.from(e.dataTransfer.files || []);
      const accepted = dropped.filter(f => f.type === "application/pdf" || f.type.startsWith("image/"));
      if (dropped.length > 0 && accepted.length === 0) {
        alert("\u26A0\uFE0F Berkas tidak didukung. Gunakan file PDF atau gambar.");
        return;
      }
      await addFiles(accepted);
    });
  }

  // Load files from IndexedDB on page load
  async function restoreFiles() {
    try {
      console.log("🔄 Restoring files from IndexedDB...");
      await initDB();
      console.log("✅ Database initialized for restore");
      
      const files = await loadFilesFromDB();
      console.log(`📂 Got ${files.length} files from database`);
      
      if (files.length > 0) {
        files.forEach(f => fuDoneFiles.add(fuFileKey(f)));
        selectedFiles = files;
        console.log("📋 Files assigned to selectedFiles:", selectedFiles.map(f => f.name));
        renderFileList();
        console.log(`✅ Restored ${files.length} file(s) and rendered`);
      } else {
        console.log("ℹ️ No files to restore");
      }
    } catch (error) {
      console.error("❌ Error restoring files:", error);
      console.error("Error details:", {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
      // Don't show alert on page load, just log
    }
  }

  // 3. Helpers
  const fmtTgl = (iso) => {
    if (!iso) return "";
    const [y, m, d] = iso.split("-").map(Number);
    const bln = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    return `${d} ${bln[m - 1]} ${y}`;
  };

  const getLampiran = () => {
    let list = [];
    if (document.getElementById("includeCV").checked) list.push("Curriculum Vitae (CV)");
    if (document.getElementById("includePasFoto").checked) list.push("Pas Foto");
    if (document.getElementById("includeSKCK").checked) list.push("SKCK");
    const lain = document.getElementById("berkasLain").value;
    if (lain) list = [...list, ...lain.split(',').map(s => s.trim()).filter(s => s !== "")];
    return list;
  };

  /**
   * Kompres gambar menggunakan Canvas
   * @param {File|Blob|string} source - File, Blob, atau DataURL
   * @param {number} quality - 0.0 - 1.0
   * @param {number} maxWidth - Max lebar px
   * @param {string} bgColor - Background color (default white for JPEG)
   * @returns {Promise<string>} - DataURL hasil kompresi
   */
  const compressImage = (source, quality = 0.7, maxWidth = 1200, bgColor = "#ffffff") => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");

        // Fill background (avoid black box for transparent PNG to JPEG)
        if (bgColor) {
          ctx.fillStyle = bgColor;
          ctx.fillRect(0, 0, width, height);
        }

        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => resolve(null);
      if (typeof source === "string") img.src = source;
      else {
        const reader = new FileReader();
        reader.onload = (e) => (img.src = e.target.result);
        reader.readAsDataURL(source);
      }
    });
  };

  const TEMPLATES = {
    formal: (d) => ["Dengan hormat,", "", "Saya yang bertanda tangan di bawah ini:", "[[ID]]", "", `Dengan ini mengajukan permohonan untuk melamar pekerjaan di ${d.pt} sebagai ${d.posisi}.`],
    operator: (d) => ["Dengan hormat,", "", "Saya yang bertanda tangan di bawah ini:", "[[ID]]", "", `Mengajukan lamaran kerja sebagai ${d.posisi} di ${d.pt}.`, "Saya terbiasa bekerja mengikuti SOP, menjaga kualitas, dan siap bekerja dengan sistem shift."],
    operatoraja: (d) => ["Dengan hormat,", "", `Berdasarkan informasi lowongan kerja yang saya peroleh dari ${d.sumberInfo || '...'} pada tanggal ${fmtTgl(d.tglInfo) || '.....'}, bahwa perusahaan yang Bapak/Ibu pimpin membutuhkan tenaga kerja sebagai ${d.posisi}, dengan ini saya bermaksud mengajukan lamaran.`, "", "Saya yang bertanda tangan di bawah ini:", "[[ID]]", "", `Mengajukan permohonan untuk menjadi tenaga kerja di ${d.pt} sebagai ${d.posisi}.`,],
    fresh: (d) => ["Dengan hormat,", "", `Perkenalkan, saya ${d.nama} (${d.tempat}, ${fmtTgl(d.tglLahir)}), lulusan ${d.pendidikan}.`, `Saya bermaksud melamar posisi ${d.posisi} di ${d.pt}.`, "", "Saya memiliki kemauan belajar yang tinggi, cepat beradaptasi, dan siap berkembang bersama perusahaan.", "", `Kontak saya: ${d.telepon} | ${d.email}`]
  };

  // 4. Preview
  btnPreview.onclick = () => {
    const d = {
      nama: document.getElementById("namaPelamar").value,
      tempat: document.getElementById("tempatLahir").value,
      tglLahir: document.getElementById("tglLahir").value,
      pendidikan: document.getElementById("pendidikan").value,
      alamat: document.getElementById("alamatPelamar").value,
      email: document.getElementById("email").value,
      telepon: document.getElementById("telepon").value,
      kota: document.getElementById("kotaSurat").value,
      tglSurat: document.getElementById("tanggalSurat").value,
      pt: document.getElementById("namaPT").value,
      posisi: document.getElementById("posisi").value,
      template: document.getElementById("template").value,
      sumberInfo: document.getElementById("sumberInfo").value,
      tglInfo: document.getElementById("tglInfo").value
    };
    const lampiran = getLampiran();
    const showLampiranCount = document.getElementById("showLampiranCount").checked;
    const lines = TEMPLATES[d.template](d);
    const tglSrt = d.kota && d.tglSurat ? `${d.kota}, ${fmtTgl(d.tglSurat)}` : "";

    let html = `<div style="font-family:'Times New Roman', serif !important;">
      <div style="display:flex; justify-content:space-between; margin-bottom:15px;">
        <div><p style="margin:0">Perihal : Lamaran Pekerjaan</p>${showLampiranCount && lampiran.length > 0 ? `<p style="margin:0">Lampiran : ${lampiran.length} Berkas</p>` : ''}</div>
        <span>${tglSrt}</span>
      </div>
      <p style="margin-top:20px;">Kepada Yth,<br><b>HRD ${d.pt}</b><br>Di tempat</p><br>`;

    lines.forEach(l => {
      if (l === "[[ID]]") {
        const iden = [["Nama", d.nama], ["Tempat/Tgl Lahir", `${d.tempat}, ${fmtTgl(d.tglLahir)}`], ["Pendidikan", d.pendidikan], ["Alamat", d.alamat], ["Email", d.email], ["No. HP", d.telepon]];
        html += `<table style="width:100%; border-collapse:collapse; margin:10px 0;">`;
        iden.forEach(i => {
          html += `<tr>
            <td style="width:140px; vertical-align:top; padding:2px 0;">${i[0]}</td>
            <td style="width:20px; vertical-align:top; padding:2px 0;">:</td>
            <td style="vertical-align:top; padding:2px 0;">${i[1]}</td>
          </tr>`;
        });
        html += `</table>`;
      } else { html += `<p style="margin:0; text-align:justify; line-height:1.6;">${l}</p>`; }
    });

    if (lampiran.length > 0) {
      html += `<br><p style="margin-bottom:5px;">Sebagai bahan pertimbangan, saya lampirkan:</p>`;
      lampiran.forEach((item, i) => { html += `<p style="margin:0">${i + 1}. ${item}</p>`; });
    }

    html += `<br><p>Demikian surat lamaran ini saya sampaikan. Terima kasih.</p>
      <div style="text-align:right; margin-top:30px; padding-right:20px;">
        <p style="margin-bottom:40px;">Hormat saya,</p>
        <div style="margin-bottom:10px;"><img src="${getSignatureData()}" style="height:60px; display:${getSignatureData() === "data:," ? 'none' : 'inline-block'}"></div>
        <p><b>${d.nama}</b></p>
      </div></div>`;
    previewArea.innerHTML = html;
  };

  // 5. Download Logic
  form.onsubmit = async (e) => {
    e.preventDefault();
    const estimate = e.estimate === true; // hanya hitung ukuran, tidak diunduh
    const status = t => { if (!estimate) badgeStatus.textContent = t; };
    status("Proses...");
    const isCompress = document.getElementById("compressPdf").checked;

    const dpi = parseInt(document.getElementById("compDpi").value) || 110;
    const qualityPct = parseInt(document.getElementById("compQuality").value) || 65;

    // Quality & MaxWidth calculation based on DPI
    // A4 width is 8.27 inches. 
    const imgQuality = qualityPct / 100;
    const imgMaxWidth = Math.round(dpi * 8.27);

    try {
      const { jsPDF } = window.jspdf;
      const { PDFDocument } = window.PDFLib;

      const d = {
        nama: document.getElementById("namaPelamar").value,
        tempat: document.getElementById("tempatLahir").value,
        tglLahir: document.getElementById("tglLahir").value,
        pendidikan: document.getElementById("pendidikan").value,
        alamat: document.getElementById("alamatPelamar").value,
        email: document.getElementById("email").value,
        telepon: document.getElementById("telepon").value,
        kota: document.getElementById("kotaSurat").value,
        tglSurat: document.getElementById("tanggalSurat").value,
        pt: document.getElementById("namaPT").value,
        posisi: document.getElementById("posisi").value,
        template: document.getElementById("template").value,
        sumberInfo: document.getElementById("sumberInfo").value,
        tglInfo: document.getElementById("tglInfo").value
      };

      const doc = new jsPDF({ compress: true });
      doc.setFont("times", "normal");
      doc.setFontSize(11);

      let y = 30;
      const margin = 20;
      const lampiran = getLampiran();
      const showLampiranCount = document.getElementById("showLampiranCount").checked;

      // Buat Surat
      if (d.kota && d.tglSurat) doc.text(`${d.kota}, ${fmtTgl(d.tglSurat)}`, 190, y, { align: "right" });
      doc.text(`Perihal : Lamaran Pekerjaan`, margin, y);
      if (showLampiranCount && lampiran.length > 0) { 
        doc.text(`Lampiran : ${lampiran.length} Berkas`, margin, y + 6); 
        y += 20; 
      } else { 
        y += 15; 
      }

      doc.text("Kepada Yth,", margin, y);
      doc.setFont("times", "bold"); doc.text(`HRD ${d.pt}`, margin, y + 6);
      doc.setFont("times", "normal"); doc.text("Di tempat", margin, y + 12);
      y += 25;

      TEMPLATES[d.template](d).forEach(l => {
        if (l === "[[ID]]") {
          const iden = [["Nama", d.nama], ["Tempat/Tgl Lahir", `${d.tempat}, ${fmtTgl(d.tglLahir)}`], ["Pendidikan", d.pendidikan], ["Alamat", d.alamat], ["Email", d.email], ["No. HP", d.telepon]];
          iden.forEach(i => {
            doc.text(i[0], margin, y);
            doc.text(":", 60, y);
            const wrappedVal = doc.splitTextToSize(i[1], 125);
            doc.text(wrappedVal, 65, y);
            y += (wrappedVal.length * 6.5);
          });
        } else if (l === "") { y += 4; }
        else { const st = doc.splitTextToSize(l, 170); doc.text(st, margin, y); y += (st.length * 6); }
      });

      if (lampiran.length > 0) {
        y += 5; doc.text("Sebagai bahan pertimbangan, saya lampirkan:", margin, y); y += 7;
        lampiran.forEach((item, i) => { doc.text(`${i + 1}. ${item}`, margin, y); y += 6; });
      }

      y += 10; doc.text("Demikian surat lamaran ini saya sampaikan. Terima kasih.", margin, y);
      y += 20; doc.text("Hormat saya,", 190, y, { align: "right" });

      let sigData = getSignatureData();
      if (sigData !== "data:,") {
        if (isCompress) {
          status("Kompres TTD...");
          sigData = await compressImage(sigData, imgQuality, 400);
          doc.addImage(sigData, "JPEG", 155, y + 2, 35, 15);
        } else {
          doc.addImage(sigData, "PNG", 155, y + 2, 35, 15);
        }
      }

      doc.setFont("times", "bold"); doc.text(d.nama, 190, y + 25, { align: "right" });

      // Merge PDF mengikuti urutan organizer per halaman
      const master = await PDFDocument.create();
      const letterBytes = await doc.output("arraybuffer");
      const letterPdf = await PDFDocument.load(letterBytes);
      const pages = (window.__lsrPages && window.__lsrPages().length)
        ? window.__lsrPages()
        : [{ kind: "surat", rot: 0 }, ...selectedFiles.map((f, i) => ({ kind: "file", fileIdx: i, pageIdx: -1, rot: 0 }))];
      const srcCache = {};
      for (const pg of pages) {
        if (pg.kind === "surat") {
          const [p] = await master.copyPages(letterPdf, [0]);
          if (pg.rot) p.setRotation(window.PDFLib.degrees(pg.rot));
          master.addPage(p); continue;
        }
        const file = selectedFiles[pg.fileIdx];
        if (!file) continue;
        const ext = file.name.split('.').pop().toLowerCase();
        if (ext === "pdf") {
          if (!srcCache[pg.fileIdx]) srcCache[pg.fileIdx] = await PDFDocument.load(await file.arrayBuffer());
          const src = srcCache[pg.fileIdx];
          const idx = pg.pageIdx >= 0 ? [pg.pageIdx] : src.getPageIndices();
          const pgs = await master.copyPages(src, idx);
          pgs.forEach(p => { if (pg.rot) p.setRotation(window.PDFLib.degrees(pg.rot)); master.addPage(p); });
        } else if (["jpg", "jpeg", "png"].includes(ext)) {
          let imgBytes = await file.arrayBuffer();
          if (isCompress) {
            status(`Kompres ${file.name}...`);
            const compressedDataUrl = await compressImage(file, imgQuality, imgMaxWidth);
            if (compressedDataUrl) {
              const base64 = compressedDataUrl.split(',')[1];
              imgBytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0)).buffer;
            }
          }
          const img = (ext === "png" && !isCompress) ? await master.embedPng(imgBytes) : await master.embedJpg(imgBytes);
          const page = master.addPage();
          const { width, height } = page.getSize();
          const sc = Math.min((width - 40) / img.width, (height - 40) / img.height);
          page.drawImage(img, { x: (width - img.width * sc) / 2, y: (height - img.height * sc) / 2,
            width: img.width * sc, height: img.height * sc,
            rotate: pg.rot ? window.PDFLib.degrees(pg.rot) : undefined });
        }
      }

      const finalBytes = await master.save({ useObjectStreams: true });
      const blob = new Blob([finalBytes], { type: "application/pdf" });
      if (estimate) return blob.size;
      const fileName = getFilename();
      window.__lsrPdf = { blob, fileName, at: Date.now() }; // [LSR-GMAIL] PDF terakhir — dibaca riwayat.js untuk lampiran kirim via Gmail

      const usePicker = document.getElementById("useSaveDialog").checked;

      if (usePicker && window.showSaveFilePicker) {
        try {
          const handle = await window.showSaveFilePicker({
            suggestedName: fileName,
            types: [{
              description: 'PDF Document',
              accept: { 'application/pdf': ['.pdf'] },
            }],
          });
          const writable = await handle.createWritable();
          // Convert blob to ArrayBuffer for proper writing
          const arrayBuffer = await blob.arrayBuffer();
          await writable.write(arrayBuffer);
          await writable.close();
        } catch (err) {
          if (err.name !== 'AbortError') throw err;
          // User cancelled, do nothing or fallback
          badgeStatus.textContent = "Dibatalkan";
          return;
        }
      } else {
        if (!(window.lsIosSave && window.lsIosSave(blob, fileName))) saveAs(blob, fileName);
      }

      badgeStatus.textContent = "Selesai";
    } catch (err) {
      console.error(err);
      if (estimate) return null;
      alert("Terjadi kesalahan saat membuat PDF. Pastikan koneksi stabil.");
      badgeStatus.textContent = "Gagal";
    }
  };

  // ── Perkiraan ukuran PDF ───────────────
  let sizeTimer, sizeRun = 0;
  function scheduleSize() {
    clearTimeout(sizeTimer);
    const run = ++sizeRun;
    const show = t => document.querySelectorAll(".pdf-size").forEach(el => el.textContent = t);
    show("Menghitung ukuran PDF…");
    sizeTimer = setTimeout(async () => {
      const bytes = await form.onsubmit({ preventDefault() {}, estimate: true });
      if (run !== sizeRun) return; // ada perubahan baru, hasil ini sudah usang
      show(bytes ? "Perkiraan ukuran PDF: " + (bytes < 1048576
        ? Math.ceil(bytes / 1024) + " KB"
        : (bytes / 1048576).toFixed(2).replace(".", ",") + " MB") : "Ukuran PDF belum bisa dihitung");
    }, 900);
  }
  document.addEventListener("input", scheduleSize);
  document.addEventListener("change", scheduleSize);

  // ── Email Template Logic ────────────────────────

  const emailPreviewBox = document.getElementById("emailPreviewBox");
  const btnCopyEmail = document.getElementById("btnCopyEmail");
  const btnSendEmail = document.getElementById("btnSendEmail");
  const emailTemplateType = document.getElementById("emailTemplateType");

  function updateEmailTemplate() {
    const d = {
      nama: document.getElementById("namaPelamar").value || "(nama)",
      pt: document.getElementById("namaPT").value || "(nama pt)",
      posisi: document.getElementById("posisi").value || "(posisi)",
      tempat: document.getElementById("tempatLahir").value || "(tempat)",
      tglLahir: document.getElementById("tglLahir").value || "",
      alamat: document.getElementById("alamatPelamar").value || "(alamat)",
      pendidikan: document.getElementById("pendidikan").value || "(pendidikan)",
      email: document.getElementById("email").value || "(email)",
      telepon: document.getElementById("telepon").value || "(no hp)",
      sumberInfo: document.getElementById("sumberInfo").value || "",
      tglInfo: document.getElementById("tglInfo").value || "",
      kota: document.getElementById("kotaSurat").value || "(Kota)"
    };

    const type = emailTemplateType ? emailTemplateType.value : "ringkas";
    let emailBody = "";

    if (type === "formal") {
      const iden = [
        ["Nama", d.nama],
        ["Tempat/Tgl. Lahir", `${d.tempat}, ${fmtTgl(d.tglLahir) || "(tgl lahir)"}`],
        ["Alamat", d.alamat],
        ["Pendidikan", d.pendidikan],
        ["Email", d.email],
        ["No Hp", d.telepon]
      ];

      let tableHtml = `<table border="0" cellpadding="0" cellspacing="0" style="border-collapse: collapse; border: none; font-family: Arial, sans-serif; margin: 20px 0; width: 100%; max-width: 600px;">`;
      iden.forEach(row => {
        tableHtml += `<tr>
          <td style="padding-right: 15px; padding-bottom: 6px; font-weight: bold; color: #000; white-space: nowrap; width: 120px; vertical-align: top;">${row[0]}</td>
          <td style="padding-right: 10px; padding-bottom: 6px; vertical-align: top; width: 10px;">:</td>
          <td style="padding-bottom: 6px; color: #333; vertical-align: top; word-break: break-word;">${row[1]}</td>
        </tr>`;
      });
      tableHtml += `</table>`;

      emailBody = `<p style="margin:0 0 15px 0;">Dengan Hormat,</p>
      <p style="margin:0 0 15px 0;">Melalui email ini saya sampaikan ketertarikan saya untuk bisa bergabung di Perusahaan yang Bapak/Ibu pimpin, sebagai <b>${d.posisi}</b>.</p>
      ${tableHtml}
      <p style="margin:15px 0;">bermaksud untuk melamar pekerjaan di perusahaan yang Bapak/Ibu pimpin.</p>
      <p style="margin:15px 0;">Bersama dengan email ini saya lampirkan CV dan beberapa berkas pendukung lainnya untuk dijadikan sebagai bahan pertimbangan Bapak/Ibu.</p>
      <p style="margin:15px 0;">Atas perhatian dan kesempatan yang diberikan saya ucapkan terima kasih.</p>
      <div style="margin-top:30px;">
        <p style="margin:0;">Hormat saya,</p>
        <p style="margin:5px 0 0 0;"><b>${d.nama}</b></p>
      </div>`;

      if (emailPreviewBox) emailPreviewBox.innerHTML = emailBody;
    } else if (type === "v1") {
      // Image 1: Versi 1
      const tglI = fmtTgl(d.tglInfo) || "(tanggal)";
      const sumberI = d.sumberInfo || "(sumber info)";

      emailBody = `<p style="margin:0 0 15px 0;">Perkenalkan saya <b>${d.nama}</b>. Saya menuliskan email ini bermaksud untuk menyampaikan bahwa saya berkenan untuk bekerja sebagai <b>${d.posisi}</b> seperti yang dibutuhkan oleh perusahaan <b>${d.pt}</b> pada postingan di <b>${sumberI}</b> tanggal <b>${tglI}</b>.</p>
      <p style="margin:0 0 15px 0;">Adapun kualifikasi yang saya punyai seluruhnya memenuhi setiap aspek persyaratan. Saya memiliki basic kerja yang mumpuni, saya juga memiliki kegemaran belajar hal baru, saya juga suka mempelajari dan mudah beradaptasi dengan lingkungan baru.</p>
      <p style="margin:0 0 15px 0;">Saya percaya bahwa kemampuan dan pengetahuan saya akan memberikan dampak yang baik untuk perusahaan Anda.</p>
      <p style="margin:0 0 15px 0;">Adapun persyaratan yang sudah saya penuhi sebagaimana persyaratan yang perusahaan minta pada postingan <b>${sumberI}</b> tersebut. Berikut saya telah melampirkan Curriculum Vitae (CV) dan Berkas Pendukung lainnya.</p>
      <p style="margin:0 0 15px 0;">Besar harapan saya untuk dapat bergabung dan diterima di <b>${d.pt}</b>. Atas perhatiannya, saya ucapkan terima kasih.</p>
      <div style="margin-top:30px;">
        <p style="margin:0;">Hormat Saya,</p>
        <p style="margin:5px 0 0 0;"><b>${d.nama}</b></p>
      </div>`;

      if (emailPreviewBox) emailPreviewBox.innerHTML = emailBody;
    } else if (type === "v2") {
      // Image 2: V2
      const kotaX = d.kota || "(Kota)";
      const tglI = fmtTgl(d.tglInfo) || "(tanggal)";
      const sumberI = d.sumberInfo || "(sumber info)";
      const lampiran = getLampiran();
      let lampiranHtml = "";
      if (lampiran.length > 0) {
        lampiranHtml = `<ul style="margin:10px 0; padding-left:20px;">`;
        lampiran.forEach(item => { lampiranHtml += `<li>${item}</li>`; });
        lampiranHtml += `</ul>`;
      }

      emailBody = `<div style="margin-bottom:20px;">
        <p style="margin:0;">Kepada Yth Pimpinan HRD <b>${d.pt}</b></p>
        <p style="margin:0;">Di ${kotaX}</p>
      </div>
      <p style="margin:0 0 15px 0;">Dengan hormat,</p>
      <p style="margin:0 0 15px 0;">Perkenalkan nama saya <b>${d.nama}</b> yang merupakan lulusan dari <b>${d.pendidikan || '(pendidikan)'}</b>. Saya mempunyai ketertarikan tinggi untuk melamar posisi sebagai <b>${d.posisi}</b> di <b>${d.pt}</b>. Saya mendapatkan informasi lowongan kerja tersebut dari postingan di <b>${sumberI}</b> pada tanggal <b>${tglI}</b>.</p>
      <p style="margin:0 0 15px 0;">Saya memiliki pengetahuan yang memadai dan motivasi kerja yang tinggi. Saya mempunyai pengalaman dan kemauan untuk memberikan kontribusi terbaik di posisi yang saya lamar.</p>
      <p style="margin:0 0 15px 0;">Sebagai persyaratan dalam melamar kerja, berikut saya melampirkan CV dan pendukung lainnya yang dibutuhkan, termasuk:</p>
      ${lampiranHtml}
      <p style="margin:15px 0 0 0;">Melalui pengalaman dan pendidikan saya, saya harap dapat menjadi pertimbangan untuk diterima. Terima kasih.</p>
      <div style="margin-top:30px;">
        <p style="margin:0;">Hormat saya,</p>
        <p style="margin:5px 0 0 0;"><b>${d.nama}</b></p>
      </div>`;

      if (emailPreviewBox) emailPreviewBox.innerHTML = emailBody;
    } else if (type === "v3") {
      // V3: Format Media Sosial
      const sumberI = d.sumberInfo || "sosial media";
      const iden = [
        ["Nama", d.nama],
        ["Tempat, Tanggal lahir", `${d.tempat}, ${fmtTgl(d.tglLahir) || "(tgl lahir)"}`],
        ["Pendidikan", d.pendidikan],
        ["Alamat", d.alamat],
        ["No.hp", d.telepon],
        ["Email", d.email]
      ];

      let tableHtml = `<table border="0" cellpadding="0" cellspacing="0" style="border-collapse: collapse; border: none; font-family: Arial, sans-serif; margin: 20px 0; width: 100%; max-width: 600px;">`;
      iden.forEach(row => {
        tableHtml += `<tr>
          <td style="padding-right: 15px; padding-bottom: 6px; font-weight: bold; color: #000; white-space: nowrap; width: 150px; vertical-align: top;">${row[0]}</td>
          <td style="padding-right: 10px; padding-bottom: 6px; vertical-align: top; width: 10px;">:</td>
          <td style="padding-bottom: 6px; color: #333; vertical-align: top; word-break: break-word;">${row[1]}</td>
        </tr>`;
      });
      tableHtml += `</table>`;

      emailBody = `<p style="margin:0 0 15px 0;">Kepada Yth,<br>Bapak / Ibu HRD Personalia<br>Di Tempat</p>
      <p style="margin:0 0 15px 0;">Dengan hormat,</p>
      <p style="margin:0 0 15px 0;">Kasih saya kesempatan untuk mengikuti tahapan recruitment di perusahaan yang bapak/ibu pimpin.</p>
      <p style="margin:0 0 15px 0;">Berdasarkan informasi yang saya dapat dari <b>${sumberI}</b>, perusahaan Bapak/ibu sedang membuka lowongan untuk <b>${d.posisi}</b>, maka perkenalkan saya :</p>
      ${tableHtml}
      <p style="margin:15px 0;">Bermaksud mengajukan permohonan pekerjaan di perusahaan yang Bapak/ibu pimpin.</p>
      <p style="margin:15px 0;">Bersama email ini saya juga lampirkan CV dan data-data pendukung lainnya yang bisa Bapak/ibu jadikan pertimbangan.</p>
      <p style="margin:15px 0;">Terima kasih telah membaca dan mempertimbangkan saya untuk bisa bergabung di perusahaan Bapak/ibu terimakasih.</p>
      <div style="margin-top:30px;">
        <p style="margin:0;">Hormat saya</p>
        <p style="margin:5px 0 0 0;"><b>${d.nama}</b></p>
      </div>`;

      if (emailPreviewBox) emailPreviewBox.innerHTML = emailBody;
    } else {
      // Default: Ringkas
      emailBody = `<p>Dengan Hormat</p>
      <p>Yth. Rekrutmen <b>${d.pt}</b></p>
      <p>Saya <b>${d.nama}</b>, melampirkan berkas yang dibutuhkan untuk melamar sebagai <b>${d.posisi}</b> pada <b>${d.pt}</b>.</p>
      <p>Terima kasih atas perhatiannya.</p>
      <br>
      <p>Hormat Saya,</p>
      <p><b>${d.nama}</b></p>`;

      if (emailPreviewBox) emailPreviewBox.innerHTML = emailBody;
    }
  }

  // Update email template on input
  FORM_FIELDS.forEach(({ id }) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", updateEmailTemplate);
    el.addEventListener("change", updateEmailTemplate);
  });

  if (emailTemplateType) {
    emailTemplateType.addEventListener("change", updateEmailTemplate);
  }

  // Initial update
  updateEmailTemplate();

  if (btnCopyEmail) {
    btnCopyEmail.onclick = async () => {
      try {
        const type = "text/html";
        // Optimized wrapper for clean pasting in Gmail/Outlook
        const wrappedHtml = `<div style="font-family: Arial, Helvetica, sans-serif; font-size: 11pt;">${emailPreviewBox.innerHTML}</div>`;
        const blob = new Blob([wrappedHtml], { type });
        const textBlob = new Blob([emailPreviewBox.innerText], { type: "text/plain" });
        const data = [new ClipboardItem({ [type]: blob, "text/plain": textBlob })];
        await navigator.clipboard.write(data);

        const originalHtml = btnCopyEmail.innerHTML;
        btnCopyEmail.innerHTML = "✅ Tersalin!";
        setTimeout(() => btnCopyEmail.innerHTML = originalHtml, 2000);
      } catch (err) {
        console.error("Copy failed", err);
        // Fallback for older browsers
        const text = emailPreviewBox.innerText;
        navigator.clipboard.writeText(text).then(() => {
          const originalHtml = btnCopyEmail.innerHTML;
          btnCopyEmail.innerHTML = "✅ Tersalin!";
          setTimeout(() => btnCopyEmail.innerHTML = originalHtml, 2000);
        });
      }
    };
  }

  if (btnSendEmail) {
    btnSendEmail.onclick = () => {
      const d = {
        nama: document.getElementById("namaPelamar").value,
        pt: document.getElementById("namaPT").value,
        posisi: document.getElementById("posisi").value,
        tempat: document.getElementById("tempatLahir").value,
        tglLahir: document.getElementById("tglLahir").value,
        alamat: document.getElementById("alamatPelamar").value,
        pendidikan: document.getElementById("pendidikan").value,
        email: document.getElementById("email").value,
        telepon: document.getElementById("telepon").value,
        sumberInfo: document.getElementById("sumberInfo").value,
        tglInfo: document.getElementById("tglInfo").value,
        kota: document.getElementById("kotaSurat").value
      };

      const type = emailTemplateType ? emailTemplateType.value : "ringkas";
      let bodyText = "";

      if (type === "formal") {
        bodyText = `Dengan Hormat,

Melalui email ini saya sampaikan ketertarikan saya untuk bisa bergabung di Perusahaan yang Bapak/Ibu pimpin, sebagai ${d.posisi}.

Nama: ${d.nama}
Tempat/Tgl. Lahir: ${d.tempat}, ${fmtTgl(d.tglLahir) || "(tgl lahir)"}
Alamat: ${d.alamat}
Pendidikan: ${d.pendidikan}
Email: ${d.email}
No Hp: ${d.telepon}

bermaksud untuk melamar pekerjaan di perusahaan yang Bapak/Ibu pimpin.

Bersama dengan email ini saya lampirkan CV dan beberapa berkas pendukung lainnya untuk dijadikan sebagai bahan pertimbangan Bapak/Ibu.

Atas perhatian dan kesempatan yang diberikan saya ucapkan terima kasih.

Hormat saya,
${d.nama}`;
      } else if (type === "v1") {
        const tglI = fmtTgl(d.tglInfo) || "(tanggal)";
        const sumberI = d.sumberInfo || "(sumber info)";
        bodyText = `Perkenalkan saya ${d.nama}. Saya menuliskan email ini bermaksud untuk menyampaikan bahwa saya berkenan untuk bekerja sebagai ${d.posisi} seperti yang dibutuhkan oleh perusahaan ${d.pt} pada postingan di ${sumberI} tanggal ${tglI}.

Adapun kualifikasi yang saya punyai seluruhnya memenuhi setiap aspek persyaratan. Saya memiliki basic kerja yang mumpuni, saya juga memiliki kegemaran belajar hal baru, saya juga suka mempelajari dan mudah beradaptasi dengan lingkungan baru.

Saya percaya bahwa kemampuan dan pengetahuan saya akan memberikan dampak yang baik untuk perusahaan Anda.

Adapun persyaratan yang sudah saya penuhi sebagaimana persyaratan yang perusahaan minta pada postingan ${sumberI} tersebut. Berikut saya telah melampirkan Curriculum Vitae (CV) dan Berkas Pendukung lainnya.

Besar harapan saya untuk dapat bergabung dan diterima di ${d.pt}. Atas perhatiannya, saya ucapkan terima kasih.

Hormat Saya,
${d.nama}`;
      } else if (type === "v2") {
        const kotaX = d.kota || "(Kota)";
        const tglI = fmtTgl(d.tglInfo) || "(tanggal)";
        const sumberI = d.sumberInfo || "(sumber info)";
        const lampiran = getLampiran();
        let lampiranText = "";
        if (lampiran.length > 0) {
          lampiran.forEach(item => { lampiranText += `- ${item}\n`; });
        }

        bodyText = `Kepada Yth Pimpinan HRD ${d.pt}
Di ${kotaX}

Dengan hormat,

Perkenalkan nama saya ${d.nama} yang merupakan lulusan dari ${d.pendidikan || '(pendidikan)'}. Saya mempunyai ketertarikan tinggi untuk melamar posisi sebagai ${d.posisi} di ${d.pt}. Saya mendapatkan informasi lowongan kerja tersebut dari postingan di ${sumberI} pada tanggal ${tglI}.

Saya memiliki pengetahuan yang memadai dan motivasi kerja yang tinggi. Saya mempunyai pengalaman dan kemauan untuk memberikan kontribusi terbaik di posisi yang saya lamar.

Sebagai persyaratan dalam melamar kerja, berikut saya melampirkan CV dan pendukung lainnya yang dibutuhkan, termasuk:
${lampiranText}
Melalui pengalaman dan pendidikan saya, saya harap dapat menjadi pertimbangan untuk diterima. Terima kasih.

Hormat saya,
${d.nama}`;
      } else if (type === "v3") {
        const sumberI = d.sumberInfo || "sosial media";
        bodyText = `Kepada Yth,
Bapak / Ibu HRD Personalia
Di Tempat

Dengan hormat,

Kasih saya kesempatan untuk mengikuti tahapan recruitment di perusahaan yang bapak/ibu pimpin.

Berdasarkan informasi yang saya dapat dari ${sumberI}, perusahaan Bapak/ibu sedang membuka lowongan untuk ${d.posisi}, maka perkenalkan saya :

Nama : ${d.nama}
Tempat, Tanggal lahir : ${d.tempat}, ${fmtTgl(d.tglLahir) || "(tgl lahir)"}
Pendidikan : ${d.pendidikan}
Alamat : ${d.alamat}
No.hp : ${d.telepon}
Email : ${d.email}

Bermaksud mengajukan permohonan pekerjaan di perusahaan yang Bapak/ibu pimpin.

Bersama email ini saya juga lampirkan CV dan data-data pendukung lainnya yang bisa Bapak/ibu jadikan pertimbangan.

Terima kasih telah membaca dan mempertimbangkan saya untuk bisa bergabung di perusahaan Bapak/ibu terimakasih.

Hormat saya
${d.nama}`;
      } else {
        bodyText = `Dengan Hormat
Yth. Rekrutmen ${d.pt}

Saya ${d.nama}, melampirkan berkas yang dibutuhkan untuk melamar sebagai ${d.posisi} pada ${d.pt}.
Terima kasih atas perhatiannya.

Hormat Saya,
${d.nama}`;
      }

      const subject = encodeURIComponent(getEmailSubject());
      const body = encodeURIComponent(bodyText);
      window.location.href = `mailto:?subject=${subject}&body=${body}`;
    };
  }

  // ── Main View Switching Logic (Header Nav) ──────────
  const navViewLinks = document.querySelectorAll(".nav-view-link");
  const viewWrappers = document.querySelectorAll(".view-wrapper");

  navViewLinks.forEach(btn => {
    btn.onclick = (e) => {
      if (e) e.preventDefault();
      const targetView = btn.getAttribute("data-view");
      if (!targetView) return;

      // Sync active state across every nav element with this data-view
      // (desktop nav links, settings button, and mobile drawer links)
      navViewLinks.forEach(b => {
        b.classList.toggle("active", b.getAttribute("data-view") === targetView);
      });

      // Switch views
      viewWrappers.forEach(vw => {
        vw.classList.remove("active");
        if (vw.id === `view-${targetView}`) vw.classList.add("active");
      });

      // Close mobile drawer if open
      const drawer = document.getElementById("navDrawer");
      const hamburger = document.getElementById("navHamburger");
      if (drawer) drawer.classList.remove("open");
      if (hamburger) hamburger.classList.remove("is-open");

      // Scroll to top so the new view starts at the header
      window.scrollTo({ top: 0, behavior: "smooth" });

      // Ingat view terakhir agar refresh tetap di view ini
      try { localStorage.setItem(ACTIVE_VIEW_KEY, targetView); } catch (err) {}

      // Update visibility of extra info fields based on view/template
      updateExtraInfoVisibility();

      if (targetView === "email") {
        updateEmailTemplate();
      }
    };
  });

  // ── Pulihkan view terakhir sebelum refresh ──────────
  // Tanpa ini, refresh selalu kembali ke Surat Lamaran karena itulah
  // view aktif bawaan di HTML. View "riwayat" dipulihkan oleh riwayat.js
  // (tautan & view-nya dibuat belakangan oleh modul itu).
  try {
    const savedView = localStorage.getItem(ACTIVE_VIEW_KEY);
    if (savedView && savedView !== "surat") {
      const savedBtn = document.querySelector(`.nav-view-link[data-view="${savedView}"]`);
      if (savedBtn && document.getElementById(`view-${savedView}`)) savedBtn.click();
    }
  } catch (err) {}

  // ── Settings Slide-Over Panel ────────────────────────
  const settingsNavBtn  = document.getElementById("settingsNavBtn");
  const settingsPanel   = document.getElementById("settingsPanel");
  const settingsOverlay = document.getElementById("settingsOverlay");
  const settingsCloseBtn = document.getElementById("settingsCloseBtn");

  function openSettingsPanel() {
    if (!settingsPanel) return;
    settingsPanel.classList.add("open");
    settingsOverlay.classList.add("open");
    settingsNavBtn.classList.add("panel-open");
    document.body.style.overflow = "hidden";
  }

  function closeSettingsPanel() {
    if (!settingsPanel) return;
    settingsPanel.classList.remove("open");
    settingsOverlay.classList.remove("open");
    settingsNavBtn.classList.remove("panel-open");
    document.body.style.overflow = "";
  }

  if (settingsNavBtn) {
    settingsNavBtn.addEventListener("click", () => {
      settingsPanel.classList.contains("open") ? closeSettingsPanel() : openSettingsPanel();
    });
  }
  if (settingsCloseBtn)  settingsCloseBtn.addEventListener("click", closeSettingsPanel);
  if (settingsOverlay)   settingsOverlay.addEventListener("click", closeSettingsPanel);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && settingsPanel && settingsPanel.classList.contains("open")) {
      closeSettingsPanel();
    }
  });
  const DARK_MODE_KEY = "lamarsaya_dark_mode";
  const darkModeToggle = document.getElementById("darkModeToggle");

  function applyDarkMode(isDark) {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    if (darkModeToggle) darkModeToggle.checked = isDark;
    // Update theme-color meta for mobile browser chrome
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute("content", isDark ? "#0f172a" : "#1e7fde");
    }
  }

  if (darkModeToggle) {
    // Restore saved preference (default to system preference on first visit)
    let savedDark;
    try { savedDark = localStorage.getItem(DARK_MODE_KEY); } catch (e) {}
    if (savedDark === null) {
      const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      applyDarkMode(prefersDark);
    } else {
      applyDarkMode(savedDark === "true");
    }

    darkModeToggle.addEventListener("change", () => {
      const isDark = darkModeToggle.checked;
      applyDarkMode(isDark);
      try { localStorage.setItem(DARK_MODE_KEY, String(isDark)); } catch (e) {}
    });
  }

  // ── Cookie Banner Logic ────────────────────────
  const cookieBanner = document.getElementById("cookieBanner");
  const cookieAccept = document.getElementById("cookieAccept");
  const cookieReject = document.getElementById("cookieReject");
  const cookieSettingsLink = document.getElementById("cookieSettingsLink");
  const resetCookieBtn = document.getElementById("resetCookieBtn");

  const COOKIE_KEY = "lamarsaya_cookie_consent";

  function checkCookieConsent() {
    const consent = localStorage.getItem(COOKIE_KEY);
    if (!consent) {
      setTimeout(() => {
        if (cookieBanner) cookieBanner.style.display = "flex";
      }, 1000);
    }
  }

  if (cookieAccept) {
    cookieAccept.onclick = () => {
      localStorage.setItem(COOKIE_KEY, "accepted");
      cookieBanner.style.opacity = "0";
      setTimeout(() => cookieBanner.style.display = "none", 500);
    };
  }

  if (cookieReject) {
    cookieReject.onclick = () => {
      localStorage.setItem(COOKIE_KEY, "rejected");
      cookieBanner.style.opacity = "0";
      setTimeout(() => cookieBanner.style.display = "none", 500);
    };
  }

  if (cookieSettingsLink) {
    cookieSettingsLink.onclick = (e) => {
      e.preventDefault();
      openSettingsPanel();
      if (cookieBanner) cookieBanner.style.display = "none";
    };
  }

  if (resetCookieBtn) {
    resetCookieBtn.onclick = () => {
      localStorage.removeItem(COOKIE_KEY);
      alert("Pengaturan cookie telah direset. Halaman akan dimuat ulang.");
      window.location.reload();
    };
  }

  const clearAllDataBtn = document.getElementById("clearAllDataBtn");
  if (clearAllDataBtn) {
    clearAllDataBtn.onclick = async () => {
      if (confirm("⚠️ Apakah Anda yakin ingin menghapus semua data tersimpan?\n\nIni akan menghapus:\n• Semua data form\n• Tanda tangan\n• File lampiran\n• Pengaturan\n\nData tidak dapat dikembalikan!")) {
        try {
          localStorage.removeItem(SAVE_KEY);
          localStorage.removeItem(SIGNATURE_KEY);
          localStorage.removeItem(SIGNATURE_MODE_KEY);
          await clearFilesFromDB();
          alert("✅ Semua data berhasil dihapus. Halaman akan dimuat ulang.");
          window.location.reload();
        } catch (e) {
          alert("❌ Terjadi kesalahan saat menghapus data.");
        }
      }
    };
  }

  checkCookieConsent();

  // ── Info Button & Popup Logic ────────────────────────
  const infoButton = document.getElementById("infoButton");
  const infoPopup = document.getElementById("infoPopup");
  const infoCloseBtn = document.getElementById("infoCloseBtn");

  if (infoButton && infoPopup) {
    infoButton.onclick = () => {
      infoPopup.classList.add("active");
      // Prevent body scroll when popup is open
      document.body.style.overflow = "hidden";
    };
  }

  if (infoCloseBtn && infoPopup) {
    infoCloseBtn.onclick = () => {
      infoPopup.classList.remove("active");
      // Restore body scroll
      document.body.style.overflow = "";
    };
  }

  // Close popup when clicking outside
  if (infoPopup) {
    infoPopup.onclick = (e) => {
      if (e.target === infoPopup) {
        infoPopup.classList.remove("active");
        document.body.style.overflow = "";
      }
    };
  }

  // Close popup with ESC key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && infoPopup && infoPopup.classList.contains("active")) {
      infoPopup.classList.remove("active");
      document.body.style.overflow = "";
    }
  });

  // Restore signature dan files setelah semua element siap
  setTimeout(async () => {
    console.log("🚀 LamarSaya - Starting data restoration...");
    console.log("📊 Browser info:", {
      userAgent: navigator.userAgent,
      indexedDB: !!window.indexedDB,
      localStorage: !!window.localStorage
    });
    
    restoreSignature();
    await restoreFiles();
    
    console.log("✅ Data restoration complete");
  }, 100);

  // Expose debug functions to window for manual testing
  window.LamarSayaDebug = {
    async checkDB() {
      console.log("🔍 Checking IndexedDB...");
      try {
        await initDB();
        const files = await loadFilesFromDB();
        console.log(`📂 Files in database: ${files.length}`);
        files.forEach((f, i) => {
          console.log(`  ${i + 1}. ${f.name} (${formatFileSize(f.size)})`);
        });
        return files;
      } catch (e) {
        console.error("❌ Error:", e);
        return null;
      }
    },
    
    async clearDB() {
      console.log("🗑️ Clearing database...");
      try {
        await clearFilesFromDB();
        console.log("✅ Database cleared");
        selectedFiles = [];
        fuDoneFiles.clear();
        renderFileList();
      } catch (e) {
        console.error("❌ Error:", e);
      }
    },
    
    async resetDB() {
      console.log("🔄 Resetting database...");
      try {
        indexedDB.deleteDatabase(DB_NAME);
        console.log("✅ Database deleted. Refresh page to recreate.");
      } catch (e) {
        console.error("❌ Error:", e);
      }
    },
    
    getSelectedFiles() {
      console.log(`📋 Selected files in memory: ${selectedFiles.length}`);
      selectedFiles.forEach((f, i) => {
        console.log(`  ${i + 1}. ${f.name} (${formatFileSize(f.size)})`);
      });
      return selectedFiles;
    }
  };
  
  console.log("💡 Debug tools available:");
  console.log("  LamarSayaDebug.checkDB() - Check files in IndexedDB");
  console.log("  LamarSayaDebug.clearDB() - Clear all files");
  console.log("  LamarSayaDebug.resetDB() - Reset database");
  console.log("  LamarSayaDebug.getSelectedFiles() - Check files in memory");
})();

// Dropdown tiap bagian form (Data Pribadi, Detail Perusahaan, dst):
// klik judul bagian untuk buka-tutup. Bagian pertama terbuka, sisanya tertutup.
document.querySelectorAll('#form-section .form-box').forEach(function (box, i) {
  var header = box.querySelector(':scope > .section-header');
  if (!header) return;
  if (i > 0) box.classList.add('dd-tertutup');
  header.addEventListener('click', function () { box.classList.toggle('dd-tertutup'); });
});

// Dropdown Preview & Berkas per Halaman, sama seperti bagian form.
(function () {
  var preview = document.querySelector('.preview-box');
  if (preview) preview.querySelector('.preview-header').addEventListener('click', function () {
    preview.classList.toggle('dd-tertutup');
  });
  var berkas = document.getElementById('organizerBox');
  if (berkas) {
    berkas.classList.add('dd-tertutup');
    berkas.querySelector(':scope > h3').addEventListener('click', function () {
      berkas.classList.toggle('dd-tertutup');
    });
  }
})();
