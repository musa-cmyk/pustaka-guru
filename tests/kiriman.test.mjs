import assert from 'node:assert/strict';
import { test } from 'node:test';
import { muat } from './bantu.mjs';

const ID = '1AbCdEfGhIjKlMnOpQrStUvWxYz012345';
const DRIVE = `https://drive.google.com/file/d/${ID}/view?usp=sharing`;
const TAUTAN = 'https://musa-cmyk.github.io/pustaka-guru/tautan.json';
const web = { [DRIVE]: 200, [TAUTAN]: [200, '[]'] };
const jawaban = { Judul: 'PPT Pecahan', 'Deskripsi singkat': 'Slide pecahan senilai.', 'Link bahan': DRIVE, 'Cocok untuk': ['SD Negeri', 'MI'], 'Kelas atau tingkat': ['Kelas 4'], 'Mata pelajaran': ['Matematika'], Biaya: 'Gratis', 'Nama yang ditampilkan': 'Bu Rina', Rak: 'PPT & Media', 'Format berkas': 'PPTX' };
const polos = (x) => JSON.parse(JSON.stringify(x));
const alamat = (nama) => [nama, 'contoh.sch.id'].join('@');

test('kiriman benar: menunggu, disetujui, lalu masuk repo tanpa email penyumbang', () => {
  const s = muat({ web: { ...web } });
  s.kirim('kirim', jawaban, { surel: alamat('rina') });
  const [b] = s.baris('Kiriman');
  assert.equal(b.Keadaan, 'Menunggu');
  assert.equal(s.tulis.length, 0);
  s.putuskan('Kiriman', 0, 'Setuju');
  const e = s.repo[`data/bahan/${b.Kode}.json`];
  assert.equal(s.baris('Kiriman')[0].Keadaan, 'Tampil');
  assert.deepEqual([e.rak, polos(e.untuk), polos(e.mapel), polos(e.rinci)], ['ppt', ['sd', 'mi'], ['matematika'], { format: 'PPTX' }]);
  assert.ok(!JSON.stringify(s.repo).includes('rina@'));
  assert.equal(s.email.at(-1).to, alamat('rina'));
  s.jalankanKeputusan();
  assert.equal(s.tulis.length, 1, 'keputusan yang selesai tidak diulang');
});
test('link Drive terkunci dialihkan ke halaman masuk: pengirim diberi tahu', () => {
  const s = muat({ web: { ...web, [DRIVE]: [302, '', { Location: 'https://accounts.google.com/ServiceLogin?x=1' }] } });
  assert.equal(s.periksaLink(DRIVE), 'terkunci');
  s.kirim('kirim', jawaban);
  assert.match(s.baris('Kiriman')[0].Keadaan, /^Perlu diperbaiki: .*terkunci/);
  assert.match(s.email.at(-1).body, /Siapa saja yang memiliki link[\s\S]*https:\/\/edit\.uji\/r1/);
});
test('pengalihan relatif diikuti, 404 berarti mati, dan 403 dari situs lain berarti ragu', () => {
  const s = muat({ web: { 'https://a.id/x': [301, '', { Location: '/y' }], 'https://a.id/y': 200, 'https://b.id/': 404, 'https://c.id/': 403, 'https://putar.id/': [302, '', { Location: 'https://putar.id/' }] } });
  assert.deepEqual(['https://a.id/x', 'https://b.id/', 'https://c.id/', 'https://putar.id/', 'https://tak-ada.id/'].map(s.periksaLink), ['baik', 'mati', 'ragu', 'ragu', 'mati']);
});
test('link yang sama dalam bentuk berbeda dikenali', () => {
  const { sidikLink } = muat();
  assert.equal(new Set([DRIVE, `https://drive.google.com/open?id=${ID}`, `https://docs.google.com/presentation/d/${ID}/edit#slide=1`].map(sidikLink)).size, 1);
  assert.equal(sidikLink('https://www.contoh.id/a/?utm_source=wa'), sidikLink('http://contoh.id/a'));
  assert.equal(sidikLink('https://youtu.be/abcdefghijk?si=1'), sidikLink('https://www.youtube.com/watch?v=abcdefghijk'));
  assert.notEqual(sidikLink('https://contoh.id/?p=1'), sidikLink('https://contoh.id/?p=2'));
});
test('kiriman ganda ditolak, baik dari Sheet maupun dari situs', () => {
  const lain = `https://drive.google.com/open?id=${ID}`;
  const s = muat({ web: { ...web, [lain]: 200 } });
  s.kirim('kirim', jawaban);
  s.kirim('kirim', { ...jawaban, 'Link bahan': lain }, { id: 'r2' });
  assert.match(s.baris('Kiriman')[1].Keadaan, /sudah ada di pustaka: PPT Pecahan/);
  const t = muat({ web: { ...web, [TAUTAN]: [200, JSON.stringify([{ id: 'lama', judul: 'Bahan lama', link: lain }])] } });
  t.kirim('kirim', jawaban);
  assert.match(t.baris('Kiriman')[0].Keadaan, /Bahan lama/);
});
test('kiriman yang diubah setelah tampil kembali menunggu, versi lama tetap ada, kodenya sama', () => {
  const s = muat({ web: { ...web } });
  s.kirim('kirim', jawaban);
  s.putuskan('Kiriman', 0, 'Setuju');
  const kode = s.baris('Kiriman')[0].Kode;
  s.kirim('kirim', { ...jawaban, Judul: 'Judul baru' });
  assert.equal(s.baris('Kiriman').length, 1);
  assert.deepEqual([s.baris('Kiriman')[0].Kode, s.baris('Kiriman')[0].Keputusan, s.baris('Kiriman')[0].Keadaan], [kode, '', 'Menunggu (diubah pengirim)']);
  assert.equal(s.repo[`data/bahan/${kode}.json`].judul, 'PPT Pecahan');
  s.putuskan('Kiriman', 0, 'Setuju');
  assert.equal(s.repo[`data/bahan/${kode}.json`].judul, 'Judul baru');
});
test('email dan nomor HP disamarkan, angka biasa tidak', () => {
  const { bersih } = muat();
  assert.equal(bersih(`Hubungi ${alamat('ani')} atau 0812-3456-7890 / +62 812 3456 7890`), 'Hubungi [email disembunyikan] atau [nomor disembunyikan] / [nomor disembunyikan]');
  assert.equal(bersih('Tahun ajaran 2026/2027, 108 halaman, KMA 183'), 'Tahun ajaran 2026/2027, 108 halaman, KMA 183');
});
test('link berbahaya ditolak dan rumus Sheet tidak dijalankan', () => {
  const { bacaLink, selAman } = muat();
  for (const l of ['javascript:alert(1)', 'data:text/html,x', 'https://a.id/"onclick=x', 'bukan link', 'ftp://a.id/']) assert.equal(bacaLink(l), '', l);
  assert.equal(bacaLink('drive.google.com/file/d/x'), 'https://drive.google.com/file/d/x');
  const s = muat({ web: { ...web } });
  s.kirim('kirim', { ...jawaban, Judul: '=IMPORTXML("x")' });
  assert.equal(s.lembar.Kiriman[1][3], '\'=IMPORTXML("x")');
  assert.equal(selAman('biasa'), 'biasa');
  s.putuskan('Kiriman', 0, 'Setuju');
  assert.equal(Object.values(s.repo)[0].judul, '=IMPORTXML("x")');
});
test('materi agama wajib bersumber; game tanpa gawai boleh tanpa link', () => {
  const s = muat({ web: { ...web } });
  s.kirim('kirim', { ...jawaban, 'Mata pelajaran': ['Fiqih'] });
  assert.match(s.baris('Kiriman')[0].Keadaan, /sumber ayat, hadis, atau kitab/);
  const { 'Link bahan': _, ...tanpa } = jawaban;
  const game = { ...tanpa, Rak: 'Game Kelas', Durasi: '10 menit', 'Kebutuhan perangkat': 'Tanpa gawai', 'Cara main, satu langkah per baris': 'Satu\nDua' };
  s.kirim('kirim', game, { id: 'r2' });
  assert.equal(s.baris('Kiriman')[1].Keadaan, 'Menunggu');
  s.kirim('kirim', { ...game, 'Kebutuhan perangkat': 'Perlu internet' }, { id: 'r3' });
  assert.match(s.baris('Kiriman')[2].Keadaan, /Link bahan belum diisi/);
});
test('percobaan: satu per akun, dan kode sembarangan ditolak', () => {
  const s = muat({ repo: { 'data/bahan/tiket.json': { id: 'tiket', judul: 'Tiket' } } });
  const isi = (catatan, kode = 'tiket') => ({ 'Kode bahan': kode, 'Nama yang ditampilkan': 'Pak Adi', 'Dicoba di kelas atau tingkat apa?': 'Kelas 4', 'Bagaimana hasilnya?': catatan });
  s.kirim('coba', isi('Lancar'), { id: 'c1', surel: 'A' });
  s.kirim('coba', isi('Lebih lancar'), { id: 'c2', surel: 'a' });
  s.putuskan('Percobaan', 0, 'Setuju');
  s.putuskan('Percobaan', 1, 'Setuju');
  assert.deepEqual(polos(s.repo['data/bahan/tiket.json'].coba).map((c) => c.catatan), ['Lebih lancar']);
  s.kirim('coba', isi('x', '../../README'), { id: 'c3' });
  s.putuskan('Percobaan', 2, 'Setuju');
  assert.match(s.baris('Percobaan')[2].Keadaan, /^Gagal.*tidak sah/);
});
test('laporan data siswa: isi bahan dibuang dari berkas', () => {
  const s = muat({ repo: { 'data/bahan/bocor.json': { id: 'bocor', judul: 'x', link: DRIVE } } });
  s.kirim('saran', { 'Jenis pesan': 'Memuat data siswa', 'Kode bahan': 'bocor', 'Isi pesan': 'Ada nama siswa' });
  assert.match(s.email.at(-1).subject, /^PENTING/);
  s.putuskan('Pesan', 0, 'Sembunyikan bahan');
  assert.deepEqual(polos(s.repo['data/bahan/bocor.json']), { id: 'bocor', sembunyi: true });
});
test('pemeriksaan link: penyumbang dikabari sekali, dan gangguan massal diabaikan', () => {
  const s = muat({ web: { ...web } });
  s.kirim('kirim', jawaban, { surel: 'penyumbang' });
  s.putuskan('Kiriman', 0, 'Setuju');
  const id = s.baris('Kiriman')[0].Kode;
  const t = muat({ web: { [TAUTAN]: [200, JSON.stringify([{ id, link: DRIVE }])], [DRIVE]: 404 }, repo: s.repo });
  t.lembar.Kiriman = s.lembar.Kiriman;
  for (let i = 0; i < 3; i++) t.periksaSemuaLink();
  assert.equal(t.repo['data/kesehatan.json'][id].gagal, 3);
  assert.equal(t.email.filter((e) => e.to === 'penyumbang').length, 1);
  const m = muat({ web: { [TAUTAN]: [200, JSON.stringify(Array.from({ length: 6 }, (_, i) => ({ id: `b${i}`, link: `https://x${i}.id/` })))] } });
  m.periksaSemuaLink();
  assert.equal(m.tulis.length, 0);
});
test('ragu tidak menambah hitungan gagal, baik menghapusnya', () => {
  const { perbaruiKesehatan: p } = muat();
  assert.equal(p({ gagal: 1 }, 'ragu', 't').gagal, 1);
  assert.equal(p({ gagal: 4 }, 'baik', 't').gagal, 0);
});
test('tanda pemeriksaan: diniyah hanya oleh guru diniyah, gugur bila isi berubah, dan cukup satu kali tulis', () => {
  const url = 'https://musa-cmyk.github.io/pustaka-guru/periksa.json';
  const daftar = [{ id: 'a', judul: 'A', mapel: 'Fiqih', diniyah: true, sidik: 's1' }, { id: 'b', judul: 'B', mapel: 'Matematika', diniyah: false, sidik: 's2' }];
  const web = { [url]: [200, JSON.stringify(daftar)] };
  const u = muat({ web });
  const isi = (i, nilai) => { for (const [k, v] of Object.entries(nilai)) u.lembar.Pemeriksaan[i + 1][u.KOLOM.Pemeriksaan.indexOf(k)] = v; };
  u.perbaruiPemeriksaan();
  assert.deepEqual(u.baris('Pemeriksaan').map((b) => b.Keadaan), ['Belum diperiksa', 'Belum diperiksa']);
  assert.equal(u.tulis.length, 0);
  isi(0, { Keputusan: 'Sudah benar', 'Diperiksa oleh': 'Bu Ani', 'Bidang pemeriksa': 'Guru umum' });
  isi(1, { Keputusan: 'Sudah benar', 'Diperiksa oleh': 'Bu Ani', 'Bidang pemeriksa': 'Guru umum' });
  u.perbaruiPemeriksaan();
  assert.match(u.baris('Pemeriksaan')[0].Keadaan, /guru diniyah/);
  assert.deepEqual(Object.keys(u.repo['data/pemeriksaan.json']), ['b']);
  isi(0, { 'Diperiksa oleh': 'Ustaz Ali', 'Bidang pemeriksa': 'Guru diniyah' });
  u.perbaruiPemeriksaan(); u.perbaruiPemeriksaan();
  assert.equal(u.tulis.length, 2);
  assert.equal(u.repo['data/pemeriksaan.json'].a.bidang, 'diniyah');
  daftar[0].sidik = 's9'; web[url] = [200, JSON.stringify(daftar)];
  u.perbaruiPemeriksaan();
  assert.deepEqual(Object.keys(u.repo['data/pemeriksaan.json']), ['b']);
  assert.match(u.baris('Pemeriksaan')[0].Keadaan, /berubah/);
  assert.equal(u.baris('Pemeriksaan')[0].Keputusan, '');
});
