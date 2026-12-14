# S06E01 — Kiper Sudah Benar Arah. Kok Masih Gol?

**Channel** Maksudnya Gimana Sih  
**Durasi target** 40,0 detik · 1.200 frame pada 30 fps · 1080 × 1920  
**Karakter** Dua stickman vektor orisinal dengan siluet berisi. Kiper memakai sarung tangan biru. Penendang memakai kaus jingga.  
**Format cerita** Satu penalti diputar ulang. Hasilnya berubah karena waktu gerak kiper.

## Cerita dan penekanan dari referensi

Kiper melompat ke sudut yang tepat. Tangannya menutup di udara kosong dan jaring tersentak. Cerita mundur ke langkah penendang sebelum kaki menyentuh bola. Pada percobaan berikutnya, kiper membaca langkah itu dan menjangkau sudut yang sama lebih awal. Kamera mengulang sudut ketika bola menembus jangkauannya pada pembuka. Kali ini bola membelok keluar setelah mengenai sarung tangan dan jaring tetap diam. **Potong video saat hasilnya terbaca.**

| Di video referensi | Penerapan pada S06E01 |
|---|---|
| Sekitar 0–2 detik, karakter sedang menggergaji rel dan kereta sudah terlihat. | Buka saat kiper dan bola sedang menuju titik yang sama. Biarkan penonton melihat kegagalannya sebelum ia menjelaskan apa pun. |
| Sekitar detik 44, kamera mendekat ke celah rel dan kertas sehingga detail penyebabnya terlihat. | Potong dari lapangan ke detail sepatu tumpu yang menapak. Pakai potongan itu lagi sebelum tepisan supaya petunjuknya terbayar. |
| Sekitar 61–65 detik, kereta mendekat dan video menutup dengan akibat yang terlihat. | Ikuti tendangan terakhir ke gawang. Perlihatkan kontak bola dengan sarung tangan dan hasilnya dengan gambar yang menggemakan pembuka. Jatuhkan potongan akhir pada akibat itu. |

Pada screenshot sekitar detik 9, figur memenuhi layar dan jaring tampak sebagai kisi putih yang dominan. Ubah SH04 menjadi **medium-wide tiga perempat**, dengan badan kiper utuh, garis gawang, dan penendang di kejauhan dalam komposisi yang sama. Saat kalimat khas terdengar, kiper sambil bangkit, membersihkan lutut, lalu kembali mengambil posisi. Penonton tetap mengikuti kejadian di lapangan sepanjang kalimat.

## Bentuk karakter vektor

Gunakan kepala bulat berisi kira-kira **sepertiga tinggi karakter saat berdiri** sebagai titik awal. Pada tampak tiga perempat, bentuk pipi, telinga, dan letak mata menunjukkan arah muka. Gunakan torso berbentuk kaus dengan bahu, pinggang, dan celana pendek yang terbaca. Lengan dan kaki memakai bidang meruncing dengan bervolume, siku dan lutut yang bisa ditekuk, serta telapak sepatu yang mengarah ke depan. Warna tetap biru untuk kiper dan jingga untuk penendang. Cukup satu bidang bayangan lembut untuk memberikan volume pada tiap bentuk utama.

- Siapkan kepala dan badan untuk tampak depan, tiga perempat, dan samping. Saat kamera berpindah, pilih tampak yang sesuai; simpan arah hadap karakter dalam koordinat lapangan. Gunakan pivot terpisah pada leher, bahu, siku, pinggul, lutut, pergelangan kaki, dan sarung tangan.
- IK kaki atau penahanan posisi kontak menjaga telapak diam di lapangan saat orangnya masih bertumpu. Animasikan pergeseran pinggul dan badan terlebih dahulu, lalu anggota tubuh mengikuti. Pakai lintasan melengkung untuk ayunan kaki dan lompatan, dengan bantalan gerak saat mendarat.
- Lapangan tetap berperspektif, dengan rumput, garis putih, dan gawang sebagai patokan kedalaman. Tempelkan bayangan setiap tokoh ke permukaan lapangan pada posisi dunia yang sama dengan kaki.
- `S06E01_Referensi_Vector.svg` memperlihatkan dua pose desain dan volume anggota tubuh. `S06E01_Uji_Gerak_Vector.mp4` memperlihatkan contoh ancang-ancang, kontak, serta dorongan dan tepisan. Keduanya acuan bentuk dan gerak. Proyeksi dan skala rig final tetap mengikuti kamera komposisi Remotion.

