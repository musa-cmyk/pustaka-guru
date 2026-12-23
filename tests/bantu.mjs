import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const NAMA = 'PILIHAN KOLOM T bersih bacaLink sidikLink nilaiBalasan kodeSah buatKode susunEntri cariMasalah perbaruiKesehatan susunPercobaan saatFormulir jalankanKeputusan periksaLink periksaSemuaLink selAman nilaiPemeriksaan perbaruiPemeriksaan'.split(' ');

/** Memuat Apps Script dengan Google dan GitHub tiruan. */
export function muat({ web = {}, repo = {} } = {}) {
  const prop = { GITHUB_TOKEN: 'token-uji', SHEET: 'sheet', FORM_KIRIM: 'kirim', FORM_COBA: 'coba', FORM_SARAN: 'saran' };
  const lembar = {}, email = [], tulis = [];
  const buka = (nama) => {
    const isi = (lembar[nama] ??= [[]]);
    return {
      getLastRow: () => isi.length, getMaxRows: () => 1000,
      getRange: (b, k, nb = 1, nk = 1) => ({
        getValues: () => Array.from({ length: nb }, (_, i) => Array.from({ length: nk }, (_, j) => isi[b - 1 + i]?.[k - 1 + j] ?? '')),
        setValues: (v) => v.forEach((baris, i) => { isi[b - 1 + i] ??= []; baris.forEach((s, j) => { isi[b - 1 + i][k - 1 + j] = s; }); }),
        setValue: (v) => { isi[b - 1][k - 1] = v; },
      }),
    };
  };
  const balasan = (kode, teks = '', kepala = {}) => ({ getResponseCode: () => kode, getContentText: () => teks, getHeaders: () => kepala });
  const ambil = (url, opsi = {}) => {
    const m = /^https:\/\/api\.github\.com\/repos\/[^/]+\/[^/]+\/contents\/([^?]+)/.exec(url);
    if (m) {
      const p = m[1];
      if (opsi.method === 'put') { const d = JSON.parse(opsi.payload); repo[p] = JSON.parse(Buffer.from(d.content, 'base64').toString('utf8')); tulis.push(p); return balasan(200); }
      return repo[p] ? balasan(200, JSON.stringify({ sha: 's', content: Buffer.from(JSON.stringify(repo[p])).toString('base64') })) : balasan(404);
    }
    const w = web[url];
    if (w === undefined) throw new Error('DNS error');
    return Array.isArray(w) ? balasan(w[0], w[1] ?? '', w[2] ?? {}) : balasan(w);
  };
  const c = vm.createContext({
    console: { warn() {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => prop[k] ?? null, setProperty: (k, v) => { prop[k] = v; } }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    SpreadsheetApp: { flush() {}, openById: () => ({ getSheetByName: buka, getUrl: () => 'https://sheet.uji' }) },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'pemilik' }) },
    MailApp: { sendEmail: (e) => email.push(e) },
    UrlFetchApp: { fetch: ambil },
    Utilities: { Charset: { UTF_8: 1 }, formatDate: (t, z, pola) => (pola === 'u' ? '3' : new Date(t).toISOString().slice(0, pola.length).replace('T', ' ')), base64Encode: (t) => Buffer.from(t).toString('base64'), base64Decode: (t) => Buffer.from(t, 'base64'), newBlob: (b) => ({ getDataAsString: () => b.toString('utf8') }) },
  });
  vm.runInContext(`${readFileSync('apps-script/Kode.gs', 'utf8')}\nthis.S = { ${NAMA.join(', ')} };`, c);
  const baris = (nama) => (lembar[nama] ?? []).slice(1).map((b) => Object.fromEntries(c.S.KOLOM[nama].map((k, i) => [k, b[i]])));
  const putuskan = (nama, i, nilai) => { lembar[nama][i + 1][0] = nilai; c.S.jalankanKeputusan(); };
  const kirim = (form, jawaban, { id = 'r1', surel = 'penyumbang' } = {}) => c.S.saatFormulir({ source: { getId: () => form }, response: {
    getItemResponses: () => Object.entries(jawaban).map(([k, v]) => ({ getItem: () => ({ getTitle: () => k }), getResponse: () => v })),
    getId: () => id, getRespondentEmail: () => surel, getTimestamp: () => new Date('2026-12-23T04:00:00Z'), getEditResponseUrl: () => 'https://edit.uji/' + id,
  } });
  return { ...c.S, repo, email, tulis, baris, putuskan, kirim, lembar };
}
