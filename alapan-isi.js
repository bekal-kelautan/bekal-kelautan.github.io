// ISI PANDUAN ALAPAN
// Ubah atau tambah isi di berkas ini saja. Tampilan ada di alapan.html dan gaya.css.
// Aturan: teks di antara tanda kutip "...", tiap butir dipisah koma. Jangan masukkan kunci jawaban, data kelompok, atau materi berhak cipta.

const DIPERIKSA = "Belum diperiksa dosen atau asisten. Disusun Desember 2026.";

const TAHAP = [
{nama:"Baca soal dan catat semua data",
 tujuan:"Semua anggota memakai angka yang sama sejak hari pertama.",
 kerja:["Buat satu tabel data: kedalaman, pasut, gelombang, arus, angin, tanah, peralatan, dan material.","Tulis asal setiap angka, misalnya nomor tabel di soal.","Catat batas yang harus dipenuhi: UC, faktor keamanan pile, dan perpindahan.","Tentukan satu sistem satuan. Konversi sekali saja di tabel ini."],
 cek:["Data yang dipakai benar milik kelompokmu, bukan kelompok atau cluster lain.","Data 1 tahun dan 100 tahun tidak tertukar."],
 salah:["Berat total beberapa sumur dianggap berat tiap sumur.","kip/ft disalin sebagai kN/m tanpa dikali 14,594."],
 alat:["konversi","Konversi satuan"]},
{nama:"Hitung kedalaman desain dan elevasi deck",
 tujuan:"Menentukan muka air tertinggi dan terendah, lalu tinggi deck yang aman dari gelombang.",
 kerja:["Hitung kedalaman maksimum untuk operasi dan badai, dan kedalaman minimum.","Hitung puncak gelombang badai, lalu tambahkan celah udara (umumnya minimal 1,5 m).","Tetapkan elevasi deck, working point, dan rangka horizontal jacket."],
 cek:["Semua elevasi memakai acuan yang sama, biasanya MSL = 0.","Kedalaman minimum juga dihitung, bukan hanya maksimum."],
 salah:["LAT dikurangi dua kali karena kedalaman awalnya sudah diukur dari LAT.","Puncak gelombang diambil H/2. Itu teori linier; gelombang badai puncaknya lebih tinggi."],
 alat:["kedalaman","Kedalaman dan elevasi deck"]},
{nama:"Buat geometri jacket dan deck",
 tujuan:"Rangka yang tersambung benar sebelum diberi beban.",
 kerja:["Buat joint kaki dengan kemiringan yang benar, lalu rangka horizontal dan bracing.","Buat deck: kaki, balok utama, balok anak, dan pelat.","Beri nama grup yang jelas dan pakai nama itu sampai laporan selesai.","Atur tumpuan, member release, offset, dan faktor K."],
 cek:["Tidak ada joint yang tidak tersambung.","Setiap member punya penampang dan mutu baja yang benar.","Tampilan 3D dilihat dari semua sisi."],
 salah:["Joint sisa tertinggal di (0,0,0).","Dua member terlihat bersilangan, padahal tidak punya joint bersama.","Nama grup di model berbeda dengan di laporan."],
 alat:null, coba:"ganti pola bracing"},
{nama:"Masukkan beban gravitasi",
 tujuan:"Semua berat masuk satu kali, di tempat yang benar.",
 kerja:["Aktifkan berat sendiri struktur.","Tambahkan berat yang tidak dimodelkan: anode, tangga, handrail, grating.","Masukkan peralatan, crane, rig, dan beban hidup sebagai load case terpisah."],
 cek:["Jumlahkan gaya tiap load case, lalu cocokkan dengan hitungan tangan.","Arah gaya ke bawah."],
 salah:["Beban total rig diberikan ke setiap joint, sehingga totalnya berkali lipat.","Pelat sudah dihitung di berat sendiri, lalu dimasukkan lagi secara manual."],
 alat:null},
{nama:"Masukkan beban lingkungan",
 tujuan:"Gelombang, arus, dan angin bekerja dari semua arah pada kedalaman yang tepat.",
 kerja:["Masukkan gelombang dan arus untuk 8 arah, pada kedalaman maksimum dan minimum.","Masukkan marine growth, Cd dan Cm, faktor kinematik, dan blockage.","Hitung angin per deck memakai luas proyeksi dan elevasinya.","Kurangi tebal member di splash zone karena korosi."],
 cek:["Profil arus: kecepatan terbesar ada di permukaan, bukan di dasar.","Gaya badai lebih besar dari gaya operasi untuk arah yang sama.","Pile di dalam kaki jacket tidak ikut menerima gaya gelombang.","Konvensi arah sama. Data angin dan gelombang sering ditulis dari arah asal, sedangkan arus ke arah tujuan."],
 salah:["Urutan profil arus terbalik.","Bidang angin aktif di operasi tetapi lupa di badai.","Dua bidang angin untuk deck yang sama, sehingga angin dihitung dua kali."],
 alat:["angin","Beban angin API"], coba:"ubah tinggi gelombang"},
{nama:"Susun kombinasi beban",
 tujuan:"Setiap kombinasi mewakili satu keadaan yang memang bisa terjadi.",
 kerja:["Pisahkan kombinasi operasi dan badai.","Pakai faktor kontingensi sesuai soal.","Untuk badai, atur kenaikan tegangan izin sepertiga bila soal mengizinkan."],
 cek:["Satu kombinasi hanya punya satu berat sendiri, satu kedalaman, satu arah, dan satu periode ulang.","Berat rig tetap ada saat badai. Yang hilang hanya beban operasinya.","Semua kombinasi terdaftar untuk diperiksa."],
 salah:["Kedalaman maksimum dan minimum tercampur dalam satu kombinasi.","Kenaikan tegangan izin badai ikut terpasang di operasi."],
 alat:null},
{nama:"Buat data pile dan tanah (psiinp)",
 tujuan:"Pondasi bereaksi seperti tanah sebenarnya, bukan jepit sempurna.",
 kerja:["Masukkan ukuran pile, penetrasi, dan pembagian tebalnya.","Masukkan kurva T-Z, Q-Z, dan P-Y tiap kedalaman.","Hubungkan setiap kepala pile di model dengan data tanahnya."],
 cek:["Ukuran pile di psiinp sama dengan di sacinp.","Satuan kurva tanah sesuai.","Kapasitas aksial dicek dengan hitungan tangan."],
 salah:["Tebal pile diganti di satu berkas saja.","Kurva tanah untuk diameter lain dipakai begitu saja."],
 alat:["pile","Kapasitas aksial pile"]},
{nama:"Buat data pemeriksaan joint (jcninp)",
 tujuan:"Sambungan antar-pipa diperiksa terpisah dari member.",
 kerja:["Pilih joint yang diperiksa dan metode API yang diminta.","Samakan daftar kombinasi dan faktor tegangan izin dengan sacinp."],
 cek:["Joint kaki dan bracing utama tercakup.","Panjang dan tebal can sesuai model."],
 salah:["Daftar kombinasi jcninp masih memakai versi lama."],
 alat:null},
{nama:"Jalankan dan baca hasil",
 tujuan:"Yakin hasilnya masuk akal sebelum melihat warna merah.",
 kerja:["Baca pesan error dan warning di listing lebih dulu.","Cek jumlah gaya dan reaksi tumpuan.","Baru lihat UC member, UC joint, UC pile, faktor keamanan, dan perpindahan."],
 cek:["Semua kombinasi benar-benar ikut dihitung.","Iterasi pile konvergen.","Berkas yang dijalankan memang versi terbaru."],
 salah:["Langsung memperbesar member, padahal bebannya yang salah.","Hasil yang serba hijau dianggap benar. Bisa jadi ada beban yang tidak masuk."],
 alat:["cekhasil","Cek hasil analisis"]},
{nama:"Perbaiki desain",
 tujuan:"Memenuhi semua batas dengan perubahan sekecil mungkin.",
 kerja:["Kelompokkan member merah menurut penyebabnya: aksial atau lentur.","Ubah satu hal, jalankan lagi, lalu catat akibatnya.","Jalankan ulang operasi dan badai setiap kali model berubah."],
 cek:["Penampang di model operasi dan badai sama. Bedanya hanya beban, kedalaman, dan faktor izin.","Tabel riwayat perubahan terisi."],
 salah:["Banyak hal diubah sekaligus, sehingga tidak tahu mana yang berpengaruh.","Diameter diperbesar terus. Gaya gelombangnya ikut naik."],
 alat:["tubular","UC member tubular"], coba:"buat pipa merah jadi kuat"},
{nama:"Tulis laporan dan siapkan sidang",
 tujuan:"Setiap angka di laporan bisa ditelusuri ke satu hasil run.",
 kerja:["Bekukan model akhir: satu folder berisi masukan dan hasil run operasi dan badai.","Isi semua tabel dari folder itu.","Tulis alasan di balik setiap pilihan desain.","Tulis jujur bila ada batas yang belum terpenuhi, lengkap dengan penyebab dan usul perbaikan."],
 cek:["Tidak ada angka dari run lama.","Nama grup, satuan, dan jumlah desimal seragam.","Setiap anggota bisa menjelaskan seluruh alur, bukan hanya bagiannya."],
 salah:["Gambar diambil dari model yang berbeda dengan tabel.","Bagian dari laporan acuan ikut tersalin."],
 alat:null}
];

