/** Dijalankan sebelum halaman digambar, supaya tema tidak berkedip. */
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
})();
