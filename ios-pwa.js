// Khusus iPhone/iPad: petunjuk pasang dan simpan PDF di mode aplikasi
(function () {
  var isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!isIos) return;
  var standalone = navigator.standalone === true ||
    window.matchMedia('(display-mode: standalone)').matches;

  function bar(text, buttons) {
    var box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:10000;background:#fff;color:#0f172a;border:1px solid #e2e8f0;border-radius:16px;box-shadow:0 8px 24px rgba(15,23,42,.18);padding:14px;font-size:14px;line-height:1.5';
    var p = document.createElement('div');
    p.textContent = text;
    box.appendChild(p);
    buttons.forEach(function (b) {
      var el = document.createElement('button');
      el.type = 'button';
      el.textContent = b[0];
      el.style.cssText = 'margin:10px 8px 0 0;padding:9px 16px;border-radius:999px;border:1px solid #1e7fde;font-weight:700;background:' + (b[2] ? '#1e7fde;color:#fff' : '#fff;color:#1e7fde');
      el.onclick = function () { b[1](box); };
      box.appendChild(el);
    });
    document.body.appendChild(box);
  }

  // Dipanggil script.js. Di mode aplikasi, share sheet butuh ketukan baru.
  window.lsIosSave = function (blob, name) {
    if (!standalone || !navigator.canShare) return false;
    var file = new File([blob], name, { type: 'application/pdf' });
    if (!navigator.canShare({ files: [file] })) return false;
    bar('PDF siap: ' + name, [
      ['Simpan / Bagikan', function (box) {
        navigator.share({ files: [file] }).then(function () { box.remove(); }).catch(function () {});
      }, true],
      ['Tutup', function (box) { box.remove(); }]
    ]);
    return true;
  };

  var KEY = 'lamarsaya_ios_hint';
  window.addEventListener('load', function () {
    try { if (standalone || localStorage.getItem(KEY)) return; } catch (e) {}
    bar('Pasang LamarSaya di iPhone: buka di Safari, ketuk tombol Bagikan, lalu "Tambah ke Layar Utama".', [
      ['Mengerti', function (box) {
        try { localStorage.setItem(KEY, '1'); } catch (e) {}
        box.remove();
      }, true]
    ]);
  });
})();