const MERAH = [
["UC member lebih dari 1 di banyak tempat","Beban terlalu besar atau satuannya salah","Cocokkan jumlah gaya tiap load case dengan hitungan tangan sebelum mengubah penampang"],
["UC member lebih dari 1 di satu atau dua tempat","Penampang kurang, bentang terlalu panjang, atau faktor K salah","Lihat komponen terbesar. Aksial: perpendek bentang atau tambah bracing. Lentur: perbesar penampang atau pindahkan beban"],
["UC joint lebih dari 1","Dinding kaki terlalu tipis di sambungan","Tebalkan joint can di kaki. Menebalkan brace biasanya tidak menolong sambungan"],
["Pile bergeser jauh di dasar laut","Tanah atas lunak dan pile kurang kaku","Perbesar diameter atau tebal pile bagian atas. Memperpanjang pile hampir tidak berpengaruh"],
["Faktor keamanan pile kurang","Tahanan selimut dan ujung tidak cukup","Perdalam pile atau perbesar diameternya. Cek juga gaya tarik dan air minimum"],
["UC pile lebih dari 1 di dekat dasar laut","Momen lentur besar di bagian atas pile","Tebalkan segmen atas saja, lalu samakan sacinp dan psiinp"],
["Jacket terlalu bergoyang","Rangka kurang kaku atau pile terlalu lentur","Lihat dulu berapa bagian yang berasal dari pile. Setelah itu baru tambah bracing"],
["Perpindahan satu joint sangat besar","Joint lepas atau release berlebihan","Cari joint yang tidak tersambung, lalu periksa member release"],
["Iterasi pile tidak konvergen","Beban melebihi kapasitas tanah, atau satuan kurva tanah salah","Periksa satuan kurva dan gaya kepala pile. Jangan hanya menambah jumlah iterasi"],
["Berkas hasil kosong atau berhenti","Ada error di masukan atau nama berkas salah","Cari error pertama di listing. Error berikutnya sering hanya akibatnya"],
["Semua UC sangat kecil","Ada beban atau kombinasi yang tidak ikut","Periksa daftar kombinasi dan jumlah gaya"],
["Punya teman tidak merah, punyamu merah","Berkas, versi program, daftar kombinasi, atau faktor izin berbeda","Bandingkan ukuran dan isi berkas masukan lebih dulu, baru hasilnya"]
];

