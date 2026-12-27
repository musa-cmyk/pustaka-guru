/** Satu-satunya tempat identitas situs. Ubah di sini saja. */
const situs = {
  nama: 'Pustaka Guru',
  slogan: 'Bahan mengajar untuk guru umum dan diniyah di SD, MI, dan SDIT/SDIP, diisi bersama oleh sesama guru.',
  repo: 'musa-cmyk/pustaka-guru',
  asal: 'https://musa-cmyk.github.io',
  dasar: '/pustaka-guru/',
  pembuat: 'musa-cmyk',
  brand: 'Ruang Digital',
  web: 'https://ruangdigital-id.vercel.app/',
  saweria: 'https://saweria.co/pixeldev',
  ajakanSetelah: 10,
};
situs.alamat = situs.asal + situs.dasar;
situs.github = `https://github.com/${situs.repo}`;
situs.atribusi = `Dibuat oleh ${situs.pembuat} · ${situs.brand}`;
export default situs;
