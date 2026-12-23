/**
 * Pustaka Guru: penerima kiriman. Tempel seluruh isi berkas ini di Google Sheet > Ekstensi > Apps Script.
 * Panduan pemasangan ada di README. Dibuat oleh musa-cmyk · Ruang Digital. GPL-3.0-or-later.
 */
const REPO = 'musa-cmyk/pustaka-guru';
const SITUS = 'https://musa-cmyk.github.io/pustaka-guru/';
const ZONA = 'Asia/Jakarta';

// Disalin otomatis dari data/pilihan.json dengan "npm run skrip". Jangan diubah di sini.
/* PILIHAN:awal */
const PILIHAN = {"rak":[{"id":"administrasi","nama":"Administrasi","ikon":"folder-open","arti":"Modul ajar, jurnal, daftar nilai, dan rapor","rinci":[{"id":"jenis","label":"Jenis administrasi","wajib":true,"pilihan":["Modul ajar/RPP","Jurnal mengajar","Daftar nilai","Rapor","Buku dan perangkat ajar","Lainnya"]},{"id":"format","label":"Format berkas","wajib":true},{"id":"tahun","label":"Tahun ajaran atau kurikulum"}]},{"id":"game","nama":"Game Kelas","ikon":"dices","arti":"Permainan digital dan tanpa gawai","rinci":[{"id":"durasi","label":"Durasi","wajib":true},{"id":"pemain","label":"Jumlah pemain"},{"id":"alat","label":"Alat dan bahan"},{"id":"kebutuhan","label":"Kebutuhan perangkat","wajib":true,"pilihan":["Tanpa gawai","Cukup satu proyektor","Perlu internet","Perlu gawai siswa"]},{"id":"langkah","label":"Cara main, satu langkah per baris","wajib":true,"panjang":true}]},{"id":"ppt","nama":"PPT & Media","ikon":"presentation","arti":"Slide, video, gambar, dan simulasi","rinci":[{"id":"format","label":"Format berkas","wajib":true},{"id":"ukuran","label":"Perkiraan ukuran berkas"},{"id":"edit","label":"Bisa diedit?","pilihan":["Bisa diedit","Hanya bisa dilihat"]}]},{"id":"ide","nama":"Ide Mengajar","ikon":"lightbulb","arti":"Kegiatan yang bisa langsung dicoba","rinci":[{"id":"tujuan","label":"Tujuan kegiatan","wajib":true,"panjang":true},{"id":"durasi","label":"Durasi","wajib":true},{"id":"alat","label":"Alat dan bahan"},{"id":"langkah","label":"Langkah kegiatan, satu langkah per baris","wajib":true,"panjang":true}]},{"id":"artikel","nama":"Artikel & Jurnal","ikon":"book-open-text","arti":"Bacaan untuk menambah wawasan","rinci":[{"id":"jenis","label":"Jenis bacaan","wajib":true,"pilihan":["Jurnal ilmiah","Artikel populer","Buku atau panduan"]},{"id":"penulis","label":"Penulis","wajib":true},{"id":"terbitan","label":"Nama jurnal atau situs","wajib":true},{"id":"tahun","label":"Tahun terbit"},{"id":"doi","label":"DOI"},{"id":"terapan","label":"Yang bisa dicoba di kelas","wajib":true,"panjang":true}]}],"untuk":[{"id":"sd","nama":"SD Negeri"},{"id":"mi","nama":"MI"},{"id":"sdit","nama":"SDIT/SDIP"}],"tingkat":[{"id":"1","nama":"Kelas 1"},{"id":"2","nama":"Kelas 2"},{"id":"3","nama":"Kelas 3"},{"id":"4","nama":"Kelas 4"},{"id":"5","nama":"Kelas 5"},{"id":"6","nama":"Kelas 6"}],"mapel":[{"id":"indonesia","nama":"Bahasa Indonesia"},{"id":"matematika","nama":"Matematika"},{"id":"ipas","nama":"IPAS"},{"id":"pancasila","nama":"Pendidikan Pancasila"},{"id":"seni","nama":"Seni"},{"id":"pjok","nama":"PJOK"},{"id":"inggris","nama":"Bahasa Inggris"},{"id":"tik","nama":"TIK"},{"id":"daerah","nama":"Bahasa Daerah"},{"id":"lintas","nama":"Lintas mapel"},{"id":"quran","nama":"Al-Qur'an/Tahsin","agama":true},{"id":"tahfiz","nama":"Tahfiz","agama":true},{"id":"hadis","nama":"Hadis","agama":true},{"id":"akidah","nama":"Akidah Akhlak","agama":true},{"id":"fiqih","nama":"Fiqih","agama":true},{"id":"ski","nama":"SKI","agama":true},{"id":"arab","nama":"Bahasa Arab","diniyah":true}]};
/* PILIHAN:akhir */

