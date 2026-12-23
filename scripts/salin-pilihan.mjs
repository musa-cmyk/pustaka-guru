import { readFileSync, writeFileSync } from 'node:fs';

/** Menyalin data/pilihan.json ke Apps Script supaya formulir dan situs memakai pilihan yang sama. */
const berkas = 'apps-script/Kode.gs';
const pilihan = JSON.parse(readFileSync('data/pilihan.json', 'utf8'));
const isi = readFileSync(berkas, 'utf8').replace(/(\/\* PILIHAN:awal \*\/)[\s\S]*?(\/\* PILIHAN:akhir \*\/)/, (_, a, b) => `${a}\nconst PILIHAN = ${JSON.stringify(pilihan)};\n${b}`);
writeFileSync(berkas, isi);
