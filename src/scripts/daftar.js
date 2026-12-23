import { cocok, nilai, ratakan, uraikan } from './cari.js';
import { daftarFavorit } from './simpanan.js';

const $ = (id) => document.getElementById(id);
const HALAMAN = 30;
const baris = [...document.querySelectorAll('#daftar > li')].map((el, urutan) => {
  const d = JSON.parse(el.dataset.b);
  return { el, urutan, ...d, judul: ratakan(d.judul), isi: ratakan(d.isi) };
});
const isian = { untuk: $('untuk'), tingkat: $('tingkat'), mapel: $('mapel'), biaya: $('biaya'), periksa: $('periksa'), urut: $('urut') };
const tab = [...document.querySelectorAll('[data-rak]')];
const awal = new URLSearchParams(location.search);
let rak = tab.some((t) => t.dataset.rak === awal.get('rak')) ? awal.get('rak') : '';
let batas = HALAMAN;
for (const [k, el] of Object.entries(isian)) if ([...el.options].some((o) => o.value === awal.get(k))) el.value = awal.get(k);
$('cari').value = awal.get('q') ?? '';

function gambar() {
  const f = Object.fromEntries(Object.entries(isian).map(([k, el]) => [k, el.value]));
  const q = uraikan($('cari').value);
  const favorit = daftarFavorit();
  const saring = { ...f, tingkat: f.tingkat || q.kelas };
  const cari = (longgar) => baris.map((b) => ({ b, c: cocok(b, saring), n: nilai(b, q, longgar) })).filter((x) => x.c && x.n && (rak !== 'favorit' || favorit.includes(x.b.id)));
  const persis = cari(false), mendekati = !persis.length && q.konsep.length > 1;
  const hasil = mendekati ? cari(true) : persis;
  const jumlah = (id) => hasil.filter((x) => !id || id === 'favorit' || x.b.rak === id).length;
  for (const t of tab) {
    const id = t.dataset.rak;
    t.setAttribute('aria-pressed', String(id === rak));
    t.querySelector('small').textContent = id === 'favorit' ? favorit.filter((s) => baris.some((b) => b.id === s)).length : rak === 'favorit' ? '' : jumlah(id);
  }
  const tampil = hasil.filter((x) => !rak || rak === 'favorit' || x.b.rak === rak)
    .sort((a, z) => (f.urut === 'coba' ? z.b.coba - a.b.coba : 0) || (f.urut === 'judul' ? a.b.judul.localeCompare(z.b.judul, 'id') : 0) || (mendekati ? z.n - a.n : 0) || z.c - a.c || z.n - a.n || a.b.urutan - z.b.urutan);
  const terlihat = new Set(tampil.slice(0, batas).map((x) => x.b));
  for (const b of baris) b.el.hidden = !terlihat.has(b);
  $('daftar').append(...tampil.map((x) => x.b.el));
  $('status').textContent = !tampil.length ? '' : mendekati ? `Tidak ada yang persis. Ini ${tampil.length} bahan yang mendekati.` : `${tampil.length} bahan`;
  $('kosong').hidden = tampil.length > 0;
  $('kosong-favorit').hidden = !(rak === 'favorit' && !favorit.length);
  $('kosong-hasil').hidden = !$('kosong-favorit').hidden;
  $('lebih').hidden = tampil.length <= batas;
  $('hapus').hidden = !(f.untuk || f.tingkat || f.mapel || f.biaya || f.periksa || $('cari').value);
  $('sorotan').hidden = Boolean(rak) || !$('hapus').hidden;
  const p = new URLSearchParams();
  if (rak) p.set('rak', rak);
  if ($('cari').value.trim()) p.set('q', $('cari').value.trim());
  for (const [k, v] of Object.entries(f)) if (v && !(k === 'urut' && v === 'baru')) p.set(k, v);
  history.replaceState(null, '', p.size ? `?${p}` : location.pathname);
}
const ulang = () => { batas = HALAMAN; gambar(); };
for (const t of tab) t.addEventListener('click', () => { rak = t.dataset.rak; ulang(); t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
for (const el of Object.values(isian)) el.addEventListener('change', ulang);
$('cari').addEventListener('input', ulang);
$('form-cari').addEventListener('submit', (e) => { e.preventDefault(); $('map').scrollIntoView({ block: 'start' }); });
$('lebih').addEventListener('click', () => { batas += HALAMAN; gambar(); });
for (const el of document.querySelectorAll('[data-hapus]')) el.addEventListener('click', () => { for (const [k, s] of Object.entries(isian)) if (k !== 'urut') s.value = ''; $('cari').value = ''; ulang(); });
document.addEventListener('favorit', gambar);
gambar();