## Tata letak yang wajib terbaca

| Elemen | Posisi dan arahan |
|---|---|
| Gawang | Tiang dan mistar berada pada bidang garis gawang. Jaring memanjang ke belakang garis, di luar lapangan. |
| Kiper | Mulai di tengah garis gawang menghadap titik penalti. Kaki bergerak menyamping sepanjang garis dan jangkauan sarung tangan menuju sisi lapangan. Pada kontak tendangan, sebagian dari setidaknya satu kaki masih menyentuh, sejajar dengan, atau berada di belakang garis. |
| Bola dan penendang | Bola berada 11 meter di sisi lapangan. Penendang memulai ancang-ancang lebih jauh dari gawang. Sepatu kiri menjadi kaki tumpu dan sepatu kanan menendang. |
| Arah bola | Sasaran adalah sudut bawah di sisi kanan **dari POV kiper**. Di gambar yang menghadap gawang dari tengah lapangan, sudut itu dapat muncul di kiri layar. Tampilkan tiang yang sama sebagai penanda dan gunakan ungkapan “sudut yang sama” dalam VO. |
| Kamera pembuka | Tempatkan kamera rendah tiga perempat di **sisi lapangan**, agak menyamping dari gawang. Tiang dekat, kaki kiper, garis putih, dan sebagian kedalaman jaring terlihat sekaligus. Dari frame pertama, penonton harus bisa melihat bahwa kiper menghadapi penendang dari garis gawang. |
| POV kiper | Tempatkan lensa setinggi mata stickman yang sedikit merunduk di garis. Kamera melihat keluar ke lapangan. Ujung sarung tangan terlihat di bawah bingkai dan penendang mengisi bagian tengah. |
| Gambar pembanding | Gunakan kamera yang sama pada kegagalan dan keberhasilan. Pertahankan posisi tiang, garis gawang, ukuran bola, dan area jaring yang bergerak pada pembuka. |

**Patokan jika digambar dengan koordinat dunia** — Jadikan garis gawang (y=0), lapangan (y>0), dan jaring (y<0). Titik penalti ada di (y=11) meter. Kaki kiper mulai di tengah pada (y=0). Proyeksikan garis, tiang, kaki, bayangan di tanah, dan pusat bola dengan kamera yang sama. Pada gambar, bayangan kiper harus menempel tepat pada posisi pijak. Kedalaman ditentukan oleh posisi di lapangan dan perspektif, sehingga karakter dapat digambar di depan jaring tanpa terlihat berdiri di sisi belakang gawang.

## Storyboard dan perubahan kamera

