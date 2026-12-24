<p align="center"><a href="https://musa-cmyk.github.io/pustaka-guru/"><img src="docs/gambar/banner.webp" width="100%" alt="Pustaka Guru di laptop dan HP"></a></p>

<p align="center">
  <a href="https://musa-cmyk.github.io/pustaka-guru/"><img src="docs/gambar/tombol-buka.webp" height="46" alt="Buka aplikasi"></a>
  <a href="https://musa-cmyk.github.io/pustaka-guru/kirim/"><img src="docs/gambar/tombol-kirim.webp" height="46" alt="Kirim bahan"></a>
</p>

# Pustaka Guru

Tempat mencari dan berbagi administrasi, game kelas, media, ide mengajar, dan bacaan untuk guru umum maupun guru diniyah. Gratis, tanpa iklan, dan langsung dibuka di HP atau laptop. Untuk mencari bahan, tidak perlu mendaftar.

Dibuat oleh **musa-cmyk · Ruang Digital** · [Dukung pengembangan](https://saweria.co/pixeldev) · [Lisensi GPL-3.0-or-later + NOTICE](#lisensi)

## Cara pakai

<p align="center">
  <img src="docs/gambar/langkah-1-2.webp" width="396" alt="Langkah 1: beranda dengan kotak pencarian dan paket bahan. Langkah 2: bahan Matematika disaring untuk kelas 4.">
  <img src="docs/gambar/langkah-3-4.webp" width="396" alt="Langkah 3: ide mengajar pecahan senilai lengkap dengan langkah kegiatan. Langkah 4: cara mengirim bahan lewat formulir.">
</p>

1. **Cari** dengan kata biasa, misalnya "pecahan kelas 4", atau pilih paket seperti "Minggu pertama sekolah".
2. **Saring** menurut sekolah, kelas, dan mapel.
3. **Buka** bahannya. Langkah kegiatan, alat, durasi, dan sumbernya tertulis di sana.
4. **Kirim** bahanmu sendiri lewat formulir. Bagian ini memerlukan akun Google.

## Tampilan di laptop

<img src="docs/gambar/laptop-terang.webp" width="100%" alt="Beranda Pustaka Guru di laptop, tema terang">

Tema gelap mengikuti pengaturan perangkat, dan bisa diganti lewat tombol di kanan atas.

<img src="docs/gambar/laptop-gelap.webp" width="100%" alt="Paket Ramadan di kelas, tema gelap">

Semua gambar diambil langsung dari aplikasinya. Isinya bahan buatan Pustaka Guru, tanpa data guru atau siswa.

## Fitur

| Fitur | Keterangan |
|---|---|
| Lima rak | Administrasi, Game Kelas, PPT & Media, Ide Mengajar, Artikel & Jurnal |
| Mapel | Mapel umum dan tujuh mapel diniyah |
| Paket sesuai kebutuhan | Kumpulan bahan untuk satu keadaan, misalnya persiapan ASTS atau listrik padam |
| Templat siap unduh | Jurnal mengajar, daftar nilai, dan daftar hadir (Excel), serta modul ajar (Word) |
| Favorit | Tersimpan di perangkat masing-masing, tanpa akun |
| Tanda "Diperiksa guru" | Untuk mapel diniyah, hanya diberikan oleh guru diniyah |
| Catatan "Saya sudah coba" | Pengalaman guru lain setelah memakai bahannya |
| Pemeriksaan link | Setiap link dicek seminggu sekali |
| Tanpa internet | Halaman yang pernah dibuka tetap bisa dibaca |

Pustaka ini menyimpan link dan penjelasan. Berkas tetap di Google Drive atau situs pemiliknya, kecuali templat buatan sendiri. Sebagian besar bahan awal disusun dengan bantuan AI, dan status pemeriksaannya tertulis di setiap halaman.

## Memasang di HP atau laptop

Pustaka Guru bisa langsung dipakai di peramban. Supaya ikonnya muncul di layar utama:

- **Android (Chrome):** buka situsnya, ketuk menu titik tiga, lalu pilih **Tambahkan ke layar utama**.
- **iPhone (Safari):** ketuk **Bagikan**, lalu **Tambah ke Layar Utama**.
- **Laptop (Chrome atau Edge):** klik ikon pasang di ujung kanan kolom alamat.

## Untuk pengelola

<details>
<summary><b>Memasang pustaka sendiri</b></summary>

#### 1. Situs

1. **Settings → Pages → Source**: pilih **GitHub Actions**.
2. **Actions → Terbitkan situs → Run workflow**.

#### 2. Token GitHub

1. Buka [halaman fine-grained token](https://github.com/settings/personal-access-tokens/new).
2. **Repository access → Only select repositories**: pilih `pustaka-guru` saja.
3. **Permissions → Contents**: **Read and write**.
4. Tentukan masa berlaku, buat, lalu salin tokennya. Jangan bagikan ke siapa pun.

#### 3. Formulir

Pakai akun Google khusus pustaka supaya tidak tercampur dengan Drive pribadi.

1. Buat Google Sheet baru, lalu buka **Ekstensi → Apps Script**.
2. Hapus isi yang ada, tempel seluruh isi [`apps-script/Kode.gs`](apps-script/Kode.gs), lalu simpan.
3. Muat ulang Sheet. Menu **Pustaka Guru** muncul.
4. Pilih **1. Isi token GitHub**. Google meminta izin satu kali; setujui dengan akun tadi.
5. Pilih **2. Siapkan formulir**. Tiga formulir, lembar kerja, dan jadwalnya dibuat otomatis.
6. Buka tab `Lembar1/Sheet1` dan hapus bila tidak dipakai. Jangan bagikan Sheet ini, karena memuat email penyumbang.

Tombol di situs aktif beberapa menit kemudian. Coba kirim satu bahan sendiri untuk memastikan.

</details>

<details>
<summary><b>Memeriksa kiriman</b></summary>

Email masuk setiap ada kiriman yang lolos pemeriksaan awal. Buka Sheet dari HP atau laptop, lihat link-nya, lalu isi kolom **Keputusan**.

| Lembar | Keputusan | Akibatnya |
|---|---|---|
| Kiriman | Setuju | Tampil di situs, penyumbang diberi tahu |
| Kiriman | Perbaiki | Penyumbang menerima catatanmu dan link untuk memperbaiki |
| Kiriman | Tolak | Tidak ditampilkan, penyumbang diberi tahu |
| Kiriman | Sembunyikan | Diturunkan dari situs |
| Percobaan | Setuju / Tolak | Catatan "sudah coba" tampil atau tidak |
| Pesan | Selesai / Sembunyikan bahan | Menutup laporan, atau menurunkan bahannya |

- Isi **Catatan untuk pengirim** sebelum memilih keputusan.
- Kolom **Judul** dan **Deskripsi** boleh dirapikan sebelum memilih Setuju.
- Kolom **Keadaan** menunjukkan hasilnya. Yang gagal dicoba lagi setiap jam.
- **Sembunyikan** membuang isi bahan dari situs dan berkas terbaru, tetapi versi lamanya masih ada di riwayat Git. Untuk data siswa, minta juga penyumbang mengunci berkasnya.

Sebelum menyetujui, buka berkasnya dan pastikan tidak ada nama, foto, atau nilai siswa, bukan bajakan, dan sumber materi agamanya tepat.

</details>

<details>
<summary><b>Memberi tanda "Diperiksa guru"</b></summary>

Lembar **Pemeriksaan** terisi otomatis dengan semua bahan yang tampil di situs.

1. Buka halaman bahannya dan baca isinya. Untuk mapel diniyah, minta guru diniyah yang memeriksa.
2. Isi **Diperiksa oleh** (nama ini tampil di situs) dan **Bidang pemeriksa**.
3. Pilih **Sudah benar** atau **Perlu diperbaiki** di kolom Keputusan.
4. Pilih menu **Pustaka Guru → Perbarui tanda pemeriksaan**, atau tunggu paling lama satu jam.

Mapel diniyah hanya mendapat tanda bila bidang pemeriksanya **Guru diniyah**. Kalau isi bahan berubah, tandanya gugur dan barisnya meminta diperiksa lagi. Jangan mengurutkan atau mengubah lembar ini saat pembaruan sedang berjalan.

</details>

<details>
<summary><b>Mengubah isi</b></summary>

| Yang diubah | Tempatnya |
|---|---|
| Bahan | `data/bahan/<kode>.json` |
| Pilihan rak, sekolah, tingkat, mapel | `data/pilihan.json`, lalu `npm run skrip`, tempel ulang `Kode.gs`, dan jalankan lagi **2. Siapkan formulir** |
| Paket bahan | `data/paket.json` |
| Templat Excel dan Word | `scripts/buat-templat.py` dan `scripts/buat-modul.cjs`, hasilnya di `public/templat/` |
| Nama pendukung | `data/pendukung.json`, misalnya `[{ "nama": "Hamba Allah", "pesan": "Semoga berkah" }]` |
| Pengumuman lonceng dan link donasi | `meta/info.json` |
| Animasi pembuka | `src/components/Pembuka.astro`; waktunya di `src/styles/utama.css`, pemicunya di `public/awal.js` |
| Nama, alamat, atribusi | `src/situs.mjs` |

Bahan dari kiriman sebaiknya diubah lewat Sheet, karena persetujuan berikutnya menimpa berkasnya.

Pengumuman butuh `id` unik, `type` (`info`, `update`, atau `penting`), `title`, `body`, dan `date`; `url` dan `pinned` opsional. Tipe `penting` terbuka sekali secara otomatis.

</details>

<details>
<summary><b>Cara kerja pemeriksaan link</b></summary>

Setiap malam sepertujuh link diperiksa, jadi semuanya mendapat giliran seminggu sekali. Link yang gagal dua kali diberi tanda dan penyumbangnya dikabari. Kalau empat minggu kemudian masih gagal, bahannya disembunyikan sampai link-nya hidup lagi. Situs yang menolak robot tidak dihitung gagal.

</details>

<details>
<summary><b>Menjalankan di komputer dan memperbarui gambar README</b></summary>

```
npm install
npm run dev
npm test
```

Ikon dibuat dari `src/components/Lambang.astro` dengan `npm run ikon`.

**Gambar README.** Setiap tampilan berubah, ambil ulang gambarnya (butuh Python dengan Playwright dan Pillow):

```
npm run build
npx astro preview --port 4399
python3 docs/gambar/potret.py http://localhost:4399/pustaka-guru/ /tmp/potret
python3 docs/gambar/susun.py /tmp/potret
```

</details>

## Dukung Proyek Ini

Gratis, tanpa iklan, dan open source. Kalau terbantu, dukung lewat [Saweria](https://saweria.co/pixeldev). Semua bahan tetap terbuka, dengan atau tanpa dukungan.

## Lisensi

Kode: **GPL-3.0-or-later** ([LICENSE](LICENSE)) dengan ketentuan atribusi di [NOTICE](NOTICE). Teks kartu: **CC BY-SA 4.0**. Berkas yang ditautkan tetap milik pembuatnya.

<details>
<summary><b>Komponen pihak ketiga</b></summary>

| Komponen | Lisensi |
|---|---|
| Astro | MIT |
| satori (gambar pratinjau tautan) | MPL-2.0 |
| Lucide (ikon) | ISC |
| Plus Jakarta Sans, Noto Naskh Arabic | OFL-1.1 |
| sharp (ikon dan gambar pratinjau) | Apache-2.0 |

</details>
