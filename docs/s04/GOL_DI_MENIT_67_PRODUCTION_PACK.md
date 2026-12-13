# LALISYA SEASON 4 — “GOL DI MENIT 67” (Paket Produksi 5 Episode)

**Format Target**: Vertikal `9:16` (`1080 × 1920`, `30 FPS`), ±`36 detik` per episode (`1080` frame).  
**Gaya Visual**: 2D cel-shaded Chibi (konsisten dengan Lalisya `S02`–`S03`).  
**Mood**: Misterius & hening di awal → hangat & penuh rasa ingin tahu.

---

## 1. Ringkasan Aset yang Tersedia & Aset yang Perlu Dibuat

### A. Aset Tersedia di Workspace (Siap Pakai)
- **Karakter Utama Lalisya**: [ChibiCharacters.tsx](file:///c:/first-video/src/shared/chibi/ChibiCharacters.tsx), [ChibiHair.tsx](file:///c:/first-video/src/shared/chibi/ChibiHair.tsx), [ChibiHands.tsx](file:///c:/first-video/src/shared/chibi/ChibiHands.tsx) (wajah, bob cokelat + jepit kuning, palet `#FBD8BF` / `#1D63C9`, ekspresi, lip-sync, 5-jari).
- **Kamera & Subtitle**: [CameraRig.tsx](file:///c:/first-video/src/shared/scenes/CameraRig.tsx), pola subtitle 2-baris area aman di [EpisodeStage.tsx](file:///c:/first-video/src/shared/scenes/EpisodeStage.tsx).
- **Suara Narasi & Dialog**: ArboTTS Nina FP32 lokal via [local-tts.py](file:///c:/first-video/scripts/local-tts.py) (`.venv`).
- **SFX Dasar**: `public/assets/audio/sfx/` (`impact.wav`, `whoosh.wav`, `riser.wav`, `interface.wav`).

### B. Aset yang Perlu Dibuat (**Aset Dibutuhkan**)
| Kategori | Nama Aset | Status | Catatan |
| :--- | :--- | :--- | :--- |
| **Karakter** | **Aru (Siluet Anak)** | **Aset dibutuhkan** | Siluet gelap lembut (bukan monster), postur ragu-ragu & penasaran, mata/ekspresi minimal atau tanpa taring/cakar; varian **bersepatu** mulai E04. *(Tangan bayangan sementara dibuat di animatic E01)*. |
| **Karakter** | **Pemain Fiktif (Tim Bintang Timur vs Tim Lembah Biru) & Kiper** | **Aset dibutuhkan** | Seragam fiktif (merah-emas vs biru-putih), pose aksi membeku (tendangan, kiper menjangkau bola, bek). |
| **Karakter** | **Penonton Tribun** | **Aset dibutuhkan** | Siluet/karakter tribun statis saat `67:00`, animasi sorak saat `67:01`. |
| **Latar** | **Lapangan Sepak Bola & Dinding Pembatas** | **Aset dibutuhkan** | Rumput cel-shaded, garis kapur putih (dengan celah yang bisa dihapus/digambar ulang), gawang kiri & kanan, dinding batu/plester di belakang gawang kanan, papan skor `67:00`/`67:01`, lampu sorot putar, bangku kecil + daftar pemain. *(Versi animatic E01 sudah dibuat di `S04E01Animatic.tsx`)*. |
| **Properti** | **Bola Sepak, Sepatu Bola Berdebu, Kerikil, Celah Kapur, Daftar Pemain** | **Aset dibutuhkan** | Bola fiktif klasik, sepasang sepatu tua berdebu bertali, kerikil kecil, papan daftar pemain dengan kotak kosong `A-R-U`. |
| **Audio SFX** | **Stadion Terputus, Ketukan Kering Aru, Gesek Kapur, Langkah Sepatu, Kerikil, Tendangan & Jaring** | **Aset dibutuhkan** | Versi prototipe lokal untuk E01 disiapkan di `public/assets/audio/sfx/s04/` untuk animatic. |

---

## 2. Panduan Kontinuitas Karakter, Properti & Peta Lapangan

### A. Peta Lapangan Terkunci (Tampak Atas, Koordinat Referensi `X: 0..1080`, `Y: Lapangan`)
```text
[DINDING BELAKANG & BAYANGAN GAWANG]  (Sisi Timur / Kanan Layar, X ≈ 920)
   ├── Lampu Sorot Putar (Tiang Timur-Utara, X=840, Y=420)
   ├── Papan Skor Utama "67:00" (Atas Timur, X=760, Y=260)
   ├── Ruang Balik Dinding (E03-E04): Bangku Kecil + Sepatu Berdebu + Papan Daftar Pemain (A-R-U)
   └── GAWANG KANAN / TIMUR (Fisik: E01, hilang E02-E04s3, kembali E04s4-E05)
        ▲  Bola membeku sejengkal (≈15cm) di depan garis gol Timur
        │  Kiper membeku (ujung sarung tangan nyaris menyentuh bola)
────────┼───────────────────────────────────────────────────────── Garis Kapur Sisi Bawah (Selatan)
        │  [CELAH KAPUR]: E02 = selebar telapak tangan | E04-E05 = selebar badan Aru
        │  [LUAR GARIS]: Posisi awal Aru (siluet bersembunyi, E01-E03)
[GAWANG KIRI / BARAT] (X ≈ 140 — Tujuan gol E05 saat Aru berlari ke ujung berlawanan)
```

### B. Aturan Dunia & Kontinuitas Ketat
1. **Pembekuan `67:00`**: Saat papan waktu menyentuh `67:00`, bola, kiper, pemain lain, dan penonton membeku total (pose, seragam, arah cahaya tetap). Hanya **Lalisya** dan **Aru** yang bisa bergerak serta memindahkan benda yang disentuh.
2. **Lebar Celah Kapur**:
   - **E02**: Lalisya menghapus kapur selebar **telapak tangan** → hanya tangan Aru yang bisa masuk.
   - **E04**: Lalisya memperlebar celah selebar **badan Aru** → Aru bisa melangkah masuk.
   - **E05 (Penutup)**: Lalisya & Aru menyisakan **satu celah kecil** bersama saat menggambar garis esok harinya.
3. **Hilang & Kembalinya Gawang Timur**:
   - **E01**: Gawang fisik ada.
   - **E02 (`24s`)**: Setelah Aru menunjuk posisi kiper, gawang fisik **hilang**, menyisakan **siluet bayangan gawang di dinding** sebagai pintu.
   - **E04 (`25–31s`)**: Setelah Aru melangkah masuk melewati celah kapur, gawang fisik **muncul kembali** di posisi semula.
4. **Identitas & Sepatu Aru**:
   - E01–E03: Aru tampil sebagai siluet lembut tanpa nama; gerakan ragu-ragu & penasaran.
   - E03 akhir → E04 awal: Aru menyentuh lalu memakai sepatu bola berdebu → **bunyi langkah sepatu** menjadi ciri audio baru.
   - **Nama “Aru” baru terungkap di E04** saat ia mengisi kotak kosong `A - R - U` di balik papan skor dan Lalisya membacanya pelan.
5. **Arah Gerak & Posisi Awal–Akhir Antarepisode**:
   - **E01 Akhir → E02 Awal**: Lalisya menghadap ke tepi garis kapur bawah-kanan, menoleh ke arah ketukan ke-3 & bola bergetar. E02 langsung membuka dengan close-up sepatu Lalisya menggesek garis kapur di titik yang sama.
   - **E02 Akhir → E03 Awal**: Lalisya menghadap dinding tempat bayangan gawang menempel. E03 membuka dengan Lalisya melempar kerikil ke bayangan gawang itu.
   - **E03 Akhir → E04 Awal**: Tangan Aru menyentuh tali sepatu berdebu di bangku balik dinding. E04 membuka dengan sepatu itu menginjak tanah & bunyi langkah pertama.
   - **E04 Akhir → E05 Awal**: Bola diroketkan dari posisi beku Timur mengarah ke kiri-bawah menuju Aru di depan gawang Timur. E05 membuka dengan sudut & arah bola yang sama persis (`kanan → kiri`), Aru menahan/menepis bola, memantul ke Lalisya, lalu Lalisya mengoper ke ruang kosong sisi Barat (kiri) agar Aru berlari ke ujung berlawanan dan mencetak gol `67:00 → 67:01`.

---

## 3. Storyboard Lima Episode (`S04E01`–`S04E05`)

### EPISODE 1 — GOL YANG NGGAK PERNAH MASUK (`36s`)
| Timecode | Framing | Aksi | Ekspresi | Dialog | Efek Suara | Catatan Transisi |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `00:00–00:03` | Follow ECU → Cutaway Papan Skor | Kamera mengikuti bola dari belakang melesat ke gawang Timur; bola membeku sejengkal dari garis gol; cut ke papan skor `67:00`. | — *(bola & kiper membeku)* | — | Sorakan stadion ramai → **terputus mendadak** tepat saat `67:00`. | Hard cut tepat pada hentian sorakan. Muncul mini title `Lalisya • S04E01` di pojok aman setelah `00:03`. |
| `00:03–00:10` | MCU Lalisya → Insert Kiper | Mata Lalisya mengikuti arah bola; kamera geser memperlihatkan kiper membeku, ujung sarung tangan nyaris menyentuh bola. | Heran, mata membesar (`curious`/`surprised`) | *“Kok bolanya berhenti?”* | Hening atmosfer tipis (`room tone` lapangan). | Dissolve/pan cepat ke shot lebar lapangan. |
| `00:10–00:22` | Wide Shot (Hold 12s) | Lalisya berjalan pelan melewati pemain & penonton yang membeku total. Penonton diberi ruang mencari apa yang masih bergerak. | Waspada, penasaran | — | Langkah kaki pelan Lalisya di rumput; hening sebelum ketukan. | Tahan 1 detik hening penuh di `00:21–00:22`. |
| `00:22–00:31` | Low Corner Close-Up → MS Lalisya | Dari luar garis kapur sudut bawah kanan, tangan bayangan kecil muncul. Dua ketukan pendek dengan jeda. Lalisya menoleh ke arah bunyi. | Terkejut lembut → penasaran | — | **2× ketukan kering pendek** (`tok... tok`). | Cut cepat pada ketukan ketiga. |
| `00:31–00:36` | ECU Bola | Ketukan ketiga terdengar; potong ke bola yang bergetar halus di tempat. Tahan 1 ketukan (`beat`) sebelum cut. | — | — | **Ketukan ke-3** + dengung getar bola halus. | Hard cut ke E02 (sepatu Lalisya di garis kapur). |

### EPISODE 2 — PEMAIN YANG CUMA BAYANGAN (`36s`)
| Timecode | Framing | Aksi | Ekspresi | Dialog | Efek Suara | Catatan Transisi |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `00:00–00:03` | ECU Sepatu & Garis Kapur | Sepatu Lalisya menggesek garis kapur selebar telapak tangan; tangan bayangan menyelinap masuk lewat celah itu. | — | — | Gesekan kapur + taburan debu kapur. | Lanjut mulus ke reaksi Lalisya. |
| `00:03–00:12` | Medium Two-Shot (Low) | Lalisya mundur sedikit lalu berjongkok sejajar tangan bayangan itu. | Hangat, penasaran | *“Kamu mau masuk?”* | Hening lembut; desah angin pelan. | Cut ke tanah di antara mereka. |
| `00:12–00:24` | Top-Down / High Angle | Aru (tangan bayangan) menggambar peta lapangan di tanah: dua kotak gawang, lalu menunjuk satu titik di depan gawang dekat Lalisya (posisi kiper). | Ragu-ragu → serius | — | Goresan ranting/jari di tanah. | Pan mengikuti arah telunjuk jari. |
| `00:24–00:32` | Medium-Wide ke Gawang Timur | Kamera mengikuti arah telunjuk; gawang fisik lenyap dari frame, hanya siluet bayangan gawang yang menempel di dinding belakang. | Terperangah (`surprised`) | — | Bunyi *whoosh* halus saat gawang lenyap. | Cut mendekat ke dinding. |
| `00:32–00:36` | MS → CU Reaksi Lalisya | Lalisya berjalan mendekati dinding; bayangan gawang mengeluarkan ketukan yang sama dari balik dinding. | Terkejut penuh tanya | — | **Ketukan kering sama** bergema tipis dari balik dinding. | Cut tepat pada tatapan Lalisya ke dinding (lanjut E03). |

### EPISODE 3 — GAWANG DI DINDING (`36s`)
| Timecode | Framing | Aksi | Ekspresi | Dialog | Efek Suara | Catatan Transisi |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `00:00–00:03` | MS ke Dinding | Lalisya melempar kerikil kecil; kerikil menembus bayangan gawang di dinding seolah menembus tirai. | Penasaran | — | Lemparan pelan → bunyi kerikil jatuh di balik dinding. | Pan ke tiang lampu lapangan. |
| `00:03–00:12` | Wide / Medium (Single Shot Sebab-Akibat) | Lalisya menggeser lampu lapangan yang bisa diputar; saat arah sorot bergeser sedikit, bayangan gawang di dinding ikut turun. | Fokus, mulai paham | — | Decit mekanik tiang lampu berputar. | Lanjut dalam shot yang sama saat ia memutar lebih jauh. |
| `00:12–00:24` | Wide Shot | Lalisya memutar lampu lebih jauh sampai bayangan turun menyambung ke tanah, membuka lorong kecil antara dinding dan garis lapangan. | Takjub (`happy`/`curious`) | — | Decit lampu → bunyi ruang terbuka pelan. | Cut ke POV Lalisya melongok lorong. |
| `00:24–00:32` | POV Lalisya | Tampak bagian belakang papan skor lama dan sebuah bangku kecil; siluet Aru mendekat perlahan dari luar garis. | Siluet Aru ragu-ragu | — | Langkah kaki sangat pelan/sunyi. | Cut ke close-up bangku. |
| `00:32–00:36` | ECU Bangku & Sepatu | Sepatu bola berdebu di atas bangku; tangan bayangan Aru masuk perlahan dan menyentuh tali sepatunya. | — | — | Gesekan kain & debu tipis. | Hard cut sebelum sepatu diangkat (lanjut E04). |

### EPISODE 4 — NAMA YANG BELUM DITULIS (`36s`)
| Timecode | Framing | Aksi | Ekspresi | Dialog | Efek Suara | Catatan Transisi |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `00:00–00:03` | ECU Tanah → Tilt Up | Sepatu berdebu menyentuh tanah; kamera tilt naik memperlihatkan bayangan Aru kini memakai sepatu itu. | Ragu → mulai percaya diri | — | **1 langkah sepatu yang jelas** (`tap!` di tanah keras). | Pan ke balik papan skor. |
| `00:03–00:14` | Insert Papan Daftar → MCU Lalisya | Aru menunjuk daftar pemain di balik papan skor; ada satu kotak kosong; muncul huruf **A–R–U** saat ia mengisinya. | Hangat, tersenyum | *“Aru.”* *(pelan)* | Goresan kapur/spidol menuliskan `A-R-U`. | Cut ke tepi lapangan. |
| `00:14–00:25` | Medium Two-Shot | Lalisya mengajak Aru ke tepi lapangan, lalu menggambar ulang garis kapur di sekitar celah menjadi selebar badan Aru. | Ramah, menyemangati | — | Gesekan kapur tegas + debu kapur. | Cut ke close-up celah & sepatu. |
| `00:25–00:31` | ECU Sepatu → Wide Lapangan | Sepatu Aru melangkah melewati celah kapur; cut ke shot lebar saat gawang fisik Timur muncul kembali di posisi semula. | Siap | — | Langkah sepatu mantap + *whoosh* gawang muncul. | Cut ke bola beku yang mulai bergerak. |
| `00:31–00:36` | Dynamic Action Shot | Bola melesat dari posisi beku sesuai arah tendangan awal (`kanan → kiri`) tepat menuju Aru di depan gawang Timur. | Aru sigap, Lalisya terkejut | — | Desing bola membelah udara. | **Cut tepat sebelum kontak** bola-Aru (dilanjutkan persis di E05 `00:00`). |

### EPISODE 5 — GOL PERTAMA ARU (`36s`)
| Timecode | Framing | Aksi | Ekspresi | Dialog | Efek Suara | Catatan Transisi |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `00:00–00:03` | Match Cut dari E04 | Lanjutkan sudut & arah bola yang sama menuju Aru di depan gawang Timur. | Fokus | *“Aru, bolanya!”* | Desing bola mendekat. | Langsung ke kontak tangkisan. |
| `00:03–00:09` | MS Aru → Lalisya | Aru menepis/menahan bola; bola memantul kembali ke arah Lalisya di tengah lapangan. | Sigap → kaget senang | — | Bunyi *thud* tangkisan bola. | Cut ke shot lebar lapangan penuh. |
| `00:09–00:22` | Wide Shot → Pre-Kick | Lalisya mengoper ke ruang kosong menuju gawang Barat (kiri); Aru berlari cepat ke ujung lapangan berlawanan mengejar bola. Tunjukkan gawang tujuan & posisi keduanya sebelum cut. | Bersemangat | — | Langkah cepat sepatu Aru di rumput. | Cut ke close-up kaki menendang. |
| `00:22–00:29` | CU Tendangan → Jaring → Papan `67:01` | Aru menendang; bola menyentuh & menggoyang jaring; papan skor berubah **`67:00 → 67:01`**; pemain & penonton hidup kembali. | Lega, gembira | — | Tendangan keras → jaring → **jeda hening singkat** → **sorakan stadion kembali pecah!** | Dissolve hangat ke keesokan harinya. |
| `00:29–00:36` | Same Angle as E04 (`14–25s`) | Keesokan harinya di sudut yang sama, Lalisya & Aru menggambar garis lapangan bersama, menyisakan satu celah kecil. Berakhir pada **dua pasang sepatu** berjalan masuk. | Hangat, bersahabat | — | Goresan kapur + dua pasang langkah kaki seirama. | Fade out penutup Season 4. |

---

## 4. Daftar Aset & Penanda Penggunaan Ulang Antarepisode

| Aset | E01 | E02 | E03 | E04 | E05 | Keterangan Reuse |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| Rig Chibi Lalisya (`ChibiCharacter`) | ✓ | ✓ | ✓ | ✓ | ✓ | Reusable penuh dari `src/shared/chibi/`. |
| Siluet Aru (Tangan → Full → Bersepatu) | Tangan | Tangan | Penuh | +Sepatu | +Sepatu | **Aset dibutuhkan** (1 rig siluet bertahap). |
| Lapangan Sepak Bola & Garis Kapur | ✓ | ✓ | ✓ | ✓ | ✓ | 1 peta lapangan terkunci; layer celah kapur dinamis. |
| Papan Skor (`67:00` / `67:01`) | `67:00` | — | Balik | Balik | `67:01` | Teks vektor terpisah agar presisi di layar HP. |
| Gawang Timur & Bayangan Dinding | Fisik | Hilang | Bayangan | Kembali | Fisik | Layer terpisah agar bisa toggle fisik/bayangan. |
| Lampu Sorot Putar & Bangku Sepatu | — | — | ✓ | ✓ | — | Reusable untuk ruang balik dinding E03–E04. |
| Bola & Pemain/Penonton Beku | ✓ | — | — | ✓ | ✓ | Pose beku sama persis di E01, E04 akhir, E05 awal. |
| 3 Motif SFX (Sorak, Ketukan, Langkah) | Sorak+Ketuk | Ketuk | — | Langkah | Langkah+Sorak | 3 motif suara utama pengikat musim. |

---

## 5. Animatic Episode 1 (`S04E01`)

Pipeline Remotion + Chibi + ArboTTS Nina sudah aktif dan langsung dipakai untuk membangun animatic `S04E01`:
- **Komposisi**: `S04E01` (`1080 × 1920`, `30 FPS`, `1080` frame = `36.0s`) di [S04E01Animatic.tsx](file:///c:/first-video/src/s04/S04E01Animatic.tsx), terdaftar di [Root.tsx](file:///c:/first-video/src/Root.tsx).
- **Audio**:
  - Dialog Nina: `public/assets/audio/voiceover/s04e01/s04e01-lalisya.wav` (*“Kok bolanya berhenti?”*).
  - Prototipe SFX motif: `public/assets/audio/sfx/s04/` (`cheer-cutoff.wav`, `dry-tap.wav`, `ball-hum.wav`).
- **Daftar Keyframe Animatic E01**:
  - `f0–90` (`00–03s`): Bola melaju ke gawang Timur → membeku di `f48` → cut papan `67:00` (`f54–90`), sorakan putus tepat di `f48`.
  - `f90–300` (`03–10s`): MCU Lalisya + dialog *“Kok bolanya berhenti?”* (`f105–185`) + kiper membeku nyaris menyentuh bola (`f190–300`).
  - `f300–660` (`10–22s`): Wide shot Lalisya berjalan pelan melewati pemain & penonton beku; 1 detik hening di `f630–660`.
  - `f660–930` (`22–31s`): Tangan bayangan muncul di sudut kanan bawah luar garis kapur; 2 ketukan kering (`f705`, `f755`); Lalisya menoleh ke arah bunyi (`f780–930`).
  - `f930–1080` (`31–36s`): Ketukan ke-3 (`f945`) → ECU bola bergetar di tempat (`f950–1050`) + hold 1 ketukan (`f1050–1080`).

---

## 6. Pemeriksaan Akhir Episode demi Episode

| Episode | Keterbacaan Grafis & Subtitel (HP) | Posisi Karakter & Arah Bola | Kecocokan Sambungan Frame Antarepisode |
| :--- | :--- | :--- | :--- |
| **S04E01** | `67:00` besar kontras tinggi; `Lalisya • S04E01` muncul setelah hook `03s`; subtitel 1 baris aman di bawah. | Bola bergerak `kiri → kanan` menuju gawang Timur; Lalisya menoleh ke kanan-bawah. | Frame akhir ECU bola bergetar menyambung ke ECU sepatu Lalisya di titik garis kapur yang sama pada `E02 00:00`. |
| **S04E02** | Peta tanah jelas di high-angle; subtitel maks 2 baris di area aman. | Celah kapur selebar telapak tangan (konsisten kecil); telunjuk Aru mengarah ke gawang Timur. | Tatapan Lalisya ke bayangan gawang di dinding (`36s`) menyambung langsung ke lemparan kerikil ke dinding (`E03 00:00`). |
| **S04E03** | Sebab-akibat putaran lampu vs turunnya bayangan terlihat dalam 1 wide/medium shot tanpa teks berlebih. | Lorong terbuka antara dinding dan garis lapangan; sepatu berdebu jelas di bangku. | Tangan bayangan menyentuh tali sepatu (`36s`) menyambung ke sepatu menginjak tanah (`E04 00:00`). |
| **S04E04** | Ejaan `A-R-U` dibuat sebagai teks vektor terpisah berjarak jelas; celah kapur tampak jauh lebih lebar dari E02. | Aru masuk dari luar garis kanan ke depan gawang Timur; bola melesat `kanan → kiri` ke arah Aru. | Frame akhir (`36s`) cut tepat sebelum bola menyentuh Aru → dilanjutkan persis oleh `E05 00:00`. |
| **S04E05** | Transisi `67:00 → 67:01` besar di papan atas; jeda hening singkat sebelum sorak membuat momen gol terbaca jelas. | Pantulan Aru → Lalisya → ruang kosong kiri (gawang Barat) → lari Aru → gol di sisi kiri. | Sudut penutup `29–36s` memakai kamera E04 (`14–25s`) untuk kesatuan visual siklus persahabatan. |