| Shot | Waktu | Sudut, gerak kamera, dan aksi | VO Nina |
|---|---|---|---|
| **SH01** | 00:00–00:02,5 | **Sudut rendah tiga perempat dari sisi lapangan.** Mulai di tengah lompatan. Bola menyusur menuju sudut bawah. Kamera mengikuti sedikit ke arah tiang tanpa kehilangan garis gawang dan tangan kiper. | “Lompatnya udah ke sudut yang benar.” |
| **SH02** | 00:02,5–00:05 | **Sudut yang sama, potong sedikit lebih dekat.** Sarung tangan menutup di titik yang sudah dilewati bola. Jaring tersentak di belakangnya. Kiper melirik ke sana. | “Kok bolanya masih masuk?” |
| **SH03** | 00:05–00:06,5 | **Medium-wide dari sisi lapangan.** Potong saat bola mengendurkan jaring. Cocokkan posisi melingkar bola lewat match cut ke bola diam di titik penalti. Kiper bersiap lagi di kejauhan. | “Coba lihat lagi.” |
| **SH04** | 00:06,5–00:10 | **Medium-wide tiga perempat, badan kiper utuh.** Dari sisi lapangan, kamera bergeser halus. Kiper bangkit, menepuk lutut, lalu menghadap penendang. Jaring tampil tipis di belakang dan garis gawang tetap terlihat. | “Maksudnya gimana sih, mari kita bahas.” |
| **SH05** | 00:10–00:13,5 | **POV kiper di garis.** Sarung tangan tampak di bawah. Penendang memendekkan langkah terakhir. Kamera ikut merendah saat kiper menekuk lutut. | “Dari sini, coba lihat langkah terakhirnya.” |
| **SH06** | 00:13,5–00:16 | **Close-up rendah setinggi sepatu.** Sepatu kiri menapak di samping bola. Sepatu kanan masih di belakang. Tahan gambar cukup lama agar perpindahan berat badan terbaca. | “Lihat kaki yang menapak.” |
| **SH07** | 00:16–00:19,5 | **Medium dari samping penendang.** Sambungkan posisi sepatu dari SH06, lalu tunjukkan pergeseran berat tubuh dan ayunan. Arah ancang-ancang serta kaki tumpu memberi petunjuk untuk contoh ini. | “Arahnya bisa kasih petunjuk ke mana bola bakal pergi.” |
| **SH08** | 00:19,5–00:23,5 | **Wide samping.** Tampilkan titik penalti dan garis gawang dalam satu frame. Perlihatkan contoh lintasan 11 meter dengan tempo cepat, lalu tahan sebentar pada jarak dan waktunya. | “Dari sebelas meter, bola cepat bisa sampai dalam setengah detik.” |
| **SH09** | 00:23,5–00:27,5 | **Kamera pembuka.** Putar ulang versi kebobolan. Bola bergerak dulu, kiper baru mendorong badannya. Sorot sesaat ruang kosong antara bola dan sarung tangan, lalu jaring menerima bola. | “Begitu bola lewat, tangannya baru sampai.” |
| **SH10** | 00:27,5–00:32,5 | **Close-up sepatu lalu medium samping kiper.** Ulangi bunyi atau gestur sepatu kiri yang menapak. Potong ke lutut kiper yang sudah mendorong tubuhnya ke sudut saat kaki tendang masih mengayun. | “Sekarang, dia mulai bergerak begitu membaca langkah terakhir.” |
| **SH11** | 00:32,5–00:36,5 | **Frame pembuka, tinggi kamera dan posisi tiang identik.** Bola menuju sudut bawah yang sama. Sisakan jeda pendek setelah VO. Kamera mengikuti bola sampai nyaris bertemu ujung sarung tangan. | “Bolanya menuju sudut yang sama.” |
| **SH12** | 00:36,5–00:40 | **Tetap di sudut pembuka.** Ujung sarung tangan menyentuh bola di depan garis. Bola langsung berbelok melewati sisi luar tiang dan menyapu rumput. Jaring tetap diam. Sisakan beberapa frame setelah arah keluar terbaca, lalu hard cut. Akhiri di gambar lapangan. | “Kali ini, tangannya sampai duluan.” |

## Kontinuitas pose dan audit setiap adegan

Simpan satu koordinat dunia untuk posisi bola, arah hadap penendang, garis gawang, dan sudut sasaran. Gunakan sumbu **y positif** dari garis gawang menuju titik penalti; saat menendang, arah tubuh dan ancang-ancang utama penendang menuju **y menurun**, ke arah gawang. Kiper menghadap **y positif**. Perpindahan kiper ke sudut dimulai lateral di sumbu lebar gawang. Arah kiri dan kanan di layar boleh berubah ketika sudut kamera berubah; sudut sasaran di dunia tetap sama.

Di shot detail pada screenshot sekitar detik 17–18, bingkai **lutut, dua sepatu, bola, dan titik penalti** saja. Komposisi yang sengaja ketat membuat telapak yang menapak terbaca dan menjaga kepala yang kepotong keluar dari bingkai. Untuk gambar medium atau lebar, pastikan kepala utuh dengan ruang di atas.

