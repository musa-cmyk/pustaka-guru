// Membuat templat modul ajar Word di public/templat/. Jalankan: node scripts/buat-modul.cjs (butuh paket docx).
const { writeFileSync } = require('node:fs');
const { AlignmentType, BorderStyle, Document, Footer, HeadingLevel, LevelFormat, Packer, PageNumber, Paragraph, ShadingType, Table, TableCell, TableRow, TextRun, VerticalAlign, WidthType } = require('docx');
const LEBAR = 9638, HIJAU = '134235';
const garis = { style: BorderStyle.SINGLE, size: 4, color: 'B7C2B9' }, tepi = { top: garis, bottom: garis, left: garis, right: garis };
const p = (t, o = {}) => new Paragraph({ spacing: { after: 60 }, ...o, children: [new TextRun({ text: t, ...o.run })] });
const petunjuk = (t, o = {}) => p(t, { ...o, run: { italics: true, color: '6B7A73' } });
const butir = (t, abu) => p(t, { numbering: { reference: 'butir', level: 0 }, run: abu ? { italics: true, color: '6B7A73' } : {} });
const sel = (anak, lebar, o = {}) => new TableCell({ width: { size: lebar, type: WidthType.DXA }, borders: tepi, margins: { top: 90, bottom: 70, left: 120, right: 120 }, verticalAlign: VerticalAlign.TOP, shading: o.warna ? { type: ShadingType.CLEAR, fill: o.warna, color: 'auto' } : undefined, children: anak });
const tabel = (kolom, baris) => new Table({ width: { size: LEBAR, type: WidthType.DXA }, columnWidths: kolom, rows: baris });
const isian = (data) => tabel([2900, 6738], data.map(([k, v]) => new TableRow({ cantSplit: true, children: [sel([p(k, { run: { bold: true } })], 2900, { warna: 'EEF4EF' }), sel([].concat(v).map((x) => (typeof x === 'string' ? petunjuk(x) : x)), 6738)] })));
const kepala = (kolom, teks, utuh) => new TableRow({ tableHeader: true, children: teks.map((t, i) => sel([p(t, { keepNext: utuh, run: { bold: true, color: 'FFFFFF' } })], kolom[i], { warna: HIJAU })) });
const grid = (kolom, judul, baris, utuh) => tabel(kolom, [kepala(kolom, judul, utuh), ...baris.map((b) => new TableRow({ cantSplit: true, children: b.map((x, i) => sel(Array.isArray(x) ? x : [i ? petunjuk(x, { keepNext: utuh }) : p(x, { keepNext: utuh, run: { bold: true } })], kolom[i])) }))]);
const h = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const kotak = (daftar) => daftar.map((d) => p(`☐ ${d}`));
const PROFIL = ['Keimanan dan ketakwaan terhadap Tuhan Yang Maha Esa', 'Kewargaan', 'Penalaran kritis', 'Kreativitas', 'Kolaborasi', 'Kemandirian', 'Kesehatan', 'Komunikasi'];

