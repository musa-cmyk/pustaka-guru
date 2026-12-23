"""Membuat templat Excel di public/templat/. Jalankan: python3 scripts/buat-templat.py (butuh openpyxl)."""
import datetime as dt
from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter as H
from openpyxl.worksheet.datavalidation import DataValidation

TUJUAN = 'public/templat/'
HIJAU, KUNING, ABU, MUDA = 'FF134235', 'FFFFF8DC', 'FFE3E7E2', 'FFDDEBE2'
isi = lambda w: PatternFill('solid', start_color=w, end_color=w)
g = Side(style='thin', color='FFB7C2B9')
KOTAK = Border(left=g, right=g, top=g, bottom=g)
huruf = lambda **k: Font(name='Arial', size=k.pop('size', 10), **k)
TENGAH = Alignment(horizontal='center', vertical='center', wrap_text=True)
KIRI = Alignment(vertical='center', wrap_text=True)
ATAS = Alignment(vertical='top', wrap_text=True)
SISWA = 40

def sel(ws, alamat, nilai=None, gaya='biasa', rata=None, format=None):
    c = ws[alamat]
    if nilai is not None: c.value = nilai
    c.font = huruf(bold=gaya in ('kepala', 'tebal'), color='FFFFFFFF' if gaya == 'kepala' else 'FF17302A')
    if gaya == 'kepala': c.fill = isi(HIJAU)
    if gaya == 'isian': c.fill = isi(KUNING)
    if gaya == 'hitung': c.fill = isi(MUDA)
    if gaya != 'polos': c.border = KOTAK
    c.alignment = rata or (TENGAH if gaya == 'kepala' else KIRI)
    if format: c.number_format = format
    return c

def judul(ws, teks, bawah=None):
    ws['A1'] = teks; ws['A1'].font = huruf(size=14, bold=True, color=HIJAU)
    ws.row_dimensions[1].height = 24
    if bawah: ws['A2'] = bawah; ws['A2'].font = huruf(color='FF546860')

def halaman(ws, mendatar, ulang=None, satu=False):
    ws.page_setup.orientation = 'landscape' if mendatar else 'portrait'
    ws.page_setup.paperSize = 9
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 1, int(satu)
    ws.page_margins.left = ws.page_margins.right = .4; ws.page_margins.top = ws.page_margins.bottom = .5
    ws.sheet_view.showGridLines = False
    if ulang: ws.print_title_rows = ulang

