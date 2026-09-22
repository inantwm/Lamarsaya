/**
 * HERMES AGENT API
 * API Endpoint untuk kontrol otomatis LamarSaya
 * Dapat dipanggil oleh AI Agent (Gemini, ChatGPT, dll)
 */

class HermesAPI {
  constructor() {
    this.version = "1.0.0";
    this.ready = false;
    this.initWhenReady();
  }

  // Tunggu hingga DOM dan script.js siap
  initWhenReady() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => { this.ready = true; }, 1000);
      });
    } else {
      setTimeout(() => { this.ready = true; }, 1000);
    }
  }

  /**
   * ENDPOINT 1: Isi Form Data Pribadi
   * @param {Object} data - Data pribadi pelamar
   * @returns {Object} Response status
   */
  fillPersonalData(data) {
    try {
      if (!this.ready) return { success: false, error: "API belum siap. Tunggu beberapa detik." };

      const fields = {
        namaPelamar: data.nama || data.namaPelamar,
        tempatLahir: data.tempatLahir,
        tglLahir: data.tglLahir || data.tanggalLahir,
        pendidikan: data.pendidikan,
        alamatPelamar: data.alamat || data.alamatPelamar,
        email: data.email,
        telepon: data.telepon || data.whatsapp || data.phone
      };

      let filled = [];
      for (let [id, value] of Object.entries(fields)) {
        if (value) {
          const el = document.getElementById(id);
          if (el) {
            el.value = value;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            filled.push(id);
          }
        }
      }

      return {
        success: true,
        message: "Data pribadi berhasil diisi",
        filled: filled,
        count: filled.length
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * ENDPOINT 2: Isi Detail Perusahaan
   * @param {Object} data - Data perusahaan
   * @returns {Object} Response status
   */
  fillCompanyData(data) {
    try {
      if (!this.ready) return { success: false, error: "API belum siap" };

      const fields = {
        kotaSurat: data.kotaSurat || data.kota,
        tanggalSurat: data.tanggalSurat || new Date().toISOString().split('T')[0],
        namaPT: data.namaPT || data.namaPerusahaan || data.perusahaan,
        posisi: data.posisi || data.posisiDilamar
      };

      let filled = [];
      for (let [id, value] of Object.entries(fields)) {
        if (value) {
          const el = document.getElementById(id);
          if (el) {
            el.value = value;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            filled.push(id);
          }
        }
      }

      return {
        success: true,
        message: "Data perusahaan berhasil diisi",
        filled: filled
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * ENDPOINT 3: Pilih Template & Lampiran
   * @param {Object} data - Konfigurasi template dan lampiran
   * @returns {Object} Response status
   */
  configureTemplate(data) {
    try {
      if (!this.ready) return { success: false, error: "API belum siap" };

      // Set template/gaya bahasa
      if (data.template) {
        const templateEl = document.getElementById('template');
        if (templateEl) {
          templateEl.value = data.template;
          templateEl.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }

      // Set lampiran checkbox
      const lampiran = {
        includeCV: data.includeCV || data.sertakanCV,
        includePasFoto: data.includePasFoto || data.sertakanPasFoto,
        includeSKCK: data.includeSKCK || data.sertakanSKCK
      };

      let checked = [];
      for (let [id, value] of Object.entries(lampiran)) {
        if (value === true || value === "true") {
          const el = document.getElementById(id);
          if (el) {
            el.checked = true;
            el.dispatchEvent(new Event('change', { bubbles: true }));
            checked.push(id);
          }
        }
      }

      // Berkas lain
      if (data.berkasLain) {
        const berkasLainEl = document.getElementById('berkasLain');
        if (berkasLainEl) {
          berkasLainEl.value = data.berkasLain;
        }
      }

      return {
        success: true,
        message: "Template dan lampiran berhasil dikonfigurasi",
        checked: checked
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * ENDPOINT 4: Isi Semua Data Sekaligus (One-Shot)
   * @param {Object} fullData - Semua data lamaran
   * @returns {Object} Response status
   */
  fillAllData(fullData) {
    try {
      if (!this.ready) return { success: false, error: "API belum siap" };

      const results = {
        personal: this.fillPersonalData(fullData.personal || fullData),
        company: this.fillCompanyData(fullData.company || fullData),
        template: this.configureTemplate(fullData.template || fullData)
      };

      const allSuccess = results.personal.success && results.company.success && results.template.success;

      return {
        success: allSuccess,
        message: allSuccess ? "Semua data berhasil diisi!" : "Beberapa data gagal diisi",
        details: results
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * ENDPOINT 5: Generate & Download PDF
   * @param {Object} options - Opsi download (opsional)
   * @returns {Object} Response status
   */
  async generatePDF(options = {}) {
    try {
      if (!this.ready) return { success: false, error: "API belum siap" };

      // Trigger form submit untuk generate PDF
      const form = document.getElementById('formLamaran');
      if (!form) return { success: false, error: "Form tidak ditemukan" };

      // Dispatch submit event
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

      return {
        success: true,
        message: "PDF sedang di-generate. Periksa folder Downloads Anda.",
        note: "Proses download otomatis dimulai"
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * ENDPOINT 6: Preview Surat
   * @returns {Object} Response dengan preview HTML
   */
  previewLetter() {
    try {
      if (!this.ready) return { success: false, error: "API belum siap" };

      const previewBtn = document.getElementById('btnPreview');
      if (previewBtn) {
        previewBtn.click();
      }

      // Tunggu preview ter-render
      setTimeout(() => {
        const previewArea = document.getElementById('previewArea');
        if (previewArea) {
          return {
            success: true,
            message: "Preview berhasil di-generate",
            html: previewArea.innerHTML
          };
        }
      }, 500);

      return {
        success: true,
        message: "Preview sedang di-generate"
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * ENDPOINT 7: Get Email Template
   * @returns {Object} Response dengan template email
   */
  getEmailTemplate() {
    try {
      if (!this.ready) return { success: false, error: "API belum siap" };

      // Switch ke tab email
      const emailTab = document.querySelector('[data-view="email"]');
      if (emailTab) {
        emailTab.click();
      }

      setTimeout(() => {
        const emailBox = document.getElementById('emailPreviewBox');
        if (emailBox) {
          return {
            success: true,
            message: "Template email berhasil diambil",
            html: emailBox.innerHTML,
            text: emailBox.innerText
          };
        }
      }, 500);

      return {
        success: true,
        message: "Template email sedang di-generate"
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * ENDPOINT 8: Buka Email Client (Gmail/Outlook)
   * @param {string} emailTo - Email tujuan
   * @returns {Object} Response status
   */
  openEmailClient(emailTo = "") {
    try {
      if (!this.ready) return { success: false, error: "API belum siap" };

      const btnSendEmail = document.getElementById('btnSendEmail');
      if (btnSendEmail) {
        btnSendEmail.click();
        return {
          success: true,
          message: "Email client dibuka",
          note: "User akan diarahkan ke aplikasi email"
        };
      }

      return { success: false, error: "Tombol kirim email tidak ditemukan" };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * ENDPOINT 9: Get Current Form Data
   * @returns {Object} Data form saat ini
   */
  getCurrentData() {
    try {
      if (!this.ready) return { success: false, error: "API belum siap" };

      const data = {
        personal: {
          nama: document.getElementById('namaPelamar')?.value || "",
          tempatLahir: document.getElementById('tempatLahir')?.value || "",
          tanggalLahir: document.getElementById('tglLahir')?.value || "",
          pendidikan: document.getElementById('pendidikan')?.value || "",
          alamat: document.getElementById('alamatPelamar')?.value || "",
          email: document.getElementById('email')?.value || "",
          telepon: document.getElementById('telepon')?.value || ""
        },
        company: {
          kotaSurat: document.getElementById('kotaSurat')?.value || "",
          tanggalSurat: document.getElementById('tanggalSurat')?.value || "",
          namaPerusahaan: document.getElementById('namaPT')?.value || "",
          posisi: document.getElementById('posisi')?.value || ""
        },
        template: {
          gaya: document.getElementById('template')?.value || "",
          includeCV: document.getElementById('includeCV')?.checked || false,
          includePasFoto: document.getElementById('includePasFoto')?.checked || false,
          includeSKCK: document.getElementById('includeSKCK')?.checked || false,
          berkasLain: document.getElementById('berkasLain')?.value || ""
        }
      };

      return {
        success: true,
        message: "Data berhasil diambil",
        data: data
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * ENDPOINT 10: Reset Form
   * @returns {Object} Response status
   */
  resetForm() {
    try {
      if (!this.ready) return { success: false, error: "API belum siap" };

      const form = document.getElementById('formLamaran');
      if (form) {
        form.reset();
        
        // Clear checkboxes
        ['includeCV', 'includePasFoto', 'includeSKCK'].forEach(id => {
          const el = document.getElementById(id);
          if (el) el.checked = false;
        });

        return {
          success: true,
          message: "Form berhasil di-reset"
        };
      }

      return { success: false, error: "Form tidak ditemukan" };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * ENDPOINT INFO: Dokumentasi API
   * @returns {Object} Dokumentasi lengkap
   */
  getAPIInfo() {
    return {
      name: "Hermes API - LamarSaya Controller",
      version: this.version,
      description: "API untuk mengontrol website LamarSaya secara otomatis melalui AI Agent",
      status: this.ready ? "READY" : "INITIALIZING",
      endpoints: [
        {
          name: "fillPersonalData",
          description: "Isi data pribadi pelamar",
          params: {
            nama: "string",
            tempatLahir: "string",
            tglLahir: "string (YYYY-MM-DD)",
            pendidikan: "string",
            alamat: "string",
            email: "string",
            telepon: "string"
          },
          example: `hermesAPI.fillPersonalData({
  nama: "Budi Santoso",
  tempatLahir: "Jakarta",
  tglLahir: "1995-05-15",
  pendidikan: "S1 Teknik Informatika",
  alamat: "Jl. Merdeka No. 10, Jakarta",
  email: "budi@email.com",
  telepon: "081234567890"
})`
        },
        {
          name: "fillCompanyData",
          description: "Isi data perusahaan yang dilamar",
          params: {
            kotaSurat: "string",
            tanggalSurat: "string (YYYY-MM-DD)",
            namaPT: "string",
            posisi: "string"
          },
          example: `hermesAPI.fillCompanyData({
  kotaSurat: "Jakarta",
  tanggalSurat: "2024-01-15",
  namaPT: "PT Maju Jaya",
  posisi: "Software Engineer"
})`
        },
        {
          name: "configureTemplate",
          description: "Konfigurasi template dan lampiran",
          params: {
            template: "string (formal/operator/operatoraja/fresh)",
            includeCV: "boolean",
            includePasFoto: "boolean",
            includeSKCK: "boolean",
            berkasLain: "string (comma separated)"
          },
          example: `hermesAPI.configureTemplate({
  template: "formal",
  includeCV: true,
  includePasFoto: true,
  includeSKCK: false,
  berkasLain: "Ijazah, Transkrip Nilai"
})`
        },
        {
          name: "fillAllData",
          description: "Isi semua data sekaligus (one-shot)",
          params: {
            personal: "object",
            company: "object",
            template: "object"
          },
          example: `hermesAPI.fillAllData({
  personal: {
    nama: "Budi Santoso",
    tempatLahir: "Jakarta",
    tglLahir: "1995-05-15",
    pendidikan: "S1 Teknik Informatika",
    alamat: "Jl. Merdeka No. 10",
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
})`
        },
        {
          name: "generatePDF",
          description: "Generate dan download PDF surat lamaran",
          params: {},
          example: "hermesAPI.generatePDF()"
        },
        {
          name: "previewLetter",
          description: "Tampilkan preview surat",
          params: {},
          example: "hermesAPI.previewLetter()"
        },
        {
          name: "getEmailTemplate",
          description: "Ambil template email lamaran",
          params: {},
          example: "hermesAPI.getEmailTemplate()"
        },
        {
          name: "openEmailClient",
          description: "Buka email client untuk kirim lamaran",
          params: {},
          example: "hermesAPI.openEmailClient()"
        },
        {
          name: "getCurrentData",
          description: "Ambil data form saat ini",
          params: {},
          example: "hermesAPI.getCurrentData()"
        },
        {
          name: "resetForm",
          description: "Reset semua form",
          params: {},
          example: "hermesAPI.resetForm()"
        }
      ],
      usage: {
        initialization: "const hermesAPI = new HermesAPI();",
        checkStatus: "hermesAPI.getAPIInfo();",
        fullWorkflow: `// 1. Isi semua data
const result = hermesAPI.fillAllData({
  personal: { nama: "Budi", email: "budi@email.com", ... },
  company: { namaPT: "PT ABC", posisi: "Developer" },
  template: { template: "formal", includeCV: true }
});

// 2. Preview (opsional)
hermesAPI.previewLetter();

// 3. Generate PDF
hermesAPI.generatePDF();`
      }
    };
  }
}

// Initialize Global API Instance
if (typeof window !== 'undefined') {
  window.hermesAPI = new HermesAPI();
  
  // Expose to console for debugging
  console.log('%c🤖 Hermes API Loaded!', 'background: #2563eb; color: white; padding: 4px 8px; border-radius: 4px; font-weight: bold;');
  console.log('%cKetik: hermesAPI.getAPIInfo() untuk melihat dokumentasi', 'color: #64748b;');
  console.log('%cContoh: hermesAPI.fillPersonalData({ nama: "Budi", email: "budi@email.com" })', 'color: #64748b;');
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = HermesAPI;
}
