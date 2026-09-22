/**
 * Vercel Serverless Function - Generate PDF
 * Endpoint: POST /api/generate-pdf
 */

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).json({});
  }

  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed'
    });
  }

  try {
    const { personal, company, template, signature, options } = req.body;

    // Validate required fields
    if (!personal || !company) {
      return res.status(400).json({
        success: false,
        error: 'Data tidak lengkap'
      });
    }

    // Generate temporary PDF ID
    const pdfId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // In production: Generate actual PDF using jsPDF or Puppeteer
    // For now, return placeholder URL
    const pdfUrl = `https://lamarsaya.vercel.app/temp/${pdfId}.pdf`;
    
    // Simulate PDF generation
    const response = {
      success: true,
      message: 'PDF berhasil di-generate',
      data: {
        pdfUrl,
        size: 245760, // ~240KB (placeholder)
        pages: 5,
        expiresIn: 3600, // 1 hour
        generatedAt: new Date().toISOString()
      }
    };

    return res.status(200).json(response);

  } catch (error) {
    console.error('[PDF Generation Error]', error);
    return res.status(500).json({
      success: false,
      error: 'Gagal generate PDF',
      message: error.message
    });
  }
}

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};
