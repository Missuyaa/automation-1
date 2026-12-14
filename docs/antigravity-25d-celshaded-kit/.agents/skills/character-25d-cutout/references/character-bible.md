# Character & Style Bible (Isi & Kunci Sebelum Produksi)

> **Instruksi untuk Agen:** Gunakan spesifikasi di bawah ini secara persis untuk setiap episode. Jangan menambah detail acak yang mengubah siluet karakter.

## 1. Identitas Karakter Utama
- **Nama Karakter:** Raka (atau sesuaikan nama maskot channelmu)
- **Preset Gaya Aktif:** `Preset A — Cel-Shaded Graphic Sticker` *(ganti ke Preset B atau C jika memilih gaya Brick/Chibi)*
- **Ciri Khas Wajib (Signature Hook):** Topi/hoodie kuning cerah dengan emblem mahkota minimalis + ekspresi mata besar kontras tinggi.
- **Proporsi Kanvas (`1080x1920`):**
  - Tinggi total karakter: `460px`
  - Koordinat lantai wajib (`GROUND_Y`): `1480px` (titik Y paling bawah sepatu harus berada di `1480px`)

## 2. Palet Warna Terkunci (Hex)
- **Outline Tinta Utama:** `#111827` (Hitam Arang)
- **Sticker Border:** `#FFFFFF` (Putih Bersih)
- **Warna Aksen Khas (Topi/Jaket):** `#FACC15` (Kuning Cerah) | Bayangan Cel-Shade: `#CA8A04`
- **Warna Kulit:** `#FDE68A` / `#FDBA74` | Bayangan Cel-Shade: `#EA580C`
- **Warna Pakaian Utama:** `#1E293B` (Navy Gelap) | Bayangan Cel-Shade: `#0F172A`
- **Latar Diorama Kontras:** Langit/Dinding `#F8FAFC` atau `#0F172A` (sesuai mood siang/malam) agar aksen `#FACC15` selalu menonjol.

## 3. Daftar Ekspresi Standar (`expression` prop)
1. `neutral`: Mata bulat fokus, senyum tipis percaya diri.
2. `shock`: Mata melebar + pupil mengecil, mulut terbuka oval, 1 tetes keringat komik.
3. `smug`: Alis naik sebelah, senyum miring, kilau bintang kecil di mata.
4. `panic`: Mata bergetar/melengkung ke atas, mulut bergelombang, garis gerak cepat di kepala.
