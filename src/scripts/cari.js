/** Pencarian di perangkat pengunjung: kata umum diabaikan, padanan sehari-hari dikenali. */
const UMUM = new Set('aku saya kami butuh perlu cari mencari ingin mau untuk yang dan di ke dari dengan buat bahan tentang ada guru kelas anak siswa sd'.split(' '));
const PADANAN = [['ppt', 'slide', 'presentasi', 'powerpoint'], ['rpp', 'modul ajar'], ['game', 'permainan', 'main', 'gim'], ['kuis', 'quiz'], ['jurnal', 'penelitian', 'artikel'], ['fiqih', 'fikih', 'fiqh'], ['quran', 'qur an', 'tahsin', 'ngaji', 'mengaji', 'tajwid'], ['tahfiz', 'tahfidz', 'hafalan', 'murajaah'], ['wudu', 'wudhu'], ['salat', 'shalat', 'sholat'], ['hadis', 'hadits'], ['ipa', 'ipas', 'sains'], ['ips', 'ipas'], ['ppkn', 'pkn', 'pancasila'], ['diniyah', 'madin'], ['sejarah', 'ski'], ['ice breaking', 'icebreaking']];
export const ratakan = (t) => ` ${String(t).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;
const dasar = (k) => k.replace(/(kan|nya|lah)$/, '').replace(/^(?:me[nm]?|ber|pe[nm]?)(?=[a-z]{4})/, '');

export function uraikan(teks) {
  const kelas = /\b(?:kelas|kls)\s*([1-6])\b/i.exec(teks)?.[1] ?? '';
  const kata = ratakan(teks.replace(/\b(?:kelas|kls)\s*[1-6]\b/gi, ' ')).trim().split(' ').filter((k) => k && !UMUM.has(k));
  return { kelas, konsep: kata.map((k) => [...new Set([k, dasar(k), ...PADANAN.filter((p) => p.includes(k)).flat()])]) };
}
const kena = (isi, daftar) => daftar.some((k) => (k.length < 5 ? isi.includes(` ${k}`) : isi.includes(k)));
/** 0 berarti tidak cocok. Kecocokan di judul bernilai lebih tinggi. Dengan longgar, sebagian kata saja sudah cukup. */
export function nilai({ judul, isi }, { konsep }, longgar = false) {
  if (!konsep.length) return 1;
  let n = 0;
  for (const k of konsep) { if (kena(judul, k)) n += 3; else if (kena(isi, k)) n += 1; else if (!longgar) return 0; }
  return n;
}
/** Bahan tanpa tingkat cocok untuk semua; lintas mapel ikut tampil tetapi di bawah yang tepat. */
export function cocok(b, f) {
  if (f.rak && b.rak !== f.rak) return 0;
  if (f.untuk && !b.untuk.includes(f.untuk)) return 0;
  if (f.biaya && b.biaya !== f.biaya) return 0;
  if (f.periksa && b.periksa !== f.periksa) return 0;
  if (f.tingkat && b.tingkat.length && !b.tingkat.includes(f.tingkat)) return 0;
  if (f.mapel === 'diniyah') return b.diniyah ? 2 : 0;
  if (f.mapel && !b.mapel.includes(f.mapel)) return b.mapel.includes('lintas') ? 1 : 0;
  return 2;
}
