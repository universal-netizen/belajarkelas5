if ('serviceWorker' in navigator) {
  let diminta = false;
  navigator.serviceWorker.register('sw.js').then(reg => {
    const tawarkan = () => {
      if (!reg.waiting || !navigator.serviceWorker.controller || document.querySelector('.update-btn')) return;
      const b = document.createElement('button');
      b.className = 'update-btn';
      b.textContent = 'Versi baru tersedia, muat ulang';
      b.onclick = () => { diminta = true; reg.waiting.postMessage('pakai-versi-baru'); };
      document.body.appendChild(b);
    };
    tawarkan();
    reg.addEventListener('updatefound', () => reg.installing.addEventListener('statechange', tawarkan));
  });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (diminta) location.reload(); });
}
