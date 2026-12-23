import { bahan } from '../../lib/data.mjs';
import { gambarBagikan } from '../../lib/gambar.mjs';
import situs from '../../situs.mjs';

export const getStaticPaths = () => [
  { params: { id: 'beranda' }, props: { judul: 'Bahan mengajar, dari guru untuk guru.', deskripsi: situs.slogan, label: 'Diisi bersama', namaIkon: 'library-big' } },
  ...bahan.map((b) => ({ params: { id: b.id }, props: { judul: b.judul, deskripsi: b.deskripsi, label: b.rak.nama, namaIkon: b.rak.ikon } })),
];
export const GET = async ({ props }) => new Response(await gambarBagikan(props), { headers: { 'Content-Type': 'image/png' } });
