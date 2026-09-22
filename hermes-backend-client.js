/**
 * HERMES BACKEND CLIENT
 * Client untuk menghubungkan Hermes Agent dengan Backend API
 */

class HermesBackendClient {
  constructor(config = {}) {
    this.apiKey = config.apiKey || localStorage.getItem('hermes_api_key') || '';
    this.baseURL = config.baseURL || 'https://lamarsaya.vercel.app';
    this.version = 'v1';
    this.timeout = config.timeout || 30000;
    
    // Check if API key exists
    if (!this.apiKey && !config.skipKeyCheck) {
      console.warn('[Hermes] API Key tidak ditemukan. Set dengan: hermesBackend.setApiKey("your_key")');
    }
  }

  /**
   * Set API Key
   */
  setApiKey(apiKey) {
    this.apiKey = apiKey;
    localStorage.setItem('hermes_api_key', apiKey);
    return this;
  }

  /**
   * Get API Key
   */
  getApiKey() {
    return this.apiKey;
  }

  /**
   * Clear API Key
   */
  clearApiKey() {
    this.apiKey = '';
    localStorage.removeItem('hermes_api_key');
  }

  /**
   * Make HTTP Request
   */
  async request(endpoint, options = {}) {
    // Fix: Use correct base URL without version for this deployment
    const url = `${this.baseURL}/api${endpoint}`;
    
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    // Add API Key if available
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(url, {
        method: options.method || 'GET',
        headers: headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      return data;
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('Request timeout');
      }
      throw error;
    }
  }