const TANYA = [
["Apa bedanya operasi dan badai?","Operasi memakai lingkungan 1 tahunan dengan platform bekerja penuh. Badai memakai lingkungan 100 tahunan, beban hidup dikurangi, dan crane tidak bekerja. Struktur bajanya sama persis."],
["Kenapa harus dicek di air minimum juga?","Di air dangkal gaya apung lebih kecil, jadi beban ke pile bisa lebih besar. Posisi gelombang terhadap rangka juga berubah. Kondisi terburuk tidak selalu terjadi di air terdalam."],
["Apa itu UC?","Perbandingan tegangan yang terjadi dengan tegangan izin. Nilai 0,8 berarti 80% batas izin sudah terpakai. Di atas 1,0 berarti tidak memenuhi, tetapi belum tentu baja sudah leleh karena tegangan izin punya cadangan."],
["Faktor kontingensi itu faktor keamanan?","Bukan. Kontingensi menutup berat yang belum pasti, misalnya berat las atau perubahan alat. Faktor keamanan ada di tegangan izin dan kapasitas pile."],
["Kenapa tegangan izin badai boleh naik sepertiga?","Badai 100 tahunan jarang dan singkat, jadi API metode WSD mengizinkan cadangan yang lebih kecil. Pakai hanya bila soal atau kriteria desain mengizinkan."],
["Kenapa marine growth mengubah Cd dan Cm?","Tumbuhan laut menambah diameter dan membuat permukaan kasar. Permukaan kasar menaikkan Cd dan menurunkan Cm. Nilai API: halus 0,65 dan 1,6; kasar 1,05 dan 1,2."],
["Apa gunanya psiinp dan jcninp?","sacinp berisi struktur dan beban. psiinp berisi pile dan tanah. jcninp mengatur pemeriksaan sambungan. Ketiganya harus cocok nama grup, ukuran, dan kombinasinya."],
["Kenapa pile di dalam kaki tidak diberi gaya gelombang?","Gelombang mengenai kaki jacket, bukan pile di dalamnya. Kalau keduanya diberi gaya, beban gelombang dihitung dua kali."],
["Untuk apa wishbone?","Penghubung pendek antara pile dan kaki jacket. Fungsinya meneruskan gaya geser, sementara pile tetap bebas bergeser naik turun di dalam kaki."],
["Bagaimana cara tahu beban sudah benar?","Hitung jumlahnya dengan tangan. Kalau total peralatan 1.000 kN dengan faktor 1,15, load case itu di listing harus sekitar 1.150 kN."],
["Masih ada yang belum memenuhi, tetapi waktunya habis?","Tulis apa adanya: berapa nilainya, apa penyebabnya, sudah mencoba apa, dan usul perbaikannya. Itu lebih baik daripada menyembunyikannya, karena penguji bisa menemukannya di listing."]
];

