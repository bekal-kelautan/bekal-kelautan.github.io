# Untuk pengurus situs

## Isi folder
- `index.html`: halaman depan
- `alapan.html`: tampilan panduan ALAPAN
- `alapan-isi.js`: **isi panduan ALAPAN. Ini yang diubah tiap tahun.**
- `kalkulator.html`: 17 kalkulator dalam satu berkas
- `gaya.css`: warna dan tata letak halaman depan dan panduan. Warna kalkulator ada di awal `kalkulator.html`
- `gambar/`: gambar 3D, sorotan tiap bagian jacket (`sorot-….webp`), peta kliknya (`peta-bagian.js`), dan bentuk model 3D (`model-anjungan.js`)
- `layar.js`: tampilan layar penuh (perbesar dan putar)
- `model-3d.js`: penggambar model 3D
- `simulator.html`, `simulator.css`, dan `simulator.js`: tampilan simulator jacket. Contoh rancangan ada di `CONTOH`
- `alamat.js`: merapikan alamat halaman di situs (tanpa `.html`)
- `gambar-jacket.js`: penggambar 3D simulator
- `jacket.js`: menyusun jacket, beban, dan cek UC. Angka awal dan batas isian ada di baris atas
- `mesin-struktur.js`: gelombang, Morison, rangka 3D, dan tegangan ijin API. Kalau rumusnya diubah, bandingkan lagi dengan SACS dan perbarui bagian "Seberapa bisa dipercaya" di `simulator.html`

## Mengubah isi
1. Buka `alapan-isi.js` dengan Notepad atau VS Code.
2. Ubah teks di antara tanda kutip, lalu simpan.
3. Buka `alapan.html` di browser. Kalau halamannya kosong, biasanya ada koma atau tanda kutip yang hilang.
4. Setelah dosen atau asisten memeriksa, ganti `DIPERIKSA` dengan jabatan pemeriksa dan tanggalnya.

Di `TAHAP`, `alat` menambah tombol ke kalkulator dan `coba` menambah tombol ke simulator. Kalau nama tahap diubah, tanda selesai milik pembaca untuk tahap itu ikut hilang.

## Mengganti gambar
- `anjungan.jpg` dan `breakwater.jpg` boleh diganti foto lain dengan nama yang sama. Pakai foto sendiri atau yang lisensinya mengizinkan.
- `penampang.jpg` dan `penampang-besar.jpg` jangan diganti sendirian, karena sorotan dan peta kliknya dibuat pas untuk gambar itu.
- `coba-28.webp` sampai `coba-50.webp` adalah gambar maket untuk bagian "Coba rancang jacket sendiri" di halaman depan. Warna pipanya diambil dari hitungan simulator. Kalau rumus atau rancangan awal simulator berubah, buat ulang gambarnya dan samakan angka di `COBA` dalam `index.html`.
- `pratinjau.jpg` muncul saat link dibagikan di WhatsApp. `ikon.svg` dan `ikon-180.png` adalah ikon situs.

## Yang tidak boleh dimasukkan
- Kunci jawaban, laporan, atau model milik kelompok
- Slide kuliah, materi kursus, atau dokumen perusahaan tanpa izin
- Nama, NIM, atau kontak pribadi

## Menerbitkan
Setiap kali mengubah berkas `.css` atau `.js`, ganti juga angka `?v=20261227` di keempat berkas `.html` dengan tanggal hari itu. Tanpa ini, orang yang pernah membuka situs bisa melihat tampilan berantakan karena browsernya masih memakai berkas lama.

Seluruh folder bisa ditaruh di GitHub Pages. Pakai akun himpunan supaya bisa diteruskan. Tunjuk satu atau dua pengurus tiap angkatan.

## Serah terima tiap tahun
- [ ] Batas dan data di soal terbaru sudah dibandingkan dengan panduan
- [ ] Kesalahan baru dari angkatan ini sudah ditambahkan
- [ ] Akses akun sudah diserahkan
