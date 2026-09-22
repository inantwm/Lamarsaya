/**
 * TEMPORARY LOADER - Load hermes-backend-client from GitHub
 * Use this in browser console while waiting for Vercel deploy
 */

(async function loadHermesBackend() {
  console.log('%c🔧 Loading Hermes Backend Client...', 'color: #10b981; font-weight: bold;');
  
  // Load from GitHub via JSDelivr CDN
  const script = document.createElement('script');
  script.src = 'https://cdn.jsdelivr.net/gh/inantwm/Lamarsaya@main/hermes-backend-client.js';
  script.onload = function() {
    console.log('%c✅ Hermes Backend Client loaded!', 'color: #10b981; font-weight: bold;');
    console.log('Test: hermesBackend.healthCheck()');
  };
  script.onerror = function() {
    console.error('%c❌ Failed to load Hermes Backend Client', 'color: #ef4444; font-weight: bold;');
    console.log('Trying alternative URL...');
    
    // Try alternative: raw GitHub
    const script2 = document.createElement('script');
    script2.src = 'https://raw.githubusercontent.com/inantwm/Lamarsaya/main/hermes-backend-client.js';
    document.body.appendChild(script2);
  };
  
  document.body.appendChild(script);
  
  // Wait for load
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Test
  if (typeof hermesBackend !== 'undefined') {
    console.log('%c✅ SUCCESS! hermesBackend is now available', 'background: #10b981; color: white; padding: 4px 8px; border-radius: 4px;');
    
    // Test health check
    try {
      const health = await hermesBackend.healthCheck();
      console.log('%c✅ Backend Health:', 'color: #10b981;', health);
    } catch (error) {
      console.warn('%c⚠️ Backend health check failed:', 'color: #f59e0b;', error.message);
    }
  } else {
    console.error('%c❌ hermesBackend still not defined', 'color: #ef4444;');
    console.log('Please try deploying to Vercel first.');
  }
})();
