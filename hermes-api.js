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
   * ENDPOINT 4: Isi Semua Data Sekaligus (One-Shot) - MOST IMPORTANT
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
   */
  async generatePDF(options = {}) {
    try {
      if (!this.ready) return { success: false, error: "API belum siap" };

      const form = document.getElementById('formLamaran');
      if (!form) return { success: false, error: "Form tidak ditemukan" };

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
   */
  previewLetter() {
    try {
      if (!this.ready) return { success: false, error: "API belum siap" };

      const previewBtn = document.getElementById('btnPreview');
      if (previewBtn) {
        previewBtn.click();
      }

      return {
        success: true,
        message: "Preview sedang di-generate"
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
  /**
   * ENDPOINT 7: Get Current Form Data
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
   * ENDPOINT 8: Reset Form
   */
  resetForm() {
    try {
      if (!this.ready) return { success: false, error: "API belum siap" };

      const form = document.getElementById('formLamaran');
      if (form) {
        form.reset();
        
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
   */
  getAPIInfo() {
    return {
      name: "Hermes API - LamarSaya Controller",
      version: this.version,
      description: "API untuk mengontrol website LamarSaya secara otomatis melalui AI Agent",
      status: this.ready ? "READY" : "INITIALIZING",
      website: "https://lamarsaya.vercel.app",
      endpoints: [
        "fillPersonalData", "fillCompanyData", "configureTemplate",
        "fillAllData", "generatePDF", "previewLetter", "getCurrentData", "resetForm"
      ],
      usage: {
        mostUsed: "hermesAPI.fillAllData({personal: {...}, company: {...}})",
        example: `hermesAPI.fillAllData({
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
});`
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
  console.log('%cContoh: hermesAPI.fillAllData({ personal: {...}, company: {...} })', 'color: #64748b;');
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = HermesAPI;
}