const T = {
  rak: 'Rak', judul: 'Judul', deskripsi: 'Deskripsi singkat', link: 'Link bahan', untuk: 'Cocok untuk', tingkat: 'Kelas atau tingkat', mapel: 'Mata pelajaran',
  sumber: 'Sumber ayat, hadis, atau kitab', biaya: 'Biaya', nama: 'Nama yang ditampilkan', sekolah: 'Asal sekolah', syarat: 'Pernyataan', kode: 'Kode bahan',
  kelas: 'Dicoba di kelas atau tingkat apa?', catatan: 'Bagaimana hasilnya?', jenis: 'Jenis pesan', isi: 'Isi pesan',
};
const KOLOM = {
  Kiriman: ['Keputusan', 'Catatan untuk pengirim', 'Keadaan', 'Judul', 'Deskripsi', 'Rak', 'Link', 'Untuk', 'Tingkat', 'Mapel', 'Rincian', 'Sumber', 'Nama', 'Sekolah', 'Waktu', 'Kode', 'Email', 'ID respons', 'Link edit', 'Data'],
  Percobaan: ['Keputusan', 'Keadaan', 'Kode', 'Nama', 'Kelas', 'Catatan', 'Waktu', 'Email', 'ID respons'],
  Pesan: ['Keputusan', 'Keadaan', 'Jenis', 'Kode', 'Isi', 'Nama', 'Waktu', 'Email', 'ID respons'],
  Pemeriksaan: ['Keputusan', 'Keadaan', 'Judul', 'Mapel', 'Diperiksa oleh', 'Bidang pemeriksa', 'Catatan', 'Tanggal', 'Kode', 'Sidik'],
};
const BIDANG = ['Guru umum', 'Guru diniyah'];
const KEPUTUSAN = { Kiriman: ['Setuju', 'Perbaiki', 'Tolak', 'Sembunyikan'], Percobaan: ['Setuju', 'Tolak'], Pesan: ['Selesai', 'Sembunyikan bahan'], Pemeriksaan: ['Sudah benar', 'Perlu diperbaiki'] };
const HASIL = { Setuju: 'Tampil', Perbaiki: 'Diminta perbaikan', Tolak: 'Ditolak', Sembunyikan: 'Disembunyikan', Selesai: 'Selesai', 'Sembunyikan bahan': 'Disembunyikan' };
const JENIS_PESAN = ['Saran perbaikan', 'Permintaan bahan', 'Link bermasalah', 'Isi keliru', 'Hak cipta', 'Memuat data siswa'];

/* ---------- Aturan (tanpa layanan Google, diuji di tests/) ---------- */

