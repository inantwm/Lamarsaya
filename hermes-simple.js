/**
 * HERMES SIMPLE API - No Dependencies
 * Simple version for immediate testing
 */

// Simple Hermes API object
window.hermesAPI = {
  // Test if API is loaded
  isLoaded: true,
  version: '2.1.0-template',
  
  // Get API info
  getAPIInfo: function() {
    return {
      name: 'Hermes Simple API',
      version: this.version,
      status: 'loaded',
      endpoints: [
        'fillPersonalData', 'fillCompanyData', 'fillAllData', 'getCurrentData',
        'setTemplate', 'setEmailTemplate', 'getEmailContent',
        'injectFile', 'injectFiles', 'downloadPDF', 'prepareEmail', 'sendEmail',
        'completeWorkflow', 'resetForm'
      ],
      features: {
        autoFill: true,
        templateControl: true,
        emailTemplateControl: true,
        fileInjection: true,
        pdfDownload: true,
        emailIntegration: true,
        completeWorkflow: true
      },
      templates: {
        letter: ['formal', 'operator', 'operatoraja', 'fresh'],
        email: ['ringkas', 'formal', 'v1', 'v2', 'v3']
      },
      message: 'API berhasil dimuat dengan fitur lengkap!'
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
      
      // Set template if provided
      if (data.template) {
        results.template = this.setTemplate(data.template);
      }
      
      // Set email template if provided
      if (data.emailTemplate) {
        results.emailTemplate = this.setEmailTemplate(data.emailTemplate);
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
  
  // Set letter template (formal, operator, operatoraja, fresh)
  setTemplate: function(template) {
    try {
      const templateSelect = document.getElementById('template');
      if (!templateSelect) {
        throw new Error('Template select tidak ditemukan');
      }
      
      const validTemplates = ['formal', 'operator', 'operatoraja', 'fresh'];
      if (!validTemplates.includes(template)) {
        throw new Error(`Template tidak valid. Pilihan: ${validTemplates.join(', ')}`);
      }
      
      templateSelect.value = template;
      
      // Trigger change event
      const event = new Event('change', { bubbles: true });
      templateSelect.dispatchEvent(event);
      
      return {
        success: true,
        message: 'Template surat berhasil diset',
        template: template
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },
  
  // Set email template (ringkas, formal, v1, v2, v3)
  setEmailTemplate: function(template) {
    try {
      const templateSelect = document.getElementById('emailTemplateType');
      if (!templateSelect) {
        throw new Error('Email template select tidak ditemukan');
      }
      
      const validTemplates = ['ringkas', 'formal', 'v1', 'v2', 'v3'];
      if (!validTemplates.includes(template)) {
        throw new Error(`Email template tidak valid. Pilihan: ${validTemplates.join(', ')}`);
      }
      
      templateSelect.value = template;
      
      // Trigger change event
      const event = new Event('change', { bubbles: true });
      templateSelect.dispatchEvent(event);
      
      return {
        success: true,
        message: 'Template email berhasil diset',
        template: template
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },
  
  // Get email content (generated text)
  getEmailContent: function() {
    try {
      // Switch to email tab first
      const emailTab = document.querySelector('[data-view="email"]');
      if (emailTab) {
        emailTab.click();
      }
      
      // Wait for content to load
      return new Promise((resolve) => {
        setTimeout(() => {
          const emailBox = document.getElementById('emailPreviewBox');
          if (!emailBox) {
            resolve({
              success: false,
              error: 'Email preview box tidak ditemukan'
            });
            return;
          }
          
          const text = emailBox.innerText || emailBox.textContent;
          const html = emailBox.innerHTML;
          
          // Also get subject
          const subjectPreview = document.getElementById('emailSubjectPreview');
          const subject = subjectPreview ? (subjectPreview.innerText || subjectPreview.textContent) : '';
          
          resolve({
            success: true,
            data: {
              subject: subject.trim(),
              text: text.trim(),
              html: html
            }
          });
        }, 500);
      });
    } catch (error) {
      return Promise.resolve({
        success: false,
        error: error.message
      });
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
  },
  
  // Inject file from base64 (for agents to upload files)
  injectFile: function(fileData) {
    try {
      const { base64, filename, type } = fileData;
      
      if (!base64 || !filename) {
        throw new Error('base64 dan filename wajib diisi');
      }
      
      // Convert base64 to Blob
      const byteCharacters = atob(base64.split(',')[1] || base64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: type || 'application/octet-stream' });
      
      // Create File object
      const file = new File([blob], filename, { type: type || 'application/octet-stream' });
      
      // Get file input element
      const fileInput = document.getElementById('multiFileInp');
      if (!fileInput) {
        throw new Error('File input element tidak ditemukan');
      }
      
      // Create DataTransfer to set files
      const dataTransfer = new DataTransfer();
      
      // Keep existing files
      if (fileInput.files && fileInput.files.length > 0) {
        for (let i = 0; i < fileInput.files.length; i++) {
          dataTransfer.items.add(fileInput.files[i]);
        }
      }
      
      // Add new file
      dataTransfer.items.add(file);
      
      // Set to input
      fileInput.files = dataTransfer.files;
      
      // Trigger change event
      const event = new Event('change', { bubbles: true });
      fileInput.dispatchEvent(event);
      
      return {
        success: true,
        message: 'File berhasil diinjeksi',
        filename: filename,
        size: file.size,
        type: type
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },
  
  // Inject multiple files at once
  injectFiles: function(filesArray) {
    try {
      const results = [];
      for (let fileData of filesArray) {
        const result = this.injectFile(fileData);
        results.push(result);
      }
      
      return {
        success: true,
        message: `${results.filter(r => r.success).length} file berhasil diinjeksi`,
        results: results
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },
  
  // Click download PDF button
  downloadPDF: function() {
    try {
      const form = document.getElementById('formLamaran');
      if (!form) {
        throw new Error('Form tidak ditemukan');
      }
      
      // Trigger form submit
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      
      return {
        success: true,
        message: 'Memulai download PDF'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },
  
  // Open email tab and get email content
  prepareEmail: async function() {
    try {
      // Switch to email tab
      const emailTab = document.querySelector('[data-view="email"]');
      if (emailTab) {
        emailTab.click();
      }
      
      // Get email content
      const emailContent = await this.getEmailContent();
      
      if (emailContent.success) {
        // Copy to clipboard
        navigator.clipboard.writeText(emailContent.data.text).then(() => {
          console.log('Email content copied to clipboard');
        }).catch(err => {
          console.warn('Failed to copy to clipboard:', err);
        });
        
        return {
          success: true,
          message: 'Email tab dibuka, konten di-copy ke clipboard',
          data: emailContent.data
        };
      }
      
      return emailContent;
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },
  
  // Send email via mailto (opens default email client)
  sendEmail: function(to, subject, body) {
    try {
      const mailtoLink = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailtoLink;
      
      return {
        success: true,
        message: 'Email client dibuka',
        to: to
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },
  
  // Complete workflow: fill data → download PDF → prepare email
  completeWorkflow: async function(data, emailTo, options = {}) {
    try {
      // Step 1: Fill data (including templates)
      const fillResult = this.fillAllData(data);
      if (!fillResult.success) {
        throw new Error('Gagal mengisi data: ' + fillResult.error);
      }
      
      // Step 2: Download PDF
      setTimeout(() => {
        this.downloadPDF();
      }, 1000);
      
      // Step 3: Prepare email
      if (emailTo || options.prepareEmail) {
        setTimeout(async () => {
          const emailContent = await this.getEmailContent();
          
          if (emailTo && emailContent.success) {
            // Open email client with generated content
            this.sendEmail(
              emailTo, 
              emailContent.data.subject,
              emailContent.data.text
            );
          }
        }, 3000);
      }
      
      return {
        success: true,
        message: 'Workflow lengkap dimulai (fill → PDF → email)',
        steps: [
          'Data terisi (dengan template)',
          'PDF akan diunduh dalam 1 detik',
          emailTo ? 'Email akan dibuka dalam 3 detik' : (options.prepareEmail ? 'Email akan disiapkan dalam 3 detik' : 'Email skip')
        ]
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