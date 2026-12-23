/** Dijalankan sebelum halaman digambar: tema supaya tidak berkedip, dan animasi pembuka sekali setiap situs dibuka. */
(() => {
  const akar = document.documentElement;
  const baca = (k) => { try { return JSON.parse(localStorage.getItem(`pustaka-guru:${k}`)); } catch { return null; } };
  const gelap = matchMedia('(prefers-color-scheme: dark)');
  const pasang = () => {
    const tema = baca('tema') ?? (gelap.matches ? 'gelap' : 'terang');
    akar.dataset.tema = tema;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tema === 'gelap' ? '#0C1A16' : '#134235');
  };
  pasang();
  gelap.addEventListener('change', pasang);
  addEventListener('storage', pasang);
  addEventListener('tema', pasang);

  // Animasi pembuka. Tidak diputar saat pindah halaman, atau bila perangkat meminta gerakan dikurangi.
  let pernah = true;
  try { pernah = sessionStorage.getItem('pustaka-guru:pembuka') === '1'; sessionStorage.setItem('pustaka-guru:pembuka', '1'); } catch { /* penyimpanan dimatikan: lewati saja */ }
  if (pernah || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  akar.dataset.pembuka = 'main';
  const lewati = () => { if (akar.dataset.pembuka) akar.dataset.pembuka = 'tutup'; };
  const selesai = (e) => {
    if (e.target.id !== 'pembuka') return;
    delete akar.dataset.pembuka;
    document.removeEventListener('animationend', selesai);
    removeEventListener('pointerdown', lewati);
    removeEventListener('keydown', lewati);
    dispatchEvent(new Event('pembuka-selesai'));
  };
  document.addEventListener('animationend', selesai);
  addEventListener('pointerdown', lewati);
  addEventListener('keydown', lewati);
})();
