# Aturan Mutlak Proyek Video (2.5D Cutout & Cel-Shaded Modular)

1. **Dilarang 3D Penuh & Manga Kompleks:** Gunakan HANYA kombinasi **2D Cel-Shaded SVG Modular Rig** untuk karakter utama di atas **2.5D Paper Cutout Layered Diorama** (CSS 3D / Three.js parallax ringan) di Remotion.
2. **Kunci Identitas Visual (Anti-Drift):** Dilarang mengubah palet warna hex, ketebalan garis outline (`4px`), proporsi kepala-badan, atau ekspresi dasar karakter tanpa izin eksplisit.
3. **Kunci Koordinat Lantai (`GROUND_Y`):** Posisi telapak kaki karakter wajib menempel tepat pada konstanta `GROUND_Y` di setiap adegan. Dilarang membiarkan kaki tenggelam ke bawah lantai atau melayang tanpa alasan naratif.
4. **Hemat Kuota / 100% Gratis:** Jangan men-generate ulang gambar karakter per adegan. Gunakan komponen SVG modular (`src/characters/`) atau satu gambar PNG master cutout yang digerakkan oleh kode Remotion.
5. **Wajib QA Still Frame:** Sebelum render video penuh, render minimal 3 frame kunci (awal, tengah, akhir adegan) untuk memverifikasi posisi kaki, keterbacaan subtitle, dan batas layar 9:16 (`1080x1920`).