def petunjuk(wb, nama, langkah, catatan):
    ws = wb.active; ws.title = 'Petunjuk'; judul(ws, nama)
    ws.column_dimensions['A'].width = 5; ws.column_dimensions['B'].width = 92
    r = 3
    ws.cell(r, 2, 'Cara memakai').font = huruf(bold=True, size=12); r += 1
    for i, l in enumerate(langkah, 1):
        ws.cell(r, 1, i).font = huruf(bold=True, color=HIJAU); ws.cell(r, 2, l).font = huruf()
        ws.cell(r, 1).alignment = Alignment(vertical='top', horizontal='center'); ws.cell(r, 2).alignment = ATAS
        ws.row_dimensions[r].height = 15 * (1 + len(l) // 95) + 3; r += 1
    r += 1; ws.cell(r, 2, 'Arti warna').font = huruf(bold=True, size=12); r += 1
    for w, t in ((KUNING, 'Kuning: diisi guru.'), (MUDA, 'Hijau muda: dihitung otomatis, jangan diketik.')):
        ws.cell(r, 1).fill = isi(w); ws.cell(r, 1).border = KOTAK; ws.cell(r, 2, t).font = huruf(); r += 1
    r += 1; ws.cell(r, 2, 'Perlu diketahui').font = huruf(bold=True, size=12); r += 1
    for l in catatan:
        ws.cell(r, 2, l).font = huruf(); ws.cell(r, 2).alignment = ATAS; ws.row_dimensions[r].height = 15 * (1 + len(l) // 95) + 3; r += 1
    r += 1; ws.cell(r, 2, 'Bebas dipakai, diubah, dan dicetak. Templat dari Pustaka Guru, dibuat oleh musa-cmyk · Ruang Digital.').font = huruf(color='FF546860')
    ws.cell(r + 1, 2, 'https://musa-cmyk.github.io/pustaka-guru/').font = huruf(color='FF546860')
    halaman(ws, False)

def identitas(wb, tambahan=()):
    ws = wb.create_sheet('Identitas'); judul(ws, 'Identitas', 'Isi sekali. Lembar lain mengambil datanya dari sini.')
    ws.column_dimensions['A'].width = 34; ws.column_dimensions['B'].width = 46; ws.column_dimensions['C'].width = 52
    data = [('Nama sekolah', None), ('Nama guru', None), ('NIP/NIY guru', None), ('Kepala sekolah', None), ('NIP/NIY kepala sekolah', None), ('Kelas', None), ('Tahun ajaran dimulai (tahun Juli)', 2026), *tambahan]
    alamat = {}
    for i, b in enumerate(data, 4):
        sel(ws, f'A{i}', b[0], 'tebal'); sel(ws, f'B{i}', b[1], 'isian', Alignment(horizontal='left', vertical='center', wrap_text=True)); alamat[b[0]] = f'Identitas!$B${i}'
        if len(b) > 2: sel(ws, f'C{i}', b[2], 'polos'); ws[f'C{i}'].font = huruf(color='FF546860')
        if len(b) > 3: dv = DataValidation(type='list', formula1=f'"{b[3]}"', allow_blank=True); ws.add_data_validation(dv); dv.add(f'B{i}')
    for k in ('NIP/NIY guru', 'NIP/NIY kepala sekolah', 'Kelas'): ws[alamat[k].split('!')[1].replace('$', '')].number_format = '@'
    ws['C10'] = 'Contoh: 2026 untuk tahun ajaran 2026/2027'; ws['C10'].font = huruf(color='FF546860')
    halaman(ws, False)
    return alamat

def tanda_tangan(ws, r, kiri, kanan, A):
    for k, atas, nama, nip in ((kiri, 'Kepala Sekolah', 'Kepala sekolah', 'NIP/NIY kepala sekolah'), (kanan, 'Guru', 'Nama guru', 'NIP/NIY guru')):
        ws[f'{k}{r}'] = 'Mengetahui,' if k == kiri else None
        ws[f'{k}{r+1}'] = atas
        ws[f'{k}{r+5}'] = f'=IF({A[nama]}="","................................",{A[nama]})'
        ws[f'{k}{r+6}'] = f'="NIP/NIY "&{A[nip]}'
        for n in (0, 1, 5, 6): ws[f'{k}{r+n}'].font = huruf(bold=n == 5)

KELAS_TA = lambda A: f'="Kelas "&{A["Kelas"]}&"   ·   Tahun ajaran "&{A["Tahun ajaran dimulai (tahun Juli)"]}&"/"&({A["Tahun ajaran dimulai (tahun Juli)"]}+1)&"   ·   "&{A["Nama sekolah"]}'
BULAN = ['Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni']

def daftar_siswa(wb):
    ws = wb.create_sheet('Siswa'); judul(ws, 'Daftar siswa', 'Tulis nama sekali di sini. Baris pertama hanya contoh, silakan ditimpa.')
    for k, l, t in (('A', 6, 'No'), ('B', 36, 'Nama siswa'), ('C', 18, 'NIS/NISN'), ('D', 8, 'L/P')): ws.column_dimensions[k].width = l; sel(ws, f'{k}4', t, 'kepala')
    dv = DataValidation(type='list', formula1='"L,P"', allow_blank=True); ws.add_data_validation(dv); dv.add(f'D5:D{4+SISWA}')
    for i in range(SISWA):
        r = 5 + i; sel(ws, f'A{r}', i + 1, rata=TENGAH); sel(ws, f'B{r}', 'Contoh Nama Siswa' if i == 0 else None, 'isian'); sel(ws, f'C{r}', None, 'isian', format='@'); sel(ws, f'D{r}', None, 'isian', TENGAH)
    ws.freeze_panes = 'A5'; halaman(ws, False, '4:4')
nama_siswa = lambda i: f'=IF(Siswa!$B${5+i}="","",Siswa!$B${5+i})'

# ---------- Jurnal mengajar ----------
wb = Workbook()
petunjuk(wb, 'Jurnal Mengajar', ['Isi lembar Identitas.', 'Isi lembar Mapel dengan mapel atau kelas yang kamu ajar. Nama ini menjadi pilihan di lembar Jurnal.', 'Di lembar Jurnal, tulis satu baris setiap selesai mengajar. Hari terisi sendiri dari tanggal.', 'Buka lembar Rekap untuk melihat jumlah pertemuan dan jam pelajaran per bulan.'],
         ['Baris pertama di Jurnal adalah contoh. Hapus isinya sebelum dipakai.', 'Tersedia 400 baris. Kalau kurang, salin baris terakhir ke bawah sebelum mengisi.', 'Kolom siswa tidak hadir boleh ditulis dengan nama. Jangan membagikan berkas yang sudah terisi ke luar sekolah.', 'Bisa dibuka di Google Sheets: unggah ke Google Drive, lalu pilih Buka dengan Google Spreadsheet.'])
A = identitas(wb)
wm = wb.create_sheet('Mapel'); judul(wm, 'Mapel yang diajar', 'Tulis satu nama per baris, paling banyak 15.')
wm.column_dimensions['A'].width = 6; wm.column_dimensions['B'].width = 40; sel(wm, 'A4', 'No', 'kepala'); sel(wm, 'B4', 'Mapel', 'kepala')
for i in range(15): sel(wm, f'A{5+i}', i + 1, rata=TENGAH); sel(wm, f'B{5+i}', ['Matematika', 'Fiqih'][i] if i < 2 else None, 'isian')
halaman(wm, False)
wj = wb.create_sheet('Jurnal'); judul(wj, 'Jurnal Mengajar', KELAS_TA(A))
kol = [('No', 5), ('Hari', 10), ('Tanggal', 13), ('Jam ke-', 9), ('Jumlah JP', 8), ('Kelas', 8), ('Mapel', 20), ('Materi atau tujuan pembelajaran', 36), ('Kegiatan', 36), ('Siswa tidak hadir', 22), ('Catatan dan tindak lanjut', 34)]
for i, (t, l) in enumerate(kol, 1): wj.column_dimensions[H(i)].width = l; sel(wj, f'{H(i)}4', t, 'kepala')
wj.row_dimensions[4].height = 30; BJ = 404
for r in range(5, BJ + 1):
    sel(wj, f'A{r}', f'=IF(C{r}="","",ROW()-4)', 'hitung', TENGAH)
    sel(wj, f'B{r}', f'=IF(C{r}="","",CHOOSE(WEEKDAY(C{r}),"Ahad","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"))', 'hitung', TENGAH)
    for k in 'CDEFGHIJK': sel(wj, f'{k}{r}', None, 'isian', TENGAH if k in 'CDEF' else ATAS)
    wj[f'C{r}'].number_format = 'dd/mm/yyyy'; wj[f'D{r}'].number_format = '@'; wj[f'F{r}'].number_format = '@'
for k, v in zip('CDEFGHIJK', [dt.date(2026, 7, 20), '1–2', 2, '4A', 'Matematika', 'Mengenal pecahan senilai', 'Melipat kertas dan membandingkan hasilnya', 'Nihil', 'Lima siswa perlu latihan tambahan, dibantu tutor sebaya']): wj[f'{k}5'] = v
for rumus, kolom, tipe, pesan in (('Mapel!$B$5:$B$19', 'G', 'list', 'Pilih dari lembar Mapel.'), (None, 'C', 'date', 'Tulis tanggal, misalnya 20/07/2026.'), (None, 'E', 'whole', 'Tulis angka jumlah jam pelajaran, 1 sampai 12.')):
    dv = DataValidation(type=tipe, allow_blank=True, formula1=rumus or ('36526' if tipe == 'date' else '1'), formula2=None if tipe == 'list' else '73050' if tipe == 'date' else '12', operator=None if tipe == 'list' else 'between', showErrorMessage=True, error=pesan, errorTitle='Periksa lagi'); wj.add_data_validation(dv); dv.add(f'{kolom}5:{kolom}{BJ}')
wj.freeze_panes = 'D5'; halaman(wj, True, '4:4'); wj.auto_filter.ref = f'A4:K{BJ}'
wr = wb.create_sheet('Rekap'); judul(wr, 'Rekap jumlah jam pelajaran per bulan', KELAS_TA(A))
wr.column_dimensions['A'].width = 26; sel(wr, 'A4', 'Mapel', 'kepala')
th = A['Tahun ajaran dimulai (tahun Juli)']
for m, b in enumerate(BULAN):
    k = H(m + 2); wr.column_dimensions[k].width = 11; sel(wr, f'{k}4', b, 'kepala')
    sel(wr, f'{k}3', f'=DATE({th}{"+1" if m > 5 else ""},{(m+6)%12+1},1)', 'polos', format='mmm yyyy'); wr[f'{k}3'].font = huruf(size=8, color='FF546860')
sel(wr, 'N4', 'Total JP', 'kepala'); sel(wr, 'O4', 'Pertemuan', 'kepala'); wr.column_dimensions['N'].width = wr.column_dimensions['O'].width = 12
for i in range(15):
    r = 5 + i; sel(wr, f'A{r}', f'=IF(Mapel!B{r}="","",Mapel!B{r})', 'hitung')
    for m in range(12):
        k = H(m + 2); sel(wr, f'{k}{r}', f'=IF($A{r}="","",SUMIFS(Jurnal!$E$5:$E${BJ},Jurnal!$G$5:$G${BJ},$A{r},Jurnal!$C$5:$C${BJ},">="&{k}$3,Jurnal!$C$5:$C${BJ},"<"&EDATE({k}$3,1)))', 'hitung', TENGAH, '0;-0;-')
    sel(wr, f'N{r}', f'=IF($A{r}="","",SUM(B{r}:M{r}))', 'hitung', TENGAH, '0;-0;-'); sel(wr, f'O{r}', f'=IF($A{r}="","",COUNTIFS(Jurnal!$G$5:$G${BJ},$A{r},Jurnal!$C$5:$C${BJ},">="&$B$3,Jurnal!$C$5:$C${BJ},"<"&EDATE($M$3,1)))', 'hitung', TENGAH, '0;-0;-')
sel(wr, 'A20', 'Jumlah', 'tebal')
for m in range(2, 16): sel(wr, f'{H(m)}20', f'=SUM({H(m)}5:{H(m)}19)', 'hitung', TENGAH, '0;-0;-'); wr[f'{H(m)}20'].font = huruf(bold=True)
tanda_tangan(wr, 23, 'A', 'K', A); wr.freeze_panes = 'B5'; halaman(wr, True); wb.save(TUJUAN + 'jurnal-mengajar.xlsx')

# ---------- Daftar nilai ----------
wb = Workbook(); MP = 12
petunjuk(wb, 'Daftar Nilai', ['Isi lembar Identitas: bobot nilai, batas tuntas, dan nama mapel.', 'Tulis nama siswa di lembar Siswa.', 'Baris pertama adalah contoh. Hapus nilainya di lembar M1 sebelum dipakai.', 'Buka lembar M1 untuk mapel pertama, M2 untuk mapel kedua, dan seterusnya. Isi nilai 0 sampai 100.', 'Nilai akhir, keterangan, dan lembar Rekap terisi sendiri.'],
         ['Nilai akhir memakai bobot di Identitas. Kalau STS atau SAS belum diisi, bobotnya dibagi ulang ke nilai yang sudah ada, jadi angkanya masih sementara.', 'Nilai kosong tidak dihitung sebagai nol. Ketik 0 hanya kalau nilainya memang nol.', 'Bobot 60, 20, 20 dan batas 75 hanya contoh. Sesuaikan dengan ketentuan sekolahmu.', 'Satu berkas untuk satu semester. Salin berkasnya untuk semester berikutnya.', 'Berkas yang sudah berisi nilai siswa jangan dikirim ke Pustaka Guru atau dibagikan ke luar sekolah.'])
A = identitas(wb, [('Semester', 'Ganjil', '', 'Ganjil,Genap'), ('Bobot nilai lingkup materi', 60, 'Rata-rata nilai LM1–LM8'), ('Bobot sumatif tengah semester (STS)', 20), ('Bobot sumatif akhir semester (SAS)', 20), ('Batas tuntas (KKTP)', 75, 'Nilai akhir di bawah angka ini diberi tanda')])
wi = wb['Identitas']; wi['A17'] = 'Nama mapel'; wi['A17'].font = huruf(bold=True, size=12)
contoh = ['Matematika', 'Bahasa Indonesia', 'IPAS', 'Pendidikan Pancasila', 'Fiqih', 'Bahasa Arab']
for i in range(MP): sel(wi, f'A{18+i}', f'M{i+1}', 'tebal'); sel(wi, f'B{18+i}', contoh[i] if i < len(contoh) else None, 'isian')
for b in (12, 13, 14, 15):
    dv = DataValidation(type='decimal', operator='between', formula1='0', formula2='100', allow_blank=False, showErrorMessage=True, error='Tulis angka 0 sampai 100.'); wi.add_data_validation(dv); dv.add(f'B{b}')
daftar_siswa(wb); wrk = wb.create_sheet('Rekap')
bL, bT, bA, kk = (A[k] for k in ('Bobot nilai lingkup materi', 'Bobot sumatif tengah semester (STS)', 'Bobot sumatif akhir semester (SAS)', 'Batas tuntas (KKTP)'))
merah = Font(name='Arial', bold=True, color='FFB42318')
for m in range(MP):
    ws = wb.create_sheet(f'M{m+1}'); nm = f'Identitas!$B${18+m}'
    judul(ws, f'=IF({nm}="","Mapel {m+1} belum diberi nama","Daftar Nilai "&{nm})', KELAS_TA(A))
    kol = ['No', 'Nama siswa', *[f'LM{i}' for i in range(1, 9)], 'Rata-rata LM', 'STS', 'SAS', 'Nilai akhir', 'Keterangan']
    for i, t in enumerate(kol, 1): sel(ws, f'{H(i)}4', t, 'kepala'); ws.column_dimensions[H(i)].width = {1: 5, 2: 32, 11: 11, 14: 11, 15: 20}.get(i, 7.5)
    ws.row_dimensions[4].height = 30
    for i in range(SISWA):
        r = 5 + i; sel(ws, f'A{r}', i + 1, rata=TENGAH); sel(ws, f'B{r}', nama_siswa(i), 'hitung')
        for k in 'CDEFGHIJLM': sel(ws, f'{k}{r}', None, 'isian', TENGAH)
        sel(ws, f'K{r}', f'=IF(COUNT(C{r}:J{r})=0,"",AVERAGE(C{r}:J{r}))', 'hitung', TENGAH, '0.0')
        pembagi = f'(COUNT(K{r})*{bL}+COUNT(L{r})*{bT}+COUNT(M{r})*{bA})'
        sel(ws, f'N{r}', f'=IF({pembagi}=0,"",ROUND((N(K{r})*{bL}+N(L{r})*{bT}+N(M{r})*{bA})/{pembagi},0))', 'hitung', TENGAH, '0'); ws[f'N{r}'].font = huruf(bold=True)
        sel(ws, f'O{r}', f'=IF(N{r}="","",IF(N{r}>={kk},"Tuntas","Perlu pendampingan"))', 'hitung', TENGAH)
    if m == 0:
        for k, v in zip('CDELM', (80, 70, 90, 75, 85)): ws[f'{k}5'] = v
    e = 4 + SISWA
    for j, (t, f) in enumerate((('Rata-rata kelas', 'AVERAGE'), ('Tertinggi', 'MAX'), ('Terendah', 'MIN'))):
        r = e + 1 + j; sel(ws, f'A{r}', None); sel(ws, f'B{r}', t, 'tebal')
        for k in 'CDEFGHIJKLMN': sel(ws, f'{k}{r}', f'=IF(COUNT({k}5:{k}{e})=0,"",{f}({k}5:{k}{e}))', 'hitung', TENGAH, '0.0' if f == 'AVERAGE' else '0')
    dv = DataValidation(type='decimal', operator='between', formula1='0', formula2='100', allow_blank=True, showErrorMessage=True, error='Nilai harus 0 sampai 100.', errorTitle='Periksa lagi'); ws.add_data_validation(dv); dv.add(f'C5:J{e}'); dv.add(f'L5:M{e}')
    ws.conditional_formatting.add(f'N5:O{e}', FormulaRule(formula=[f'AND($N5<>"",$N5<{kk})'], font=merah))
    ws.freeze_panes = 'C5'; halaman(ws, True, satu=True)
ws = wrk; judul(ws, f'="Rekap Nilai Akhir Semester "&{A["Semester"]}', KELAS_TA(A))
ws.column_dimensions['A'].width = 5; ws.column_dimensions['B'].width = 32; sel(ws, 'A4', 'No', 'kepala'); sel(ws, 'B4', 'Nama siswa', 'kepala'); ws.row_dimensions[4].height = 44
for m in range(MP): k = H(3 + m); ws.column_dimensions[k].width = 12; sel(ws, f'{k}4', f'=IF(Identitas!$B${18+m}="","",Identitas!$B${18+m})', 'kepala')
sel(ws, 'O4', 'Rata-rata', 'kepala'); sel(ws, 'P4', 'Mapel belum tuntas', 'kepala'); ws.column_dimensions['O'].width = 11; ws.column_dimensions['P'].width = 13
for i in range(SISWA):
    r = 5 + i; sel(ws, f'A{r}', i + 1, rata=TENGAH); sel(ws, f'B{r}', nama_siswa(i), 'hitung')
    for m in range(MP): sel(ws, f'{H(3+m)}{r}', f"='M{m+1}'!N{r}", 'hitung', TENGAH, '0')
    sel(ws, f'O{r}', f'=IF(COUNT(C{r}:N{r})=0,"",AVERAGE(C{r}:N{r}))', 'hitung', TENGAH, '0.0'); sel(ws, f'P{r}', f'=IF(COUNT(C{r}:N{r})=0,"",COUNTIF(C{r}:N{r},"<"&{kk}))', 'hitung', TENGAH, '0;-0;-')
ws.conditional_formatting.add(f'C5:N{4+SISWA}', FormulaRule(formula=[f'AND(C5<>"",C5<{kk})'], font=merah))
tanda_tangan(ws, 7 + SISWA, 'B', 'M', A); ws.freeze_panes = 'C5'; halaman(ws, True, satu=True); wb.save(TUJUAN + 'daftar-nilai.xlsx')

# ---------- Absensi ----------
wb = Workbook()
petunjuk(wb, 'Daftar Hadir Siswa', ['Isi lembar Identitas, terutama tahun ajaran dan hari libur mingguan.', 'Tulis nama siswa di lembar Siswa.', 'Buka lembar bulan yang berjalan. Ketik S untuk sakit, I untuk izin, A untuk tanpa keterangan. Yang hadir dibiarkan kosong.', 'Ketik L di baris Libur untuk tanggal merah atau libur sekolah. Hari libur mingguan sudah ditandai abu-abu.', 'Buka lembar Rekap untuk jumlah per semester.'],
         ['Persentase kehadiran dihitung dari hari efektif sebulan penuh. Selama bulan berjalan, angkanya masih sementara.', 'Pilih Jumat sebagai hari libur mingguan kalau sekolahmu libur hari Jumat.', 'Tanggal menyesuaikan tahun ajaran, termasuk tahun kabisat.', 'Tanda L pada 1–12 Juli dan S pada 21 Juli hanya contoh. Hapus dan sesuaikan.', 'Jangan membagikan berkas yang sudah terisi ke luar sekolah.'])
A = identitas(wb, [('Hari libur mingguan', 'Ahad', 'Hari yang tidak dihitung sebagai hari sekolah', 'Ahad,Sabtu dan Ahad,Jumat')])
daftar_siswa(wb); th, lb = A['Tahun ajaran dimulai (tahun Juli)'], A['Hari libur mingguan']; wrk = wb.create_sheet('Rekap')
for m, b in enumerate(BULAN):
    ws = wb.create_sheet(b); judul(ws, f'="Daftar Hadir {b} "&({th}{"+1" if m > 5 else ""})', KELAS_TA(A))
    ws.column_dimensions['A'].width = 5; ws.column_dimensions['B'].width = 30
    for r, t in ((4, 'Tanggal'), (5, 'Hari'), (6, 'Libur (ketik L)')): sel(ws, f'A{r}', 'No' if r == 4 else None, 'kepala'); sel(ws, f'B{r}', t, 'kepala')
    awal = f'DATE({th}{"+1" if m > 5 else ""},{(m+6)%12+1},1)'
    for d in range(31):
        k = H(3 + d); ws.column_dimensions[k].width = 4
        sel(ws, f'{k}4', f'=IF(MONTH({awal}+{d})=MONTH({awal}),{awal}+{d},"")', 'kepala', format='d')
        sel(ws, f'{k}5', f'=IF({k}4="","",CHOOSE(WEEKDAY({k}4),"A","S","S","R","K","J","S"))', 'kepala')
        sel(ws, f'{k}6', None, 'isian', TENGAH)
        sel(ws, f'{k}7', f'=IF({k}4="",0,IF(UPPER({k}6)="L",0,IF(OR(AND({lb}="Jumat",WEEKDAY({k}4)=6),AND({lb}<>"Jumat",WEEKDAY({k}4)=1),AND({lb}="Sabtu dan Ahad",WEEKDAY({k}4)=7)),0,1)))', 'hitung', TENGAH)
    sel(ws, 'B7', 'Hari efektif', 'tebal'); sel(ws, 'A7', None); ws.row_dimensions[7].hidden = True
    for k, t in (('AH', 'S'), ('AI', 'I'), ('AJ', 'A'), ('AK', 'Hadir (%)')):
        ws.merge_cells(f'{k}4:{k}5'); sel(ws, f'{k}4', t, 'kepala'); sel(ws, f'{k}5', None, 'kepala'); ws.column_dimensions[k].width = 10 if k == 'AK' else 5
    ws.merge_cells('AH6:AJ6'); sel(ws, 'AH6', 'Hari efektif', 'tebal', TENGAH); sel(ws, 'AK6', '=SUM(C7:AG7)', 'hitung', TENGAH, '0')
    e = 7 + SISWA
    for i in range(SISWA):
        r = 8 + i; sel(ws, f'A{r}', i + 1, rata=TENGAH); sel(ws, f'B{r}', nama_siswa(i), 'hitung')
        for d in range(31): sel(ws, f'{H(3+d)}{r}', None, 'isian', TENGAH)
        for k, s in (('AH', 'S'), ('AI', 'I'), ('AJ', 'A')): sel(ws, f'{k}{r}', f'=IF($B{r}="","",SUMPRODUCT((C{r}:AG{r}="{s}")*C$7:AG$7))', 'hitung', TENGAH, '0;-0;-')
        sel(ws, f'AK{r}', f'=IF(OR($B{r}="",$AK$6=0),"",($AK$6-SUM(AH{r}:AJ{r}))/$AK$6)', 'hitung', TENGAH, '0%')
    if m == 0:
        for d in range(12): ws[f'{H(3+d)}6'] = 'L'
        ws['W8'] = 'S'
    for rumus, area, pesan in (('"S,I,A"', f'C8:AG{e}', 'Ketik S, I, atau A. Kosongkan kalau hadir.'), ('"L"', 'C6:AG6', 'Ketik L untuk hari libur.')):
        dv = DataValidation(type='list', formula1=rumus, allow_blank=True, showErrorMessage=True, error=pesan, errorTitle='Periksa lagi'); ws.add_data_validation(dv); dv.add(area)
    ws.conditional_formatting.add(f'C6:AG{e}', FormulaRule(formula=['C$7=0'], fill=isi('FFCBD3CC')))
    ws.freeze_panes = 'C8'; halaman(ws, True, satu=True)
ws = wrk; judul(ws, 'Rekap Kehadiran', KELAS_TA(A)); ws.column_dimensions['A'].width = 5; ws.column_dimensions['B'].width = 32
sel(ws, 'A4', 'No', 'kepala'); sel(ws, 'B4', 'Nama siswa', 'kepala'); sel(ws, 'A5', None, 'kepala'); sel(ws, 'B5', None, 'kepala'); ws.merge_cells('A4:A5'); ws.merge_cells('B4:B5')
for s, (t, bl) in enumerate((('Semester 1 (Juli–Desember)', BULAN[:6]), ('Semester 2 (Januari–Juni)', BULAN[6:]))):
    k0 = 3 + s * 5
    for j in range(5): sel(ws, f'{H(k0+j)}4', t if j == 0 else None, 'kepala'); sel(ws, f'{H(k0+j)}5', ['Sakit', 'Izin', 'Alpa', 'Hari efektif', 'Hadir (%)'][j], 'kepala'); ws.column_dimensions[H(k0+j)].width = 11
    ws.merge_cells(f'{H(k0)}4:{H(k0+4)}4')
    for i in range(SISWA):
        r, q = 6 + i, 8 + i
        if s == 0: sel(ws, f'A{r}', i + 1, rata=TENGAH); sel(ws, f'B{r}', nama_siswa(i), 'hitung')
        for j, k in enumerate(('AH', 'AI', 'AJ')): sel(ws, f'{H(k0+j)}{r}', f'=IF($B{r}="","",' + '+'.join(f'{b}!{k}{q}' for b in bl) + ')', 'hitung', TENGAH, '0;-0;-')
        sel(ws, f'{H(k0+3)}{r}', f'=IF($B{r}="","",' + '+'.join(f'{b}!$AK$6' for b in bl) + ')', 'hitung', TENGAH, '0')
        a, z, h = H(k0), H(k0 + 2), H(k0 + 3); sel(ws, f'{H(k0+4)}{r}', f'=IF($B{r}="","",IF({h}{r}=0,"",({h}{r}-SUM({a}{r}:{z}{r}))/{h}{r}))', 'hitung', TENGAH, '0%')
ws.row_dimensions[5].height = 30; tanda_tangan(ws, 8 + SISWA, 'B', 'J', A); ws.freeze_panes = 'C6'; halaman(ws, False, satu=True); wb.save(TUJUAN + 'absensi.xlsx')
