# Paket Starter Antigravity: 2D Cel-Shaded + 2.5D Paper Cutout (100% Gratis)

## Isi Paket
1. `GEMINI.md` — Aturan mutlak di root proyek agar agen Antigravity tidak bingung, tidak kembali ke 3D/manga rumit, dan selalu mengunci posisi kaki di lantai (`GROUND_Y`).
2. `.agents/skills/character-25d-cutout/SKILL.md` — Instruksi langkah demi langkah bagi agen untuk membangun adegan 2.5D berlapis di Remotion.
3. `.agents/skills/character-25d-cutout/references/style-presets.md` — Perbandingan 3 preset gaya (Cel-Shaded Sticker, 2.5D Brick/Lego, 2.5D Chibi/Growtopia).
4. `.agents/skills/character-25d-cutout/references/character-bible.md` — Kontrak identitas warna hex & proporsi agar konsisten jangka panjang.
5. `.agents/skills/character-25d-cutout/scripts/validate_layout.py` — Skrip pengecek batas koordinat lantai.
6. `src/characters/ModularCharacter.tsx` — Komponen React/SVG siap pakai untuk Remotion yang sudah mendukung 3 preset gaya (`cel-sticker`, `brick-2d`, `chibi-sandbox`) tanpa biaya API gambar sama sekali.

## Cara Pemasangan
1. Ekstrak seluruh isi folder ini ke dalam root proyek Remotion kamu (`/c/first-video/`).
2. Buka Antigravity di folder proyek tersebut.
3. Panggil skill dengan perintah singkat seperti:
   > *"Gunakan skill character-25d-cutout dengan preset cel-sticker (atau brick-2d) untuk membuat scene baru sesuai character-bible.md."*