| Shot | Pemeriksaan sebelum dipakai |
|---|---|
| SH01 | Letakkan kiper dan bola menuju sudut dunia yang sama. Masuk di tengah gerak ke arah sasaran dan beri siluet tangan yang terbaca di depan garis. |
| SH02 | Sambung pose SH01 tanpa loncatan posisi. Bola lewat di depan sarung tangan dahulu, lalu jaring mulai bergerak ketika bola menyentuhnya. Mata menyusul bola. |
| SH03 | Potong dari bola di jaring ke bola diam di titik putih. Posisi kedua tokoh kembali ke keadaan sebelum tendangan. |
| SH04 | Kepala utuh dan kedua kaki terlihat. Kiper bangkit dari lutut yang tertekuk, menapak, memindahkan berat badan, lalu menghadap penendang. |
| SH05 | Kamera POV menghadap keluar dari garis. Penendang bertambah besar secara wajar saat mendekati bola. Bahu, pinggul, dan langkah mengarah ke gawang. |
| SH06 | Pada detail sebelum kontak, sepatu kiri sudah menapak di samping bola. Sepatu kanan masih di belakang. Bola tetap diam, kedua telapak terpisah jelas. |
| SH07 | Mulai dari pose terakhir SH06. Tungkai kanan berayun dari pinggul melalui lutut; kaki kiri tetap bertumpu. Tubuh condong dan lengan membuka sedikit sebagai penyeimbang. |
| SH08 | Sepatu kanan menyentuh bola pada frame kontak yang sama dengan onset gerakan bola. Lintasan tetap rendah dan menuju sudut gawang yang sama. Perlihatkan garis gawang dengan jelas. |
| SH09 | Kiper memindahkan berat badan setelah tendangan. Tangan tiba sesudah bola melintas. Ulang reaksi jaring dari pembuka. |
| SH10 | Gunakan langkah penendang yang sama. Ubah timing kiper: turun, dorong dari kaki sisi jauh, badan mendahului tangan, lalu raih bola. Pertahankan posisi kaki yang sah di garis saat kontak penendang. |
| SH11 | Pakai kamera pembuka, pose awal konsisten, dan lintasan bola yang sama hingga titik intersepsi. Lompatan bergerak dalam busur rendah; tangan terbuka mendekati bola. |
| SH12 | Bola berubah arah hanya setelah menyentuh sarung tangan di sisi lapangan. Lanjutkan gerak badan ke pendaratan bersisi dan tahan hasil tepisan beberapa frame. Akhiri pada aksi. |

### Timing untuk animasi slide-by-slide

Gunakan frame 0 sebagai momen kaki kanan bertemu bola. Tabel ini titik awal animasi pada 30 fps. Sesuaikan frame dengan model proyeksi dan ubah timing kedua putaran lewat kiper, sementara tendangan asli tetap identik.

| Frame relatif | Penendang | Kiper pada versi tepisan |
|---|---|---|
| −20 sampai −9 | Ambil langkah terakhir ke arah gawang; kaki kanan mulai ditarik ke belakang. | Lutut lentur dan pandangan mengikuti bola. |
| −8 sampai −1 | Kaki kiri menapak di samping bola. Berat pindah ke kaki kiri dan terkunci sampai lewat kontak; kaki kanan berayun melalui lutut. | Pinggul mulai turun dan bergeser. Sebagian dari setidaknya satu kaki tetap menyentuh, sejajar dengan, atau berada di belakang garis saat bola ditendang. |
| 0 | Area sepatu kanan bertemu sisi bola; bola mulai bergerak dari titik yang sama. | Dorongan lateral terbaca dari kaki ke pinggul lalu bahu. |
| +1 sampai +13 | Kaki kanan meneruskan ayunan, pinggul mengikuti, dan kedua tangan menyeimbangkan badan. | Kiper meluncur dan membuka tangan menuju titik intersepsi. Contoh: sentuhan di +13 sebelum bola melintasi garis. |
| Setelah sentuhan | Penendang menyelesaikan gerak dan melihat hasil. | Bola keluar ke samping; kiper menurunkan bahu dan mendarat. Setelah lintasan keluar terbaca, potong langsung. |

