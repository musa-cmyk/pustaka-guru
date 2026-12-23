import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { alamatForm, bahan, pilihan, siapkanBahan, sidikIsi } from '../src/lib/data.mjs';
import { cocok, nilai, ratakan, uraikan } from '../src/scripts/cari.js';
import { muat } from './bantu.mjs';

test('pilihan di Apps Script sama dengan data situs', () => assert.deepEqual(JSON.parse(JSON.stringify(muat().PILIHAN)), pilihan, 'Jalankan: npm run skrip'));
test('data bahan tidak memuat email, dan isinya bersih', () => {
  const { bersih } = muat();
  for (const n of readdirSync('data/bahan')) {
    const isi = readFileSync(`data/bahan/${n}`, 'utf8'), e = JSON.parse(isi);
    assert.doesNotMatch(isi, /[^\s"@]+@[^\s"@]+\.[a-z]{2,}/i, n);
    if (e.sembunyi) continue;
    assert.equal(n, `${e.id}.json`);
    assert.equal(bersih(e.deskripsi, 400), e.deskripsi);
  }
});
test('bahan awal lolos aturan yang sama dengan kiriman', () => {
  const { cariMasalah } = muat();
  for (const n of readdirSync('data/bahan')) {
    const e = JSON.parse(readFileSync(`data/bahan/${n}`, 'utf8'));
    if (e.sembunyi || e.penyumbang !== 'Pustaka Guru') continue;
    assert.deepEqual([...cariMasalah(e, e.link, {})], [], n);
    for (const r of pilihan.rak.find((x) => x.id === e.rak).rinci) if (r.wajib) assert.ok(e.rinci[r.id], `${n}: ${r.id}`);
  }
});
test('link rusak: ditandai, lalu disembunyikan; link berbahaya dibuang', () => {
  const e = { id: 'x', judul: 'x', rak: 'ppt', link: 'https://a.id/' };
  assert.equal(siapkanBahan(e, { gagal: 1 }).bermasalah, false);
  assert.equal(siapkanBahan(e, { gagal: 2 }).bermasalah, true);
  assert.equal(siapkanBahan(e, { gagal: 6 }), null);
  assert.equal(siapkanBahan({ ...e, link: 'javascript:alert(1)' }).link, '');
  assert.equal(siapkanBahan({ id: 'x', sembunyi: true }), null);
});
const cari = (teks, f = {}) => { const q = uraikan(teks); return bahan.map((b) => ({ id: b.id, c: cocok({ rak: b.rak.id, untuk: b.untuk.map((x) => x.id), tingkat: b.tingkat.map((x) => x.id), mapel: b.mapel.map((x) => x.id), diniyah: b.mapel.some((x) => x.agama || x.diniyah), biaya: b.biaya }, { tingkat: q.kelas, ...f }), n: nilai({ judul: ratakan(b.judul), isi: ratakan([b.judul, b.deskripsi, b.rak.nama, ...b.mapel.map((m) => m.nama), ...Object.values(b.rinci)].join(' ')) }, q) })).filter((x) => x.c && x.n).map((x) => x.id); };
test('pencarian memahami kalimat dan ejaan sehari-hari', () => {
  assert.ok(cari('aku butuh bahan pecahan kelas 4').includes('pecahan-kertas-lipat'));
  assert.ok(!cari('pecahan kelas 1').includes('pecahan-kertas-lipat'));
  assert.ok(cari('wudhu').includes('estafet-urutan-wudu'));
  assert.ok(cari('fikih').includes('estafet-urutan-wudu'));
  assert.ok(cari('powerpoint').includes('canva-ppt-pendidikan'));
  assert.deepEqual(cari('zzzz'), []);
});
test('filter mapel menyertakan bahan lintas mapel', () => { const h = cari('', { mapel: 'matematika' }); assert.ok(h.includes('tepuk-kelipatan') && h.includes('tiket-keluar') && !h.includes('dadu-kalimat')); });
test('alamat formulir kosong menghasilkan teks kosong', () => assert.equal(typeof alamatForm('coba', 'x'), 'string'));
test('pencarian longgar menerima sebagian kata', () => { const q = uraikan('game pecahan'); const b = { judul: ratakan('Pecahan Senilai'), isi: ratakan('Pecahan Senilai kertas') }; assert.equal(nilai(b, q), 0); assert.ok(nilai(b, q, true) > 0); });
test('setiap bahan punya jenis sekolah dan memakai pilihan yang berlaku', () => { for (const n of readdirSync('data/bahan')) { const e = JSON.parse(readFileSync(`data/bahan/${n}`, 'utf8')); if (e.sembunyi) continue; assert.ok(e.untuk.length, n); for (const k of ['untuk', 'tingkat', 'mapel']) for (const id of e[k]) assert.ok(pilihan[k].some((p) => p.id === id), `${n}: ${id}`); } });
test('filter semua mapel diniyah', () => { const h = cari('', { mapel: 'diniyah' }); assert.ok(h.includes('estafet-urutan-wudu') && h.includes('tunjuk-benda-arab') && !h.includes('tepuk-kelipatan') && !h.includes('tiket-keluar')); });
test('isi paket semuanya ada dan tidak berulang', () => { for (const p of JSON.parse(readFileSync('data/paket.json', 'utf8'))) { assert.equal(new Set(p.isi.map((i) => i.id)).size, p.isi.length, p.id); for (const i of p.isi) assert.ok(existsSync(`data/bahan/${i.id}.json`), `${p.id}: ${i.id}`); } });
test('berkas templat yang ditautkan memang ada', () => { const t = bahan.filter((b) => b.templat); assert.equal(t.length, 5); for (const b of t) assert.ok(existsSync(`public/templat/${b.link.split('/').pop()}`), b.id); });
test('tanda pemeriksaan di situs gugur bila isi berubah atau pemeriksanya bukan guru diniyah', () => {
  const e = { id: 'x', judul: 'x', rak: 'ide', deskripsi: 'd', untuk: ['mi'], tingkat: [], mapel: ['fiqih'], rinci: {} };
  const tanda = { oleh: 'Ustaz Ali', bidang: 'diniyah', tanggal: '2026-12-23', sidik: sidikIsi(e) };
  assert.equal(siapkanBahan(e, {}, tanda).pemeriksaan.oleh, 'Ustaz Ali');
  assert.equal(siapkanBahan({ ...e, sumber: 'baru' }, {}, tanda).pemeriksaan, null);
  assert.equal(siapkanBahan(e, {}, { ...tanda, bidang: 'umum' }).pemeriksaan, null);
});
