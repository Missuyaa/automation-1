---
name: character-25d-cutout
description: Membangun karakter 2D Cel-Shaded SVG modular, varian gaya Chibi Brick / Pixel Sandbox 2.5D, serta menyusun adegan berlapis parallax di Remotion dengan budget 100% gratis.
---

# Alur Kerja Pembuatan Karakter & Adegan 2.5D Cutout

Gunakan skill ini saat membuat karakter baru, menyusun adegan cerita vertikal (9:16), atau memperbaiki posisi/gaya visual di Remotion.

## Langkah 1: Pilih & Kunci Satu Preset Gaya
Baca `references/style-presets.md` dan pilih **satu** gaya tetap untuk seluruh series:
1. **Cel-Shaded Sticker Cutout (Rekomendasi Utama):** Karakter vektor SVG bergaris tinta hitam tebal (`4px`), bayangan blok cel-shade 2 nada (*base* + *hard shadow*), dan tepian putih ala stiker (`drop-shadow`) di atas latar kertas berlapis 2.5D.
2. **2.5D Brick / Minifigure Flat Cutout (Ala Lego 2D):** Siluet kepala silinder ber-stud, tangan penjepit melengkung, warna blok plastik mengkilap dengan sorotan (*highlight*) cel-shaded tajam—dibangun murni dari SVG 2D berlapis tanpa model 3D.
3. **2.5D Pixel / Chibi Sandbox Cutout (Ala Growtopia):** Proporsi kepala besar (`1:1.2` dengan badan mungil), mata ekspresif kotak/bulat besar, outline tegas, dan aksesori ikonik yang bisa diganti lewat props kode.

## Langkah 2: Bangun Karakter Modular (Sekali Buat, Pakai Selamanya)
1. Baca `references/character-bible.md` untuk mengunci bentuk, palet warna hex, dan 1 *signature item* agar mudah diingat penonton.
2. Pisahkan bagian tubuh ke grup `<g>` SVG dengan `transformOrigin` (pivot) yang jelas:
   - `headGroup` (pivot di leher bawah)
   - `torsoGroup` (pivot di pinggang)
   - `leftArm` & `rightArm` (pivot di bahu)
   - `leftLeg` & `rightLeg` (pivot di pangkal paha, ujung sepatu menyentuh `y = 0` lokal)
3. Gunakan `scripts/validate_layout.py` atau pengecekan koordinat sebelum render untuk memastikan `characterY === GROUND_Y`.

## Langkah 3: Susun Panggung 2.5D Paper Cutout di Remotion
Pisahkan latar menjadi 3–4 lapisan kedalaman agar terlihat berdimensi tanpa 3D berat:
- **Layer 0 (Far Background):** Langit / dinding gradien flat + tekstur kertas halus (`scale: 1.15`).
- **Layer 1 (Midground Props):** Siluet bangunan/bukit/pohon dengan bayangan kertas jatuh (`translateZ(-80px)` / parallax kecepatan `0.3x`).
- **Layer 2 (Stage & Character):** Lantai panggung (`GROUND_Y = 1480` pada kanvas `1080x1920`) + Karakter utama + objek interaksi (`parallax 1.0x`).
- **Layer 3 (Foreground Framing & Caption):** Elemen bingkai tipis di tepi layar (`parallax 1.3x`) + Subtitle besar kontras tinggi di area aman (`y: 1560 - 1720`).

## Checklist QA Sebelum Render Final
- [ ] Kaki karakter menyentuh `GROUND_Y` (tidak terpotong/tenggelam).
- [ ] Hanya memakai 1 gaya konsisten dari awal hingga akhir episode.
- [ ] Subtitle tidak menutupi wajah atau kaki karakter.