const SIDANG = [
["Kenapa memilih X-brace?","Satu diagonal tertarik ketika yang lain tertekan, jadi rangka kuat dari dua arah. Persilangan di tengah juga memperpendek panjang tekuk. Kekurangannya: sambungan lebih banyak dan gaya gelombang bertambah."],
["Kalau satu bracing dilepas, apa yang terjadi?","Gayanya berpindah ke batang lain. Struktur redundan masih bisa berdiri, tetapi UC batang sekitarnya naik. Buktinya harus lewat analisis ulang."],
["Kenapa gaya seret dan inersia tidak dijumlahkan langsung?","Keduanya berbeda fase 90°. Saat kecepatan air terbesar, percepatannya nol."],
["Kenapa memakai teori gelombang itu?","Jawab dengan menunjukkan posisi H/gT² dan d/gT² pada grafik API, dengan periode yang sudah dikoreksi arus."],
["Kenapa memperpanjang pile tidak mengurangi pergeseran?","Pergeseran lateral ditentukan tanah beberapa diameter teratas dan kekakuan pile di sana. Bagian yang dalam hampir tidak bergerak, tetapi penting untuk menahan gaya aksial."],
["Apa arah dan kombinasi paling kritis?","Sebutkan nomor kombinasi, arah, kedalaman, lalu alasannya. Jangan hanya menyebut nilai UC terbesar."],
["Apa itu P-Delta?","Momen tambahan karena beban tegak bekerja pada struktur yang sudah bergeser. Makin besar pergeserannya, makin besar pengaruhnya."],
["Apa kelemahan desainmu?","Siapkan jawaban jujur: asumsi yang paling berpengaruh, batas yang tipis, dan apa yang akan diperbaiki lebih dulu."],
["Analisis apa lagi yang diperlukan sebelum dibangun?","Loadout, transportasi, lifting, pemasangan, on-bottom stability, pemancangan, fatigue, dan gempa."]
];

const CEK = [
["Data dan kriteria",["Semua angka punya sumber tabel","Data milik kelompok sendiri","Satuan seragam","Batas UC, faktor keamanan, dan perpindahan sudah ditulis"]],
["Model",["Tidak ada joint lepas","Penampang dan mutu baja benar","Faktor K dan release sudah diperiksa","Nama grup sama dengan laporan"]],
["Beban",["Jumlah gaya tiap load case cocok dengan hitungan tangan","Arus terbesar di permukaan","Angin ada di operasi dan badai","Berat rig tetap ada saat badai","Pile di dalam kaki tidak menerima gelombang","Korosi dan marine growth ada di zona yang benar"]],
["Kombinasi",["Satu kedalaman dan satu periode ulang per kombinasi","8 arah lengkap","Tegangan izin naik hanya di badai","Daftar kombinasi sama di sacinp dan jcninp"]],
["Pile dan joint",["Ukuran pile sama di sacinp dan psiinp","Kurva tanah sesuai diameter dan satuan","Joint utama ikut diperiksa"]],
["Hasil dan laporan",["Tidak ada error di listing","Iterasi pile konvergen","Perpindahan mudline, jacket, dan deck diperiksa","Semua tabel dari model akhir yang sama","Batas yang belum terpenuhi ditulis beserta sebabnya"]]
];