**Batas ending** — Episode selesai pada akibat tepisan. Akhiri VO pada “Kali ini, tangannya sampai duluan.” Pakai aksi dan reaksi lapangan sampai frame terakhir.

## Naskah VO siap salin

> Lompatnya udah ke sudut yang benar.  
> Kok bolanya masih masuk?  
> Coba lihat lagi.  
> Maksudnya gimana sih, mari kita bahas.  
> Dari sini, coba lihat langkah terakhirnya.  
> Lihat kaki yang menapak.  
> Arahnya bisa kasih petunjuk ke mana bola bakal pergi.  
> Dari sebelas meter, bola cepat bisa sampai dalam setengah detik.  
> Begitu bola lewat, tangannya baru sampai.  
> Sekarang, dia mulai bergerak begitu membaca langkah terakhir.  
> Bolanya menuju sudut yang sama.  
> Kali ini, tangannya sampai duluan.

Gunakan ArboTTS Nina sebagai narator. Regenerasi audio untuk dialog yang berubah dan sinkronkan subtitle dari hasil WAV. Akhiri VO pada “duluan” dan beri waktu agar hasil tepisan terbaca. Durasi 40 detik adalah target storyboard. Sesuaikan jeda dengan VO final.

## Prompt siap tempel ke Antigravity

> Revisi komposisi Remotion S06E01 yang sudah ada. Pakai storyboard revisi, referensi SVG, dan video uji gerak. Buat rig dua stickman vektor yang lebih berisi: kepala bulat besar dengan pipi, torso kaus yang jelas, anggota tubuh dengan volume, lutut dan siku berengsel, sepatu berarah, dan sarung tangan kiper. Gunakan aset yang tersedia dan tetap pertahankan format vertikal serta season s06.
>
> Sebelum menerapkan ke seluruh episode, render dahulu dua rentang: SH06–SH08 untuk kontak tendangan dan SH10–SH12 untuk tepisan. Buat satu peta koordinat lapangan dan satu posisi dunia untuk titik penalti, garis gawang, juga sudut sasaran. Setel arah hadap posisi dunia secara terpisah dari sudut kamera. Penendang berlari dan menendang mengarah ke gawang, kaki kiri menapak, kaki kanan mengayun dan menyentuh bola. Kiper melihat penendang, mendorong dari kaki yang berlawanan dengan arah tepisan, meraih bola sebelum garis, lalu mendarat. Gunakan pose kunci pada sendi, kunci telapak selama fase tumpuan, bedakan kaki depan dan belakang, dan gunakan kurva gerak tanpa overshoot pada kontak.
>
> Periksa dua proof secara frame-by-frame untuk arah muka, kaki yang menapak, kontinuitas antarshot, kontak bola-sepatu, dan perubahan arah bola setelah kontak sarung tangan. Terapkan pemeriksaan per shot dari dokumen. Satukan kembali seluruh episode dan sinkronkan gambar dengan VO yang sudah ada. Ending tetap pada hasil tepisan dan langsung hard cut; pertahankan VO terakhir, hapus seluruh CTA dan teaser. Verifikasi durasi komposisi dan sebutkan file yang diubah.

## Judul unggah

**Kiper Sudah Benar Arah. Kok Masih Gol?**

## Rujukan

- [The IFAB — Posisi kiper pada tendangan penalti](https://www.theifab.com/laws/latest/the-penalty-kick/)
- [Goalkeeping in the soccer penalty kick — contoh waktu tempuh bola](https://link.springer.com/article/10.1007/s12662-018-0506-3)
- [The Interplay of Goalkeepers and Penalty Takers Affects Their Chances of Success — petunjuk gerak dan waktu keputusan](https://pmc.ncbi.nlm.nih.gov/articles/PMC7985061/)
