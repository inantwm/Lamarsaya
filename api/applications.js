/**
 * Vercel Serverless Function - Submit Application
 * Endpoint: POST /api/applications
 */

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export default async function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).json({});
  }

  // Only allow POST for creating applications
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed'
    });
  }

  try {
    // Get data from request body
    const { personal, company, template, signature, attachments, options } = req.body;

    // Validate required fields
    if (!personal || !personal.nama || !personal.email) {
      return res.status(400).json({
        success: false,
        error: 'Data pribadi tidak lengkap',
        details: {
          'personal.nama': !personal?.nama ? 'Nama wajib diisi' : undefined,
          'personal.email': !personal?.email ? 'Email wajib diisi' : undefined,
        }
      });
    }

    if (!company || !company.namaPT || !company.posisi) {
      return res.status(400).json({
        success: false,
        error: 'Data perusahaan tidak lengkap',
        details: {
          'company.namaPT': !company?.namaPT ? 'Nama perusahaan wajib diisi' : undefined,
          'company.posisi': !company?.posisi ? 'Posisi wajib diisi' : undefined,
        }
      });
    }

    // Generate application ID
    const applicationId = `app_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Create application object
    const application = {
      applicationId,
      personal,
      company,
      template: template || {},
      signature,
      attachments: attachments || [],
      options: options || {},
      status: 'submitted',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // In production, save to database (Supabase, MongoDB, etc.)
    // For now, we'll just return the data
    
    // Generate PDF URL (placeholder - implement actual PDF generation)
    const pdfUrl = `https://lamarsaya.vercel.app/files/${applicationId}.pdf`;
    const downloadUrl = `https://lamarsaya.vercel.app/download/${applicationId}`;

    // Calculate expiry (7 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // Return success response
    return res.status(201).json({
      success: true,
      message: 'Lamaran berhasil disubmit',
      data: {
        applicationId,
        pdfUrl,
        downloadUrl,
        createdAt: application.createdAt,
        expiresAt: expiresAt.toISOString(),
        application: {
          personal: application.personal,
          company: application.company,
          status: application.status
        }
      }
    });

  } catch (error) {
    console.error('[API Error]', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
}

// Add CORS headers to all responses
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};