function modul(diniyah) {
  const K = [2300, 5638, 1700];
  return [
    new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun(diniyah ? 'Modul Ajar Diniyah' : 'Modul Ajar')] }),
    petunjuk('Tulisan miring abu-abu adalah petunjuk. Ganti dengan isianmu, lalu hapus yang tidak dipakai.'),
    h('1. Identitas'),
    isian([['Sekolah', '…'], ['Guru', '…'], ['Mapel', diniyah ? 'Fiqih, Akidah Akhlak, Hadis, SKI, Al-Qur\'an, Tahfiz, atau Bahasa Arab' : '…'], ['Kelas dan semester', '…'], ['Topik', '…'], ['Alokasi waktu', 'Contoh: 2 pertemuan, masing-masing 2 × 35 menit'], ...(diniyah ? [['Kitab atau buku rujukan', 'Judul, penulis, bab, dan halaman']] : [])]),
    h('2. Mengenal murid dan materi'),
    isian([['Kesiapan murid', 'Apa yang sudah dan belum dikuasai? Tulis dari asesmen awal atau pengamatan.'], ['Kebutuhan khusus', 'Bantuan apa yang disiapkan untuk murid yang memerlukannya? Jangan tulis nama murid.'], ['Pokok materi', 'Tuliskan bagian penting dan bagian yang sering keliru dipahami.'], ...(diniyah ? [['Dalil', ['Tulis ayat beserta surat dan nomornya, atau hadis beserta perawi dan nomornya.', 'Cocokkan lafaz dan terjemahnya dengan mushaf atau kitab.']], ['Adab yang dilatih', 'Contoh: adab membaca Al-Qur\'an, adab kepada guru']] : []), ['Dimensi profil lulusan', kotak(PROFIL)]]),
    h('3. Rancangan pembelajaran'),
    isian([[diniyah ? 'Capaian atau target kurikulum' : 'Capaian pembelajaran', diniyah ? 'Salin dari capaian pembelajaran PAI dan Bahasa Arab, atau dari kurikulum diniyah sekolah.' : 'Salin bagian yang sesuai dari capaian pembelajaran fasemu.'], ['Tujuan pembelajaran', [butir('Murid mampu … (kata kerja yang bisa diamati)', true), butir('Murid mampu …', true)]], ['Pertanyaan pemantik', 'Satu pertanyaan yang dekat dengan keseharian murid'], ['Cara mengajar', diniyah ? 'Contoh: demonstrasi, talaqqi, praktik berpasangan, bermain peran tanpa memerankan nabi' : 'Contoh: berbasis masalah, berbasis proyek, praktik langsung, diskusi'], ['Lingkungan belajar', diniyah ? 'Contoh: kelas, musala, tempat wudu' : 'Contoh: kelas, halaman, perpustakaan'], ['Kemitraan', 'Contoh: orang tua, guru lain, warga sekitar'], ['Media dan alat', 'Alat, bahan, dan media digital bila diperlukan']]),
    h('4. Langkah pembelajaran'),
    petunjuk('Salin tabel ini untuk setiap pertemuan.'),
    grid(K, ['Tahap', 'Kegiatan guru dan murid', 'Waktu'], [
      ['Awal', [butir(diniyah ? 'Salam, doa, dan tilawah singkat' : 'Salam, doa, dan cek kehadiran', true), butir('Pertanyaan pemantik dan kaitan dengan pelajaran sebelumnya', true), butir('Tujuan disampaikan dengan bahasa murid', true)], '… menit'],
      ['Inti: memahami', [butir(diniyah ? 'Guru mencontohkan. Murid menyimak, menirukan, dan bertanya.' : 'Murid mengamati, membaca, mencoba, atau bertanya untuk memahami konsep.', true)], '… menit'],
      ['Inti: mengaplikasi', [butir(diniyah ? 'Murid mempraktikkan berpasangan dengan daftar periksa.' : 'Murid memakai pemahamannya pada soal, karya, atau masalah nyata.', true)], '… menit'],
      ['Inti: merefleksi', [butir('Murid menilai apa yang sudah dipahami dan yang masih sulit.', true)], '… menit'],
      ['Penutup', [butir('Simpulan dan umpan balik', true), butir(diniyah ? 'Amalan yang dibiasakan di rumah, lalu doa penutup' : 'Rencana pertemuan berikutnya, lalu doa penutup', true)], '… menit'],
    ]),
    h('5. Asesmen'),
    grid([2300, 3938, 3400], ['Waktu', 'Cara', 'Yang dilihat'], [
      ['Awal', 'Contoh: tanya jawab, kuis tiga soal', 'Kesiapan murid sebelum mulai'],
      ['Selama belajar', diniyah ? 'Contoh: menyimak bacaan, mengamati praktik' : 'Contoh: pengamatan, tiket keluar', 'Kemajuan dan bantuan yang dibutuhkan'],
      ['Akhir', diniyah ? 'Contoh: praktik ibadah, setoran, tes lisan atau tulis' : 'Contoh: tes tulis, unjuk kerja, produk', 'Ketercapaian tujuan pembelajaran'],
    ]),
    new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(diniyah ? 'Rubrik praktik' : 'Rubrik')] }),
    grid([2300, 1834, 1834, 1835, 1835], ['Yang dinilai', 'Perlu bimbingan', 'Cukup', 'Baik', 'Sangat baik'], (diniyah ? ['Bacaan atau lafaz', 'Urutan dan gerakan', 'Adab'] : ['Pemahaman', 'Proses', 'Hasil']).map((x) => [x, '…', '…', '…', '…']), true),
    h('6. Tindak lanjut dan refleksi'),
    isian([['Belum mencapai tujuan', 'Bantuan apa yang diberikan, dan kapan?'], ['Sudah mencapai tujuan', 'Tantangan lanjutan apa yang disiapkan?'], ['Refleksi guru', 'Diisi setelah mengajar: apa yang berhasil, dan apa yang diubah?']]),
    new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun('Lampiran')] }),
    butir('Lembar kerja murid', true), butir('Bahan bacaan', true), butir('Instrumen asesmen', true),
    p('', { spacing: { after: 200 }, keepNext: true }),
    new Table({ width: { size: LEBAR, type: WidthType.DXA }, columnWidths: [4819, 4819], rows: [new TableRow({ cantSplit: true, children: [['Mengetahui,', 'Kepala Sekolah'], ['', 'Guru']].map(([a, b]) => { const n = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }; return new TableCell({ width: { size: 4819, type: WidthType.DXA }, borders: { top: n, bottom: n, left: n, right: n }, children: [p(a), p(b), p(''), p(''), p(''), p('................................................'), p('NIP/NIY ')] }); }) })] }),
  ];
}
const gaya = (size, before, after, color = HIJAU) => ({ run: { font: 'Arial', size, bold: true, color }, paragraph: { spacing: { before, after }, keepNext: true } });
for (const [nama, diniyah] of [['modul-ajar', false], ['modul-ajar-diniyah', true]]) {
  const doc = new Document({
    creator: 'musa-cmyk · Ruang Digital', title: diniyah ? 'Modul Ajar Diniyah' : 'Modul Ajar', description: 'Templat dari Pustaka Guru',
    styles: { default: { document: { run: { font: 'Arial', size: 22 } }, title: gaya(40, 0, 80), heading1: gaya(28, 320, 120), heading2: gaya(24, 240, 100) } },
    numbering: { config: [{ reference: 'butir', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 320, hanging: 240 } } } }] }] },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } }, footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Halaman ', size: 18 }), new TextRun({ size: 18, children: [PageNumber.CURRENT] })] })] }) }, children: modul(diniyah) }],
  });
  Packer.toBuffer(doc).then((b) => writeFileSync(`public/templat/${nama}.docx`, b));
}
