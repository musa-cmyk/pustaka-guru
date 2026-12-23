import situs from '../situs.mjs';

export const GET = () => new Response(JSON.stringify({
  id: situs.dasar, name: situs.nama, short_name: situs.nama, description: situs.slogan, lang: 'id',
  start_url: situs.dasar, scope: situs.dasar, display: 'standalone', background_color: '#134235', theme_color: '#134235',
  icons: [
    { src: `${situs.dasar}ikon/ikon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: `${situs.dasar}ikon/ikon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: `${situs.dasar}ikon/ikon-maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
  shortcuts: [{ name: 'Kirim bahan', url: `${situs.dasar}kirim/`, icons: [{ src: `${situs.dasar}ikon/ikon-192.png`, sizes: '192x192' }] }],
}), { headers: { 'Content-Type': 'application/manifest+json' } });
