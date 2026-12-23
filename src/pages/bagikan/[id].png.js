import { bahan, paket } from '../../lib/data.mjs';
import { gambarBagikan } from '../../lib/gambar.mjs';
import situs from '../../situs.mjs';

export const getStaticPaths = () => [
  { params: { id: 'beranda' }, props: { judul: 'Bahan mengajar, dari guru untuk guru.', deskripsi: situs.slogan, label: 'Diisi bersama', namaIkon: 'library-big' } },
  ...paket.map((p) => ({ params: { id: `paket-${p.id}` }, props: { judul: p.judul, deskripsi: p.deskripsi, label: `Paket ${p.isi.length} bahan`, namaIkon: p.ikon } })),
  ...bahan.map((b) => ({ params: { id: b.id }, props: { judul: b.judul, deskripsi: b.deskripsi, label: b.rak.nama, namaIkon: b.rak.ikon } })),
];
export const GET = async ({ props }) => new Response(await gambarBagikan(props), { headers: { 'Content-Type': 'image/png' } });
