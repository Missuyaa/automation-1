#!/usr/bin/env python3
"""Validasi cepat koordinat karakter 2.5D Cutout agar kaki tidak tenggelam."""
import sys

CANVAS_WIDTH = 1080
CANVAS_HEIGHT = 1920
GROUND_Y = 1480

def check_character_bounds(char_x: float, char_bottom_y: float, char_height: float) -> bool:
    ok = True
    if abs(char_bottom_y - GROUND_Y) > 1:
        print(f"[ERROR] Kaki karakter tidak tepat di GROUND_Y ({GROUND_Y}). Posisi saat ini: {char_bottom_y}")
        ok = False
    if char_bottom_y - char_height < 180:
        print("[WARN] Kepala karakter terlalu dekat dengan batas atas layar.")
    if not (140 <= char_x <= CANVAS_WIDTH - 140):
        print(f"[ERROR] Posisi X ({char_x}) keluar dari area aman horizontal.")
        ok = False
    if ok:
        print(f"[OK] Posisi karakter valid: X={char_x}, BottomY={char_bottom_y} (tepat di lantai).")
    return ok

if __name__ == "__main__":
    x = float(sys.argv[1]) if len(sys.argv) > 1 else 540
    bottom_y = float(sys.argv[2]) if len(sys.argv) > 2 else GROUND_Y
    height = float(sys.argv[3]) if len(sys.argv) > 3 else 460
    sys.exit(0 if check_character_bounds(x, bottom_y, height) else 1)
