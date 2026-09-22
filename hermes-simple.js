/**
 * HERMES SIMPLE API - No Dependencies
 * Simple version for immediate testing
 */

// Simple Hermes API object
window.hermesAPI = {
  // Test if API is loaded
  isLoaded: true,
  version: '1.0.0-simple',
  
  // Get API info
  getAPIInfo: function() {
    return {
      name: 'Hermes Simple API',
      version: this.version,
      status: 'loaded',
      endpoints: ['fillPersonalData', 'fillCompanyData', 'fillAllData', 'getCurrentData'],
      message: 'API berhasil dimuat!'
    };
  },
  
  // Fill personal data
  fillPersonalData: function(data) {
    try {
      if (data.nama) {
        const namaField = document.getElementById('namaPelamar');
        if (namaField) namaField.value = data.nama;
      }
      
      if (data.email) {
        const emailField = document.getElementById('email');
        if (emailField) emailField.value = data.email;
      }
      
      if (data.telepon) {
        const teleponField = document.getElementById('telepon');
        if (teleponField) teleponField.value = data.telepon;
      }
      
      if (data.alamat) {
        const alamatField = document.getElementById('alamatPelamar');
        if (alamatField) alamatField.value = data.alamat;
      }
      
      return {
        success: true,
        message: 'Data pribadi berhasil diisi',
        data: data
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },
  
  // Fill company data
  fillCompanyData: function(data) {
    try {
      if (data.namaPT) {
        const namaField = document.getElementById('namaPT');
        if (namaField) namaField.value = data.namaPT;
      }
      
      if (data.posisi) {
        const posisiField = document.getElementById('posisi');
        if (posisiField) posisiField.value = data.posisi;
      }
      
      return {
        success: true,
        message: 'Data perusahaan berhasil diisi',
        data: data
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },
  
  // Fill all data at once
  fillAllData: function(data) {
    try {
      let results = {};
      
      if (data.personal) {
        results.personal = this.fillPersonalData(data.personal);
      }
      
      if (data.company) {
        results.company = this.fillCompanyData(data.company);
      }
      
      return {
        success: true,
        message: 'Semua data berhasil diisi',
        results: results
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },
  
  // Get current form data
  getCurrentData: function() {
    try {
      const data = {
        personal: {
          nama: document.getElementById('namaPelamar')?.value || '',
          email: document.getElementById('email')?.value || '',
          telepon: document.getElementById('telepon')?.value || '',
          alamat: document.getElementById('alamatPelamar')?.value || ''
        },
        company: {
          namaPT: document.getElementById('namaPT')?.value || '',
          posisi: document.getElementById('posisi')?.value || ''
        }
      };
      
      return {
        success: true,
        data: data
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },
  
  // Reset form
  resetForm: function() {
    try {
      const fields = [
        'namaPelamar', 'email', 'telepon', 'alamatPelamar',
        'namaPT', 'posisi'
      ];
      
      fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) field.value = '';
      });
      
      return {
        success: true,
        message: 'Form berhasil di-reset'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
};

// Simple Backend Mock
window.hermesBackend = {
  isLoaded: true,
  version: '1.0.0-mock',
  
  healthCheck: function() {
    return Promise.resolve({
      status: 'ok',
      version: this.version,
      timestamp: new Date().toISOString(),
      services: {
        api: 'mock',
        storage: 'ok',
        email: 'mock'
      },
      endpoint: 'https://lamarsaya.vercel.app/api',
      note: 'Using simplified mock API'
    });
  },
  
  submitApplication: function(data) {
    return Promise.resolve({
      success: true,
      message: 'Lamaran berhasil disubmit (mock)',
      data: {
        applicationId: 'app_' + Date.now(),
        status: 'submitted',
        createdAt: new Date().toISOString()
      }
    });
  }
};

// Log success
console.log('%c🚀 Hermes Simple API Loaded!', 'background: #10b981; color: white; padding: 4px 8px; border-radius: 4px; font-weight: bold;');
console.log('%cTest dengan: hermesAPI.getAPIInfo()', 'color: #64748b;');
console.log('%cContoh: hermesAPI.fillAllData({personal:{nama:"John"}, company:{namaPT:"PT Test"}})', 'color: #64748b;');