const KAMUS = [
["Air gap","Celah antara puncak gelombang dan dasar deck."],["AMOD","Kartu SACS untuk mengubah faktor tegangan izin per kombinasi."],["Anode","Logam yang dikorbankan supaya baja jacket tidak berkarat."],["Batter","Kemiringan kaki jacket, misalnya 1:10."],["Blockage","Pengurangan arus karena terhalang struktur."],["Boat landing","Tempat kapal merapat."],["Bracing","Batang pengaku antar kaki."],["Can","Bagian kaki yang ditebalkan di sambungan."],["Cd dan Cm","Koefisien seret dan inersia untuk gaya gelombang."],["Conductor","Pipa pelindung sumur dari deck sampai ke dalam tanah."],["Deck leg","Kaki deck yang duduk di atas jacket atau pile."],["Fixity","Arah gerak joint yang ditahan."],["Grup","Kumpulan member dengan penampang dan mutu yang sama."],["HAT dan LAT","Muka air pasang tertinggi dan surut terendah secara astronomis."],["In-place","Analisis saat struktur sudah berdiri di lokasi."],["Jacket","Rangka baja dari dasar laut sampai atas air."],["jcninp","Berkas masukan pemeriksaan sambungan."],["K","Faktor panjang tekuk."],["LCOMB","Kartu SACS untuk kombinasi beban."],["LCSEL","Kartu SACS untuk memilih kombinasi yang diperiksa."],["Listing","Berkas teks hasil analisis."],["Marine growth","Organisme laut yang menempel dan menambah diameter."],["MSL","Muka air laut rata-rata."],["Mudline","Permukaan dasar laut."],["Mudmat","Pelat penahan jacket sebelum pile dipancang."],["Offset","Pergeseran ujung member dari titik joint."],["P-Delta","Momen tambahan karena struktur bergeser."],["P-Y, T-Z, Q-Z","Kurva tahanan tanah ke samping, sepanjang selimut, dan di ujung pile."],["Pile","Tiang baja yang meneruskan beban ke tanah."],["psiinp","Berkas masukan pile dan tanah."],["psilst","Berkas hasil analisis dengan pile dan tanah."],["Redundansi","Kemampuan struktur mencari jalur lain ketika satu batang gagal."],["Release","Melepas tahanan gaya atau momen di ujung member."],["Riser","Pipa produksi yang naik dari dasar laut."],["sacinp","Berkas masukan utama SACS."],["Seastate","Modul SACS yang membuat beban gelombang, arus, angin, dan berat."],["Splash zone","Daerah yang bergantian basah dan kering, paling mudah berkarat."],["Storm surge","Kenaikan muka air karena badai."],["Subsidence","Penurunan dasar laut karena reservoir dikuras."],["UC","Unity check: tegangan yang terjadi dibagi tegangan izin."],["Wishbone","Penghubung pile dan kaki jacket yang meneruskan geser."],["Working point","Titik acuan pertemuan kaki jacket dan deck."],["WSD","Metode desain berbasis tegangan izin."]
];

const BAGIAN = {
 deck:["Deck","Lantai kerja untuk peralatan, sumur, dan crane. Bebannya turun lewat kaki deck."],
 kaki:["Kaki jacket","Pipa besar yang miring. Pile dipancang di dalamnya."],
 brace:["Bracing","Membuat rangka kaku dan membagi gaya samping. Di gambar ini bentuknya X."],
 datar:["Rangka horizontal","Mengikat kaki di beberapa elevasi dan menahan konduktor."],
 pile:["Pile","Meneruskan semua beban ke tanah. Tanah atas menentukan pergeseran, tanah dalam menentukan kapasitas."],
 konduktor:["Konduktor","Pipa sumur. Menambah gaya gelombang, tetapi tidak menopang deck."],
 mudmat:["Mudmat","Menahan jacket di dasar laut selama pile belum terpasang."],
 landing:["Boat landing","Tempat kapal merapat, dipasang di sekitar muka air."],
 splash:["Splash zone","Daerah basah dan kering bergantian. Tebal baja di sini dikurangi untuk korosi."]
};
