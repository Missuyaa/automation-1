# Maksudnya Gimana Sih — Season 2 Character Starter Kit

Paket aset awal karakter original untuk Remotion / Antigravity. Ini bukan rig yang sudah selesai atau animasi yang sudah dirender.

## Isi
- references/girl-turnaround.png: empat tampak maskot utama.
- references/cast-concept.png: desain empat karakter, teman pendukung masih berupa referensi.
- references/parts-atlas.png: 12 bagian tubuh/tangan, transparan.
- references/expression-atlas.png: 6 kepala/ekspresi, transparan.
- public/assets/characters/girl/parts/: 12 PNG bagian tubuh hasil ekstraksi dari atlas.
- public/assets/characters/girl/expressions/: 6 PNG kepala dengan kanvas 512×512.
- public/assets/characters/girl/manifest.json: daftar file dan catatan rig.

## Pemasangan
Gabungkan folder public/ dengan public/ pada proyek first-video. Jangan menimpa aset Season 1. Folder references/ dapat ditempatkan di desain/references/s02/ atau dipakai sebagai lampiran Antigravity.

## Langkah rig
1. Susun kepala, badan, lengan atas/bawah dan paha/betis berdasarkan turnaround. Set scale dan anchor setiap part dari area alpha, bukan dari ujung kanvas.
2. Buat leher dan pelvis/sambungan dengan ilustrasi vektor sewarna bila diperlukan; layer atlas belum memuat keduanya secara terpisah. Periksa sambungan bahu, siku, pinggul dan lutut pada posisi netral dan ekstrem.
3. Tetapkan hierarki root > torso > head; shoulder > upper arm > forearm; hip > thigh > shin. Overlap sambungan; cegah celah.
4. Gunakan kepala pengganti untuk ekspresi dan gerak mulut sederhana. Untuk lip-sync phoneme/viseme yang presisi diperlukan layer mata dan mulut terpisah serta model posisi samping dan belakang yang konsisten; jangan mengklaim sudah tersedia.
5. Buat gerak idle, blink (butuh aset tambahan), walk, run, jump, point, wave, thinking dan reaction. Remotion wajib frame-based.
6. Mulai dari S02-CharacterTest 15–20 detik; review dan tuning sebelum membangun episode. Aset 2D ini tidak bebas berputar 360 derajat; untuk sudut samping/belakang, buat rig tambahan dari turnaround.
7. Buat rig teman-teman setelah rig utama lolos uji.

Keterangan: PNG transparan sudah dipisah, tetapi proporsi, pivot, joint overlap dan expression alignment harus dikalibrasi. Nama left/right mengikuti posisi pada atlas dari sudut pandang penonton, cek ulang saat menamai anatomi.