/** Merapikan teks kiriman dan menyamarkan email serta nomor HP. */
function bersih(teks, batas) {
  return String(teks == null ? '' : teks).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000B-\u001F\u007F\u200B\u202A-\u202E\u2066-\u2069]/g, ' ')
    .replace(/[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}/gi, '[email disembunyikan]')
    .replace(/(?:\+?62|\b0)[\s-]?8\d{1,3}[\s-]?\d{3,4}[\s-]?\d{3,5}\b/g, '[nomor disembunyikan]')
    .replace(/ +/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, batas || 300);
}
/** Link yang aman ditampilkan, atau teks kosong. */
function bacaLink(teks) {
  const t = String(teks || '').trim();
  const l = /^[a-z][a-z0-9+.-]*:/i.test(t) ? t : t && 'https://' + t;
  return /^https?:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?([/?#][^\s"'<>\\]*)?$/i.test(l) && l.length <= 1000 ? l : '';
}
const inangDari = (l) => (/^https?:\/\/([^/?#:]+)/i.exec(l || '') || ['', ''])[1].toLowerCase();
const milikGoogle = (l) => /^(drive|docs|forms|sites)\.google\.com$/.test(inangDari(l));
/** Bentuk seragam supaya link yang sama dikenali walau ditulis berbeda. */
function sidikLink(link) {
  if (!link) return '';
  const g = milikGoogle(link) && (/\/(?:d|folders)\/(?:e\/)?([\w-]{15,})/.exec(link) || /[?&]id=([\w-]{15,})/.exec(link));
  if (g) return 'google:' + g[1];
  const yt = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/i.exec(link);
  if (yt) return 'youtube:' + yt[1];
  const m = /^https?:\/\/([^/?#]+)([^?#]*)(?:\?([^#]*))?/i.exec(link);
  const tanya = (m[3] || '').split('&').filter((p) => p && !/^(utm_|fbclid|gclid|usp=|si=)/i.test(p)).sort().join('&');
  return m[1].toLowerCase().replace(/^www\./, '') + m[2].replace(/\/+$/, '') + (tanya ? '?' + tanya : '');
}
/** Arti balasan terakhir dari sebuah link: baik, terkunci, mati, atau ragu. */
function nilaiBalasan(link, kode) {
  if (/^accounts\.google\.com$/.test(inangDari(link))) return 'terkunci';
  if (kode >= 200 && kode < 300) return 'baik';
  if (kode === 404 || kode === 410) return 'mati';
  if ((kode === 401 || kode === 403) && milikGoogle(link)) return 'terkunci';
  return 'ragu';
}
const kodeSah = (k) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(String(k || '')) && String(k).length <= 80;
function buatKode(judul, idRespons) {
  let h = 5381;
  for (const c of String(idRespons)) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  const s = String(judul).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48).replace(/-+$/, '');
  return (s || 'bahan') + '-' + h.toString(36).padStart(5, '0').slice(-5);
}
const idDari = (daftar, nama) => (daftar.find((d) => d.nama === nama) || {}).id;
const banyak = (nilai) => (Array.isArray(nilai) ? nilai : nilai ? [nilai] : []);

/** Mengubah jawaban formulir menjadi entri pustaka. Hanya kolom yang boleh tampil untuk umum. */
function susunEntri(j, idRespons, tanggal) {
  const rak = PILIHAN.rak.find((r) => r.nama === j[T.rak]);
  const rinci = {};
  for (const r of (rak ? rak.rinci : [])) { const v = bersih(j[r.label], r.panjang ? 2500 : 160); if (v) rinci[r.id] = v; }
  const pilih = (daftar, judul) => banyak(j[judul]).map((n) => idDari(daftar, n)).filter(Boolean);
  const e = {
    id: buatKode(bersih(j[T.judul], 90), idRespons), judul: bersih(j[T.judul], 90).replace(/\n/g, ' '), rak: rak ? rak.id : '', deskripsi: bersih(j[T.deskripsi], 400).replace(/\n+/g, ' '), link: bacaLink(j[T.link]),
    untuk: pilih(PILIHAN.untuk, T.untuk), tingkat: pilih(PILIHAN.tingkat, T.tingkat), mapel: pilih(PILIHAN.mapel, T.mapel), biaya: j[T.biaya] === 'Berbayar' ? 'berbayar' : 'gratis',
    penyumbang: bersih(j[T.nama], 60).replace(/\n/g, ' '), ditambahkan: tanggal, rinci,
  };
  const sekolah = bersih(j[T.sekolah], 80), sumber = bersih(j[T.sumber], 300);
  if (/(^|\.)scribd\.com$/.test(inangDari(e.link))) e.biaya = 'berbayar';
  if (sekolah) e.sekolah = sekolah;
  if (sumber) e.sumber = sumber;
  return e;
}
/** Alasan kiriman belum bisa diterima. Kosong berarti siap diperiksa pemilik. */
function cariMasalah(e, linkAsli, { ganda, keadaan }) {
  const m = [];
  const agama = e.mapel.some((id) => (PILIHAN.mapel.find((p) => p.id === id) || {}).agama);
  const tanpaLink = e.rak === 'ide' || (e.rak === 'game' && e.rinci.kebutuhan === 'Tanpa gawai');
  if (!e.rak) m.push('Rak belum dipilih.');
  if (linkAsli && !e.link) m.push('Link tidak bisa dibaca. Salin lagi alamat lengkapnya, diawali https://.');
  if (!linkAsli && !tanpaLink) m.push('Link bahan belum diisi. Hanya ide mengajar dan game tanpa gawai yang boleh tanpa link.');
  if (ganda) m.push('Link ini sudah ada di pustaka: ' + ganda + '.');
  if (keadaan === 'terkunci') m.push('Link masih terkunci. Di Google Drive, buka Bagikan, lalu ubah Akses umum menjadi "Siapa saja yang memiliki link" sebagai Pelihat.');
  if (keadaan === 'mati') m.push('Link tidak ditemukan. Periksa apakah berkasnya sudah dihapus atau dipindahkan.');
  if (agama && !e.sumber && ['game', 'ppt', 'ide'].includes(e.rak)) m.push('Materi agama perlu mencantumkan sumber ayat, hadis, atau kitab.');
  return m;
}
/** Catatan kesehatan satu link. "Ragu" (situs menolak robot) tidak dihitung gagal. */
function perbaruiKesehatan(lama, hasil, tanggal) {
  const gagal = (lama && lama.gagal) || 0;
  return { keadaan: hasil, gagal: hasil === 'baik' ? 0 : hasil === 'ragu' ? gagal : gagal + 1, diperiksa: tanggal };
}
/** Menilai satu baris pemeriksaan terhadap isi bahan yang sedang tampil. Mengembalikan perubahan baris dan tanda untuk situs. */
function nilaiPemeriksaan(b, d, tanggal) {
  if (!d) return { ubah: { Keadaan: 'Tidak tampil di situs' } };
  if (b.Keputusan === 'Perlu diperbaiki') return { ubah: { Keadaan: 'Perlu diperbaiki', Tanggal: '', Sidik: '' } };
  if (b.Keputusan !== 'Sudah benar') return { ubah: { Keadaan: 'Belum diperiksa', Tanggal: '', Sidik: '' } };
  if (b.Sidik && b.Sidik !== d.sidik) return { ubah: { Keputusan: '', Keadaan: 'Isinya berubah, periksa lagi', Tanggal: '', Sidik: '' } };
  const oleh = bersih(b['Diperiksa oleh'], 60);
  if (!oleh) return { ubah: { Keadaan: 'Isi kolom Diperiksa oleh' } };
  if (BIDANG.indexOf(b['Bidang pemeriksa']) < 0) return { ubah: { Keadaan: 'Isi kolom Bidang pemeriksa' } };
  if (d.diniyah && b['Bidang pemeriksa'] !== 'Guru diniyah') return { ubah: { Keadaan: 'Mapel diniyah harus diperiksa guru diniyah' } };
  const sejak = b.Tanggal || tanggal;
  return { ubah: { Keadaan: 'Bertanda di situs', Tanggal: sejak, Sidik: d.sidik }, tanda: { oleh, bidang: b['Bidang pemeriksa'] === 'Guru diniyah' ? 'diniyah' : 'umum', tanggal: sejak, sidik: d.sidik } };
}
/** Satu catatan per akun; yang terbaru menggantikan yang lama. */
function susunPercobaan(baris, kode) {
  const per = {};
  for (const b of baris) if (b.Kode === kode && b.Keputusan === 'Setuju') per[String(b.Email || b['ID respons']).toLowerCase()] = { nama: bersih(b.Nama, 60) || 'Seorang guru', kelas: bersih(b.Kelas, 60), catatan: bersih(b.Catatan, 600), tanggal: String(b.Waktu).slice(0, 10) };
  return Object.keys(per).map((k) => per[k]);
}

/* ---------- Menu dan pemasangan ---------- */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Pustaka Guru').addItem('1. Isi token GitHub', 'isiToken').addItem('2. Siapkan formulir', 'siapkan').addSeparator()
    .addItem('Perbarui tanda pemeriksaan', 'perbaruiPemeriksaan').addItem('Jalankan keputusan sekarang', 'jalankanKeputusan').addItem('Periksa semua link sekarang', 'periksaSemuaLink').addToUi();
}
const simpanan = () => PropertiesService.getScriptProperties();
const hariIni = () => Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd');

function isiToken() {
  const ui = SpreadsheetApp.getUi();
  const jawab = ui.prompt('Token GitHub', 'Tempel fine-grained token untuk repo ' + REPO + ' dengan izin Contents: Read and write.', ui.ButtonSet.OK_CANCEL);
  const token = jawab.getResponseText().trim();
  if (jawab.getSelectedButton() !== ui.Button.OK || !token) return;
  simpanan().setProperty('GITHUB_TOKEN', token);
  try { bacaBerkas('data/formulir.json'); ui.alert('Token tersimpan dan berhasil dipakai membaca repo. Lanjutkan ke "2. Siapkan formulir".'); }
  catch (g) { simpanan().deleteProperty('GITHUB_TOKEN'); ui.alert('Token belum bisa dipakai: ' + g.message); }
}

/** Aman dijalankan berulang: formulir yang sudah ada tidak dibuat lagi, hanya pilihannya disesuaikan. */
function siapkan() {
  if (!simpanan().getProperty('GITHUB_TOKEN')) throw new Error('Isi token GitHub dulu lewat menu Pustaka Guru.');
  const ss = SpreadsheetApp.getActive();
  simpanan().setProperty('SHEET', ss.getId());
  Object.keys(KOLOM).forEach((nama) => siapkanLembar(ss, nama));
  const forms = { kirim: siapkanFormulir('FORM_KIRIM', buatFormKirim), coba: siapkanFormulir('FORM_COBA', buatFormCoba), saran: siapkanFormulir('FORM_SARAN', buatFormSaran) };
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  Object.keys(forms).forEach((k) => ScriptApp.newTrigger('saatFormulir').forForm(forms[k]).onFormSubmit().create());
  ScriptApp.newTrigger('saatDiubah').forSpreadsheet(ss).onEdit().create();
  ScriptApp.newTrigger('jalankanKeputusan').timeBased().everyHours(1).create();
  ScriptApp.newTrigger('periksaLinkHarian').timeBased().everyDays(1).atHour(2).inTimezone(ZONA).create();
  tulisBerkas('data/formulir.json', { kirim: forms.kirim.getPublishedUrl(), coba: tautanBerkode(forms.coba), saran: tautanBerkode(forms.saran) }, 'Pasang alamat formulir');
  ScriptApp.newTrigger('perbaruiPemeriksaan').timeBased().everyHours(1).create();
  perbaruiPemeriksaan();
  SpreadsheetApp.getUi().alert('Formulir siap. Tombol Kirim di situs aktif beberapa menit lagi.');
}
function siapkanLembar(ss, nama) {
  const lembar = ss.getSheetByName(nama) || ss.insertSheet(nama);
  const kolom = KOLOM[nama];
  lembar.getRange(1, 1, 1, kolom.length).setValues([kolom]).setFontWeight('bold');
  lembar.setFrozenRows(1);
  lembar.getRange(2, 1, lembar.getMaxRows() - 1, kolom.length).setNumberFormat('@');
  lembar.getRange(2, 1, lembar.getMaxRows() - 1, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(KEPUTUSAN[nama], true).setAllowInvalid(false).build());
  if (nama === 'Pemeriksaan') lembar.getRange(2, kolom.indexOf('Bidang pemeriksa') + 1, lembar.getMaxRows() - 1, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(BIDANG, true).setAllowInvalid(false).build());
  if (nama === 'Kiriman') lembar.hideColumns(kolom.indexOf('ID respons') + 1, 3);
}
function siapkanFormulir(kunci, buat) {
  const id = simpanan().getProperty(kunci);
  if (id) try { return perbaruiPilihan(FormApp.openById(id)); } catch (g) { /* formulir terhapus: buat lagi */ }
  const form = buat();
  if (form.setPublished) form.setPublished(true);
  simpanan().setProperty(kunci, form.getId());
  return form;
}
function perbaruiPilihan(form) {
  const baru = { [T.untuk]: PILIHAN.untuk, [T.tingkat]: PILIHAN.tingkat, [T.mapel]: PILIHAN.mapel };
  form.getItems(FormApp.ItemType.CHECKBOX).forEach((i) => { const daftar = baru[i.getTitle()]; if (daftar) i.asCheckboxItem().setChoiceValues(daftar.map((d) => d.nama)); });
  return form;
}
const teksIsian = (form, judul, bantuan, wajib) => form.addTextItem().setTitle(judul).setHelpText(bantuan || '').setRequired(!!wajib);
const pilihanGanda = (form, judul, daftar, wajib, bantuan) => form.addCheckboxItem().setTitle(judul).setHelpText(bantuan || '').setChoiceValues(daftar.map((d) => d.nama)).setRequired(!!wajib);

function buatFormKirim() {
  const form = FormApp.create('Kirim bahan ke Pustaka Guru').setDescription('Simpan berkas di Google Drive milikmu, atur aksesnya menjadi "Siapa saja yang memiliki link", lalu isi formulir ini. Emailmu hanya dipakai untuk mengabari hasil pemeriksaan dan tidak ditampilkan.')
    .setCollectEmail(true).setAllowResponseEdits(true).setProgressBar(true).setConfirmationMessage('Terima kasih. Kirimanmu diperiksa dulu, lalu kabarnya dikirim ke emailmu.');
  teksIsian(form, T.judul, 'Contoh: PPT pecahan senilai kelas 4', true);
  form.addParagraphTextItem().setTitle(T.deskripsi).setHelpText('Satu atau dua kalimat dengan bahasamu sendiri. Isinya apa dan membantu untuk apa?').setRequired(true);
  teksIsian(form, T.link, 'Link Google Drive, YouTube, game, atau halaman jurnal. Boleh kosong untuk ide mengajar dan game tanpa gawai.');
  pilihanGanda(form, T.untuk, PILIHAN.untuk, true);
  pilihanGanda(form, T.tingkat, PILIHAN.tingkat, false, 'Kosongkan jika cocok untuk semua tingkat.');
  pilihanGanda(form, T.mapel, PILIHAN.mapel, true);
  form.addParagraphTextItem().setTitle(T.sumber).setHelpText('Wajib untuk materi agama. Contoh: QS. Al-Ma\'idah ayat 6, atau HR. Muslim beserta nomornya.');
  form.addMultipleChoiceItem().setTitle(T.biaya).setChoiceValues(['Gratis', 'Berbayar']).setRequired(true);
  teksIsian(form, T.nama, 'Nama asli atau samaran.', true);
  teksIsian(form, T.sekolah, 'Opsional, ikut ditampilkan.');
  const rak = form.addMultipleChoiceItem().setTitle(T.rak).setRequired(true);
  const halaman = PILIHAN.rak.map((r) => {
    const h = form.addPageBreakItem().setTitle(r.nama).setHelpText(r.arti);
    r.rinci.forEach((q) => {
      const item = q.pilihan ? form.addMultipleChoiceItem().setChoiceValues(q.pilihan) : q.panjang ? form.addParagraphTextItem() : form.addTextItem();
      item.setTitle(q.label).setRequired(!!q.wajib);
    });
    return h;
  });
  const akhir = form.addPageBreakItem().setTitle('Sebelum dikirim');
  // Pindah halaman dipasang pada batas halaman berikutnya: berlaku setelah halaman sebelumnya selesai.
  halaman.slice(1).forEach((h) => h.setGoToPage(akhir));
  rak.setChoices(PILIHAN.rak.map((r, i) => rak.createChoice(r.nama, halaman[i])));
  form.addCheckboxItem().setTitle(T.syarat).setChoiceValues(['Bahan ini karya saya sendiri, atau saya boleh membagikannya', 'Tidak ada nama, foto, atau nilai siswa di dalamnya', 'Saya setuju nama tampilan dan isi kiriman ini ditampilkan untuk umum']).setRequired(true)
    .setValidation(FormApp.createCheckboxValidation().setHelpText('Centang ketiganya untuk mengirim.').requireSelectExactly(3).build());
  return form;
}
function buatFormCoba() {
  const form = FormApp.create('Saya sudah mencoba bahan ini').setDescription('Ceritakan hasilnya supaya guru lain terbantu. Emailmu tidak ditampilkan.').setCollectEmail(true).setAllowResponseEdits(true);
  teksIsian(form, T.kode, 'Terisi otomatis. Tidak perlu diubah.', true);
  teksIsian(form, T.nama, 'Nama asli atau samaran.', true);
  teksIsian(form, T.kelas, '', true);
  form.addParagraphTextItem().setTitle(T.catatan).setHelpText('Apa yang berjalan baik, dan apa yang perlu disesuaikan? Jangan sebut nama siswa.').setRequired(true);
  return form;
}
function buatFormSaran() {
  const form = FormApp.create('Saran dan laporan Pustaka Guru').setCollectEmail(true);
  form.addMultipleChoiceItem().setTitle(T.jenis).setChoiceValues(JENIS_PESAN).setRequired(true);
  teksIsian(form, T.kode, 'Terisi otomatis jika dibuka dari halaman bahan. Tulis "umum" jika tidak tentang bahan tertentu.');
  form.addParagraphTextItem().setTitle(T.isi).setRequired(true);
  teksIsian(form, T.nama, 'Opsional.');
  return form;
}
/** Alamat formulir dengan kode bahan terisi; situs mengganti KODE-BAHAN. */
function tautanBerkode(form) {
  const item = form.getItems().find((i) => i.getTitle() === T.kode);
  return form.createResponse().withItemResponse(item.asTextItem().createResponse('KODE-BAHAN')).toPrefilledUrl();
}

/* ---------- Kiriman masuk ---------- */

function denganKunci(kerja) {
  const kunci = LockService.getScriptLock();
  kunci.waitLock(120000);
  try { return kerja(); } finally { SpreadsheetApp.flush(); kunci.releaseLock(); }
}
const lembarDari = (nama) => SpreadsheetApp.openById(simpanan().getProperty('SHEET')).getSheetByName(nama);
/** Teks berawalan = + - @ tidak boleh dibaca Sheet sebagai rumus. */
const selAman = (v) => (/^[=+\-@']/.test(String(v)) ? "'" + v : v);
function bacaBaris(nama) {
  const lembar = lembarDari(nama);
  if (lembar.getLastRow() < 2) return [];
  return lembar.getRange(2, 1, lembar.getLastRow() - 1, KOLOM[nama].length).getValues().map((nilai, i) => {
    const b = { _baris: i + 2 };
    KOLOM[nama].forEach((k, n) => { b[k] = nilai[n] instanceof Date ? Utilities.formatDate(nilai[n], ZONA, 'yyyy-MM-dd HH:mm') : typeof nilai[n] === 'string' ? nilai[n].replace(/^'(?=[=+\-@'])/, '') : nilai[n]; });
    return b;
  });
}
function tulisBaris(nama, b) {
  const lembar = lembarDari(nama);
  const nomor = b._baris || Math.max(lembar.getLastRow(), 1) + 1;
  lembar.getRange(nomor, 1, 1, KOLOM[nama].length).setValues([KOLOM[nama].map((k) => selAman(b[k] == null ? '' : b[k]))]);
}
const isiSel = (nama, b, kolom, nilai) => lembarDari(nama).getRange(b._baris, KOLOM[nama].indexOf(kolom) + 1).setValue(selAman(nilai));

function saatFormulir(e) {
  const r = e.response, j = {};
  r.getItemResponses().forEach((i) => { const v = i.getResponse(); if (v !== '' && v != null) j[i.getItem().getTitle()] = v; });
  const dasar = { 'ID respons': r.getId(), Email: r.getRespondentEmail(), Waktu: Utilities.formatDate(r.getTimestamp(), ZONA, 'yyyy-MM-dd HH:mm') };
  const id = e.source.getId();
  denganKunci(() => {
    if (id === simpanan().getProperty('FORM_KIRIM')) terimaKiriman(j, dasar, r.getEditResponseUrl());
    else if (id === simpanan().getProperty('FORM_COBA')) terimaPercobaan(j, dasar);
    else terimaPesan(j, dasar);
  });
}
function terimaKiriman(j, dasar, linkEdit) {
  const semua = bacaBaris('Kiriman');
  const lama = semua.find((b) => b['ID respons'] === dasar['ID respons']);
  const e = susunEntri(j, dasar['ID respons'], hariIni());
  if (lama) { e.id = lama.Kode; e.ditambahkan = JSON.parse(lama.Data).ditambahkan; }
  const masalah = cariMasalah(e, j[T.link], { ganda: e.link && cariGanda(e, semua), keadaan: e.link ? periksaLink(e.link) : '' });
  const nama = (daftar, ids) => ids.map((i) => daftar.find((d) => d.id === i).nama).join(', ');
  tulisBaris('Kiriman', Object.assign({ _baris: lama && lama._baris }, dasar, {
    Keputusan: '', 'Catatan untuk pengirim': '', Keadaan: masalah.length ? 'Perlu diperbaiki: ' + masalah.join(' ') : lama ? 'Menunggu (diubah pengirim)' : 'Menunggu',
    Judul: e.judul, Deskripsi: e.deskripsi, Rak: j[T.rak], Link: e.link || j[T.link] || '', Untuk: nama(PILIHAN.untuk, e.untuk), Tingkat: nama(PILIHAN.tingkat, e.tingkat), Mapel: nama(PILIHAN.mapel, e.mapel),
    Rincian: Object.keys(e.rinci).map((k) => k + ': ' + e.rinci[k]).join('\n'), Sumber: e.sumber || '', Nama: e.penyumbang, Sekolah: e.sekolah || '', Kode: e.id, 'Link edit': linkEdit, Data: JSON.stringify(e),
  }));
  if (masalah.length) return kirimEmail(dasar.Email, 'Kiriman "' + e.judul + '" perlu diperbaiki', 'Terima kasih sudah berbagi. Ada yang perlu diperbaiki dulu:\n\n- ' + masalah.join('\n- ') + '\n\nPerbaiki lewat link ini, tanpa mengisi dari awal:\n' + linkEdit);
  kabariPemilik('Kiriman baru: ' + e.judul, 'Rak: ' + j[T.rak] + '\nDari: ' + e.penyumbang + '\nLink: ' + (e.link || '-') + '\n\n' + e.deskripsi + (/(^|\.)scribd\.com$/.test(inangDari(e.link)) ? '\n\nLink ini dari Scribd. Pastikan bukan buku atau dokumen bajakan.' : '') + '\n\nIsi kolom Keputusan di lembar Kiriman.');
}
function cariGanda(e, semua) {
  const sidik = sidikLink(e.link);
  const b = semua.find((x) => x.Kode !== e.id && x.Keputusan !== 'Tolak' && sidikLink(bacaLink(x.Link)) === sidik);
  if (b) return b.Judul;
  const t = daftarTautan().find((x) => x.id !== e.id && sidikLink(x.link) === sidik);
  return t ? t.judul : '';
}
function daftarTautan() {
  try { const r = UrlFetchApp.fetch(SITUS + 'tautan.json', { muteHttpExceptions: true }); return r.getResponseCode() === 200 ? JSON.parse(r.getContentText()) : []; } catch (g) { return []; }
}
function terimaPercobaan(j, dasar) {
  const kode = String(j[T.kode] || '').trim();
  const lama = bacaBaris('Percobaan').find((b) => b['ID respons'] === dasar['ID respons']);
  tulisBaris('Percobaan', Object.assign({ _baris: lama && lama._baris, Keputusan: '', Keadaan: kodeSah(kode) ? 'Menunggu' : 'Kode bahan salah', Kode: kode, Nama: bersih(j[T.nama], 60), Kelas: bersih(j[T.kelas], 60), Catatan: bersih(j[T.catatan], 600) }, dasar));
  if (kodeSah(kode)) kabariPemilik('Catatan percobaan baru', 'Bahan: ' + SITUS + 'bahan/' + kode + '/\n\n' + bersih(j[T.catatan], 600) + '\n\nIsi kolom Keputusan di lembar Percobaan.');
}
function terimaPesan(j, dasar) {
  const kode = String(j[T.kode] || '').trim();
  tulisBaris('Pesan', Object.assign({ Keputusan: '', Keadaan: 'Baru', Jenis: j[T.jenis], Kode: kode, Isi: bersih(j[T.isi], 2000), Nama: bersih(j[T.nama], 60) }, dasar));
  const penting = j[T.jenis] === 'Memuat data siswa' || j[T.jenis] === 'Hak cipta';
  kabariPemilik((penting ? 'PENTING, ' : '') + j[T.jenis], (kodeSah(kode) && kode !== 'umum' ? 'Bahan: ' + SITUS + 'bahan/' + kode + '/\n\n' : '') + bersih(j[T.isi], 2000) + (penting ? '\n\nPilih "Sembunyikan bahan" di lembar Pesan untuk menurunkannya dari situs.' : ''));
}

/* ---------- Keputusan pemilik ---------- */

const BERKEPUTUSAN = ['Kiriman', 'Percobaan', 'Pesan'];
function saatDiubah(e) { if (BERKEPUTUSAN.indexOf(e.range.getSheet().getName()) >= 0 && e.range.getColumn() === 1 && e.range.getRow() > 1) jalankanKeputusan(); }

/** Dijalankan saat kolom Keputusan diubah, dan tiap jam untuk mengulang yang gagal. */
function jalankanKeputusan() {
  denganKunci(() => BERKEPUTUSAN.forEach((nama) => bacaBaris(nama).forEach((b) => {
    if (!b.Keputusan || b.Keadaan === HASIL[b.Keputusan]) return;
    try { ({ Kiriman: putuskanKiriman, Percobaan: putuskanPercobaan, Pesan: putuskanPesan })[nama](b); isiSel(nama, b, 'Keadaan', HASIL[b.Keputusan]); }
    catch (g) { isiSel(nama, b, 'Keadaan', 'Gagal, dicoba lagi tiap jam: ' + g.message); }
  })));
}
function putuskanKiriman(b) {
  const catatan = b['Catatan untuk pengirim'] ? '\n\nCatatan pengelola: ' + b['Catatan untuk pengirim'] : '';
  if (b.Keputusan === 'Setuju') {
    const e = Object.assign(JSON.parse(b.Data), { judul: bersih(b.Judul, 90), deskripsi: bersih(b.Deskripsi, 400), waktu: b.Waktu });
    if (!kodeSah(e.id)) throw new Error('kode bahan tidak sah');
    const coba = susunPercobaan(bacaBaris('Percobaan'), e.id);
    if (coba.length) e.coba = coba;
    tulisBerkas(jalur(e.id), e, 'Tambah bahan: ' + e.judul);
    return kirimEmail(b.Email, '"' + e.judul + '" sudah masuk Pustaka Guru', 'Terima kasih sudah berbagi. Bahanmu tampil beberapa menit lagi di:\n' + SITUS + 'bahan/' + e.id + '/' + catatan + '\n\nJangan hapus berkasnya atau mengunci aksesnya, supaya guru lain tetap bisa membuka.');
  }
  if (b.Keputusan === 'Sembunyikan') return sembunyikan(b.Kode);
  if (b.Keputusan === 'Perbaiki') return kirimEmail(b.Email, 'Kiriman "' + b.Judul + '" perlu diperbaiki', 'Terima kasih sudah berbagi. Kirimanmu perlu sedikit perbaikan.' + catatan + '\n\nPerbaiki lewat link ini:\n' + b['Link edit']);
  if (bacaBerkas(jalur(b.Kode))) sembunyikan(b.Kode);
  kirimEmail(b.Email, 'Kiriman "' + b.Judul + '" belum bisa diterima', 'Terima kasih sudah meluangkan waktu untuk berbagi. Kali ini kirimanmu belum bisa ditampilkan.' + catatan);
}
function putuskanPercobaan(b) {
  if (!kodeSah(b.Kode)) throw new Error('kode bahan tidak sah');
  const berkas = bacaBerkas(jalur(b.Kode));
  if (!berkas) { if (b.Keputusan === 'Tolak') return; throw new Error('bahan tidak ditemukan'); }
  if (berkas.isi.sembunyi) return;
  const coba = susunPercobaan(bacaBaris('Percobaan'), b.Kode);
  if (JSON.stringify(coba) === JSON.stringify(berkas.isi.coba || [])) return;
  tulisBerkas(jalur(b.Kode), Object.assign(berkas.isi, { coba }), 'Catatan percobaan: ' + b.Kode);
}
function putuskanPesan(b) { if (b.Keputusan === 'Sembunyikan bahan') sembunyikan(b.Kode); }

/** Isi bahan ikut dibuang dari berkas, bukan hanya diberi tanda. */
function sembunyikan(kode) {
  if (!kodeSah(kode)) throw new Error('kode bahan tidak sah');
  if (!bacaBerkas(jalur(kode))) throw new Error('bahan tidak ditemukan');
  tulisBerkas(jalur(kode), { id: kode, sembunyi: true }, 'Sembunyikan bahan: ' + kode);
}
const jalur = (kode) => 'data/bahan/' + kode + '.json';

/* ---------- Pemeriksaan isi oleh guru ---------- */

/** Mengisi lembar Pemeriksaan dengan bahan baru, lalu mengirim semua tanda ke situs dalam satu kali tulis. */
function perbaruiPemeriksaan() {
  const r = UrlFetchApp.fetch(SITUS + 'periksa.json', { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return;
  const daftar = JSON.parse(r.getContentText());
  if (!daftar.length) return;
  denganKunci(() => {
    const baris = bacaBaris('Pemeriksaan'), ada = {}, tanda = {}, kolom = KOLOM.Pemeriksaan;
    baris.forEach((b) => { ada[b.Kode] = true; });
    daftar.filter((d) => !ada[d.id]).forEach((d) => baris.push({ Kode: d.id }));
    baris.forEach((b) => {
      const d = daftar.find((x) => x.id === b.Kode);
      const h = nilaiPemeriksaan(b, d, hariIni());
      Object.assign(b, d ? { Judul: d.judul, Mapel: d.mapel } : {}, h.ubah);
      if (h.tanda) tanda[b.Kode] = h.tanda;
    });
    const lembar = lembarDari('Pemeriksaan');
    if (lembar.getMaxRows() < baris.length + 1) lembar.insertRowsAfter(lembar.getMaxRows(), baris.length + 1 - lembar.getMaxRows());
    lembar.getRange(2, 1, baris.length, kolom.length).setValues(baris.map((b) => kolom.map((k) => selAman(b[k] == null ? '' : b[k]))));
    const lama = bacaBerkas('data/pemeriksaan.json');
    const urut = (o) => JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k].oleh, o[k].bidang, o[k].tanggal, o[k].sidik]));
    if (urut(lama ? lama.isi : {}) !== urut(tanda)) tulisBerkas('data/pemeriksaan.json', tanda, 'Perbarui tanda pemeriksaan guru');
  });
}

/* ---------- Pemeriksaan link ---------- */

function periksaLink(link) {
  let l = link;
  for (let i = 0; i < 6; i++) {
    let r;
    try { r = UrlFetchApp.fetch(l, { followRedirects: false, muteHttpExceptions: true }); } catch (g) { return /DNS/i.test(g.message) ? 'mati' : 'ragu'; }
    const kepala = r.getHeaders(), tujuan = kepala.Location || kepala.location, kode = r.getResponseCode();
    if (kode < 300 || kode >= 400 || !tujuan) return nilaiBalasan(l, kode);
    l = /^https?:/i.test(tujuan) ? tujuan : /^\/\//.test(tujuan) ? 'https:' + tujuan : /^https?:\/\/[^/?#]+/i.exec(l)[0] + (tujuan[0] === '/' ? '' : '/') + tujuan;
    if (nilaiBalasan(l, 0) === 'terkunci') return 'terkunci';
  }
  return 'ragu';
}
/** Sepertujuh pustaka diperiksa tiap malam, jadi setiap link kena giliran seminggu sekali. */
function periksaLinkHarian() { periksaKelompok(Number(Utilities.formatDate(new Date(), ZONA, 'u')) - 1); }
function periksaSemuaLink() { periksaKelompok(-1); }
function periksaKelompok(hari) {
  const mulai = Date.now(), tanggal = hariIni(), hasil = {};
  const giliran = daftarTautan().filter((t, i) => hari < 0 || i % 7 === hari);
  for (const t of giliran) { if (Date.now() - mulai > 270000) break; hasil[t.id] = periksaLink(t.link); }
  const id = Object.keys(hasil), rusak = id.filter((k) => hasil[k] === 'mati' || hasil[k] === 'terkunci');
  if (!id.length) return;
  if (id.length >= 5 && rusak.length > id.length / 2) return kabariPemilik('Pemeriksaan link dibatalkan', 'Lebih dari separuh link terbaca bermasalah sekaligus. Kemungkinan gangguan jaringan, jadi catatannya tidak diubah.');
  denganKunci(() => {
    const berkas = bacaBerkas('data/kesehatan.json');
    const catatan = berkas ? berkas.isi : {};
    const barisan = bacaBaris('Kiriman'), laporan = [];
    id.forEach((k) => {
      catatan[k] = perbaruiKesehatan(catatan[k], hasil[k], tanggal);
      if (catatan[k].gagal !== 2 || hasil[k] === 'ragu') return;
      const b = barisan.find((x) => x.Kode === k);
      laporan.push(k + ' (' + hasil[k] + ')');
      if (b) kirimEmail(b.Email, 'Link "' + b.Judul + '" tidak bisa dibuka', 'Guru lain tidak bisa membuka bahanmu di Pustaka Guru karena link-nya ' + (hasil[k] === 'terkunci' ? 'terkunci. Ubah lagi aksesnya menjadi "Siapa saja yang memiliki link".' : 'tidak ditemukan.') + '\n\nKalau link-nya berganti, perbarui lewat:\n' + b['Link edit'] + '\n\nBahan disembunyikan jika empat minggu belum diperbaiki.');
    });
    tulisBerkas('data/kesehatan.json', catatan, 'Perbarui hasil pemeriksaan link');
    if (laporan.length) kabariPemilik('Link bermasalah di Pustaka Guru', laporan.join('\n'));
  });
}

/* ---------- Email dan GitHub ---------- */

/** Kegagalan email tidak membatalkan pekerjaan lain. */
function kirimEmail(kepada, judul, isi) {
  if (!kepada) return;
  try { MailApp.sendEmail({ to: kepada, subject: judul, body: isi + '\n\nSalam,\nPengelola Pustaka Guru\n' + SITUS, name: 'Pustaka Guru' }); } catch (g) { console.warn('Email gagal: ' + g.message); }
}
function kabariPemilik(judul, isi) { kirimEmail(Session.getEffectiveUser().getEmail(), judul, isi + '\n\n' + SpreadsheetApp.openById(simpanan().getProperty('SHEET')).getUrl()); }

function github(jalurBerkas, opsi) {
  const token = simpanan().getProperty('GITHUB_TOKEN');
  return UrlFetchApp.fetch('https://api.github.com/repos/' + REPO + '/contents/' + jalurBerkas, Object.assign({ muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' } }, opsi));
}
function bacaBerkas(jalurBerkas) {
  const r = github(jalurBerkas + '?ref=main');
  if (r.getResponseCode() === 404) return null;
  if (r.getResponseCode() !== 200) throw new Error(artiGalat(r.getResponseCode()));
  const b = JSON.parse(r.getContentText());
  return { sha: b.sha, isi: JSON.parse(Utilities.newBlob(Utilities.base64Decode(b.content.replace(/\s/g, ''))).getDataAsString('UTF-8')) };
}
function tulisBerkas(jalurBerkas, isi, pesan) {
  for (let coba = 0; ; coba++) {
    const ada = bacaBerkas(jalurBerkas);
    const badan = { message: pesan, branch: 'main', content: Utilities.base64Encode(JSON.stringify(isi, null, 2) + '\n', Utilities.Charset.UTF_8) };
    if (ada) badan.sha = ada.sha;
    const kode = github(jalurBerkas, { method: 'put', contentType: 'application/json', payload: JSON.stringify(badan) }).getResponseCode();
    if (kode === 200 || kode === 201) return;
    if (kode !== 409 || coba >= 2) throw new Error(artiGalat(kode));
  }
}
function artiGalat(kode) {
  if (kode === 401) return 'token GitHub salah atau kedaluwarsa. Isi lagi lewat menu Pustaka Guru';
  if (kode === 403 || kode === 404) return 'token belum punya izin Contents: Read and write untuk ' + REPO;
  return 'GitHub membalas kode ' + kode;
}
