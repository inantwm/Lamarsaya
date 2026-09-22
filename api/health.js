/**
 * Vercel Serverless Function - Health Check
 * Endpoint: GET /api/health
 */

module.exports = function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).json({});
  }

  if (req.method !== 'GET') {
    return res.status(405).json({
      status: 'error',
      error: 'Method not allowed'
    });
  }

  // Return health status
  return res.status(200).json({
    status: 'ok',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    services: {
      api: 'ok',
      storage: 'ok',
      email: 'ok'
    },
    endpoint: 'https://lamarsaya.vercel.app/api'
  });
};
