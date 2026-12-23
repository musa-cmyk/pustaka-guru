import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import situs from '../situs.mjs';

const akar = join(process.cwd(), 'data');
const baca = (nama, bawaan) => { try { return JSON.parse(readFileSync(join(akar, nama), 'utf8')); } catch (g) { if (bawaan === undefined) throw g; return bawaan; } };
const tanggal = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' });
export const formatTanggal = (t) => { const d = new Date(t); return Number.isNaN(+d) ? 'Belum tercatat' : tanggal.format(d); };
export const pilihan = baca('pilihan.json');
export const formulir = baca('formulir.json', {});
export const pendukung = baca('pendukung.json', []).filter((p) => p?.nama);
const kesehatan = baca('kesehatan.json', {}), pemeriksaan = baca('pemeriksaan.json', {});

export const linkSah = (l) => (/^https?:\/\//i.test(l ?? '') ? l : '');
const inang = (l) => { try { return new URL(l).hostname.replace(/^www\./, ''); } catch { return ''; } };
const daftarkan = (sumber, ids) => (Array.isArray(ids) ? ids : []).map((id) => sumber.find((s) => s.id === id)).filter(Boolean);

/** Sidik isi bahan. Kalau isinya berubah setelah diperiksa, tanda pemeriksaannya gugur. */
export const sidikIsi = (e) => createHash('sha256').update(JSON.stringify([e.judul, e.deskripsi, e.link ?? '', e.sumber ?? '', e.untuk, e.tingkat, e.mapel, Object.entries(e.rinci ?? {}).sort(([a], [b]) => (a < b ? -1 : 1))])).digest('hex').slice(0, 12);
export const bidangDiniyah = (mapel) => mapel.some((m) => m.agama || m.diniyah);
/** Mapel diniyah hanya boleh ditandai oleh guru diniyah. */
export function tandaPeriksa(e, tanda, diniyah) {
  if (!tanda?.oleh || tanda.sidik !== sidikIsi(e) || (diniyah && tanda.bidang !== 'diniyah')) return null;
  return { oleh: tanda.oleh, bidang: tanda.bidang === 'diniyah' ? 'guru diniyah' : 'guru', tanggal: tanda.tanggal };
}

/** Gagal 2 kali: diberi tanda. Gagal 6 kali (empat minggu kemudian): disembunyikan. */
export function siapkanBahan(e, sehat = {}, tanda = null) {
  const rak = pilihan.rak.find((r) => r.id === e?.rak);
  if (!rak || !e.id || !e.judul || e.sembunyi || (sehat.gagal ?? 0) >= 6) return null;
  const link = linkSah(e.link);
  const rinci = e.rinci ?? {}, mapel = daftarkan(pilihan.mapel, e.mapel), diniyah = bidangDiniyah(mapel);
  return {
    ...e, link, diniyah, pemeriksaan: tandaPeriksa(e, tanda, diniyah), templat: link.startsWith(`${situs.alamat}templat/`), rak, rinci, inang: inang(link), untuk: daftarkan(pilihan.untuk, e.untuk), tingkat: daftarkan(pilihan.tingkat, e.tingkat), mapel,
    langkah: (rinci.langkah ?? '').split('\n').map((l) => l.replace(/^\s*(\d+[.)]|[-•*])\s*/, '').trim()).filter(Boolean),
    fakta: rak.rinci.filter((r) => !r.panjang && rinci[r.id]).map((r) => ({ label: r.label, isi: rinci[r.id] })),
    coba: Array.isArray(e.coba) ? e.coba : [], bermasalah: (sehat.gagal ?? 0) >= 2, diperiksa: sehat.diperiksa ?? '',
  };
}
const berkas = readdirSync(join(akar, 'bahan')).filter((n) => n.endsWith('.json')).map((n) => baca(`bahan/${n}`, null)).filter(Boolean);
/** Untuk robot pemeriksa link; bahan yang disembunyikan karena link mati tetap diperiksa. */
export const tautan = berkas.filter((e) => !e.sembunyi && linkSah(e.link)).map(({ id, judul, link }) => ({ id, judul, link }));
export const bahan = berkas.map((e) => siapkanBahan(e, kesehatan[e.id], pemeriksaan[e.id])).filter(Boolean).sort((a, b) => String(b.waktu ?? b.ditambahkan).localeCompare(String(a.waktu ?? a.ditambahkan)) || b.coba.length - a.coba.length || a.judul.localeCompare(b.judul, 'id'));
/** Dibaca Apps Script untuk mengisi lembar Pemeriksaan. */
export const daftarPeriksa = bahan.map((b) => ({ id: b.id, judul: b.judul, mapel: b.mapel.map((m) => m.nama).join(', '), diniyah: b.diniyah, sidik: sidikIsi(berkas.find((e) => e.id === b.id)) }));
export const paket = baca('paket.json', []).map((p) => ({ ...p, isi: p.isi.map((i) => ({ catatan: i.catatan, b: bahan.find((b) => b.id === i.id) })).filter((i) => i.b) })).filter((p) => p.isi.length);
export const paketUntuk = (id) => paket.filter((p) => p.isi.some((i) => i.b.id === id));
export const penyumbang = Object.entries(bahan.reduce((n, b) => ({ ...n, [b.penyumbang]: (n[b.penyumbang] ?? 0) + 1 }), {})).map(([nama, jumlah]) => ({ nama, jumlah })).sort((a, b) => b.jumlah - a.jumlah || a.nama.localeCompare(b.nama, 'id'));
export const alamatForm = (jenis, kode = 'umum') => (linkSah(formulir[jenis]) ? formulir[jenis].replace('KODE-BAHAN', encodeURIComponent(kode)) : '');
export const namaTingkat = (b) => { const kelas = b.tingkat.filter((t) => /^\d$/.test(t.id)).map((t) => t.id); const lain = b.tingkat.filter((t) => !/^\d$/.test(t.id)).map((t) => t.nama); const urut = kelas.length > 2 && kelas.at(-1) - kelas[0] === kelas.length - 1; return [kelas.length && `Kelas ${urut ? `${kelas[0]}–${kelas.at(-1)}` : kelas.join(', ')}`, ...lain].filter(Boolean).join(', ') || 'Semua tingkat'; };