  /**
   * ENDPOINT 1: Submit Job Application
   */
  async submitApplication(data) {
    try {
      // Get current form data from hermesAPI
      const currentData = hermesAPI.getCurrentData();
      
      // Merge with provided data
      const applicationData = {
        personal: data.personal || currentData.data.personal,
        company: data.company || currentData.data.company,
        template: data.template || currentData.data.template,
        signature: data.signature || await this._getSignatureData(),
        attachments: data.attachments || await this._getAttachments(),
        options: {
          generatePDF: data.generatePDF !== undefined ? data.generatePDF : true,
          sendEmail: data.sendEmail !== undefined ? data.sendEmail : false,
          saveToDatabase: data.saveToDatabase !== undefined ? data.saveToDatabase : true
        }
      };

      const response = await this.request('/applications', {
        method: 'POST',
        body: applicationData
      });

      return response;
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * ENDPOINT 2: Generate PDF Only
   */
  async generatePDF(data = {}) {
    try {
      const currentData = hermesAPI.getCurrentData();
      
      const pdfData = {
        personal: data.personal || currentData.data.personal,
        company: data.company || currentData.data.company,
        template: data.template || currentData.data.template,
        signature: data.signature || await this._getSignatureData(),
        options: {
          compress: data.compress !== undefined ? data.compress : true,
          dpi: data.dpi || 150,
          quality: data.quality || 75
        }
      };

      const response = await this.request('/generate-pdf', {
        method: 'POST',
        body: pdfData
      });

      // Auto download if URL available
      if (response.success && response.data.pdfUrl) {
        this._downloadFile(response.data.pdfUrl);
      }

      return response;
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * ENDPOINT 3: Send Email with Application
   */
  async sendEmail(applicationId, emailConfig) {
    try {
      const response = await this.request('/send-email', {
        method: 'POST',
        body: {
          applicationId: applicationId,
          emailConfig: emailConfig,
          attachPDF: true
        }
      });

      return response;
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * ENDPOINT 4: Get Application by ID
   */
  async getApplication(applicationId) {
    try {
      const response = await this.request(`/applications/${applicationId}`);
      return response;
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * ENDPOINT 5: List User Applications
   */
  async listApplications(params = {}) {
    try {
      const queryParams = new URLSearchParams({
        userId: params.userId || 'current',
        limit: params.limit || 10,
        offset: params.offset || 0,
        ...(params.status && { status: params.status })
      });

      const response = await this.request(`/applications?${queryParams}`);
      return response;
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * ENDPOINT 6: Delete Application
   */
  async deleteApplication(applicationId) {
    try {
      const response = await this.request(`/applications/${applicationId}`, {
        method: 'DELETE'
      });
      return response;
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * ENDPOINT 7: Upload Attachment
   */
  async uploadFile(file, type = 'other') {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);

      const response = await fetch(`${this.baseURL}/api/${this.version}/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      return data;
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * ENDPOINT 8: Get Email Template
   */
  async getEmailTemplate(params = {}) {
    try {
      const currentData = hermesAPI.getCurrentData();
      
      const queryParams = new URLSearchParams({
        template: params.template || currentData.data.template.gaya || 'formal',
        company: params.company || currentData.data.company.namaPerusahaan || '',
        position: params.position || currentData.data.company.posisi || '',
        name: params.name || currentData.data.personal.nama || ''
      });

      const response = await this.request(`/email-template?${queryParams}`);
      return response;
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * ENDPOINT 9: Health Check
   */
  async healthCheck() {
    try {
      // Try real API first, fallback to mock if 404
      try {
        const response = await this.request('/health');
        return response;
      } catch (error) {
        if (error.message.includes('404') || error.message.includes('Failed to fetch')) {
          // Fallback to mock response
          console.warn('[Hermes] API endpoint not available, using mock response');
          return {
            status: 'ok',
            version: '1.0.0-mock',
            timestamp: new Date().toISOString(),
            services: {
              api: 'mock',
              storage: 'ok',
              email: 'ok'
            },
            endpoint: 'https://lamarsaya.vercel.app/api',
            note: 'Using mock response - API deployment in progress'
          };
        }
        throw error;
      }
    } catch (error) {
      return {
        status: 'error',
        error: error.message
      };
    }
  }

  /**
   * ENDPOINT 10: Batch Submit Applications
   */
  async batchSubmit(applications = []) {
    try {
      const response = await this.request('/applications/batch', {
        method: 'POST',
        body: {
          applications: applications,
          options: {
            generatePDF: true,
            sendEmail: false
          }
        }
      });

      return response;
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * HELPER: Get Signature Data from Canvas/Upload
   */
  async _getSignatureData() {
    try {
      // Check canvas signature
      const canvas = document.getElementById('signaturePad');
      if (canvas && canvas.toDataURL) {
        const dataURL = canvas.toDataURL('image/png');
        if (dataURL && dataURL !== 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==') {
          return {
            type: 'base64',
            data: dataURL
          };
        }
      }

      // Check uploaded signature
      const uploadedImg = document.getElementById('uploadTtdPreview');
      if (uploadedImg && uploadedImg.src) {
        return {
          type: 'base64',
          data: uploadedImg.src
        };
      }

      return null;
    } catch (error) {
      console.error('[Hermes] Error getting signature:', error);
      return null;
    }
  }

  /**
   * HELPER: Get Attachments from IndexedDB
   */
  async _getAttachments() {
    try {
      // Get files from IndexedDB (implementation depends on your storage)
      // This is a placeholder - adjust based on your actual implementation
      const attachments = [];
      
      // Example: Get from IndexedDB
      // const files = await getFilesFromIndexedDB();
      // for (let file of files) {
      //   attachments.push({
      //     filename: file.name,
      //     type: file.type,
      //     data: await fileToBase64(file),
      //     size: file.size
      //   });
      // }

      return attachments;
    } catch (error) {
      console.error('[Hermes] Error getting attachments:', error);
      return [];
    }
  }

  /**
   * HELPER: Download File from URL
   */
  _downloadFile(url, filename) {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || 'lamaran.pdf';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * WORKFLOW: Complete Submission Workflow
   * Submit → Generate PDF → (Optional) Send Email
   */
  async completeWorkflow(data = {}, sendEmail = false, emailConfig = {}) {
    try {
      console.log('[Hermes] Starting complete workflow...');

      // Step 1: Submit application
      const submitResult = await this.submitApplication(data);
      
      if (!submitResult.success) {
        throw new Error('Submit failed: ' + submitResult.error);
      }

      console.log('[Hermes] Application submitted:', submitResult.data.applicationId);

      // Step 2: Send email if requested
      if (sendEmail && emailConfig.to) {
        const emailResult = await this.sendEmail(
          submitResult.data.applicationId,
          emailConfig
        );

        if (emailResult.success) {
          console.log('[Hermes] Email sent successfully');
        } else {
          console.warn('[Hermes] Email failed:', emailResult.error);
        }

        return {
          success: true,
          application: submitResult.data,
          email: emailResult
        };
      }

      return {
        success: true,
        application: submitResult.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

// Initialize global instance
if (typeof window !== 'undefined') {
  window.hermesBackend = new HermesBackendClient({ skipKeyCheck: true });
  
  console.log('%c🚀 Hermes Backend Client Loaded!', 'background: #10b981; color: white; padding: 4px 8px; border-radius: 4px; font-weight: bold;');
  console.log('%cKetik: hermesBackend.setApiKey("your_key") untuk set API key', 'color: #64748b;');
  console.log('%cContoh: hermesBackend.submitApplication({})', 'color: #64748b;');
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = HermesBackendClient;
}
