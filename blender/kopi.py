"""Membuat mesin racik minuman untuk halaman Warkop Konco. Hasil: assets/3d/kopi.glb.
Gelas, isinya, dan animasinya dibuat di browser (assets/js/porto-kopi.js).

Jalankan:  blender --background --python blender/kopi.py
"""

import math
import os
import random

# fungsi pembantu (bahan, kotak, silinder, dan lainnya) dipakai bersama benda.py
_sumber = os.path.join(os.path.dirname(os.path.abspath(__file__)), "benda.py")
with open(_sumber, encoding="utf-8") as f:
    exec(f.read().split("hitam, arang = bahan")[0])

random.seed(4)
hijau, hijau_tua = bahan("#2f7d32", 0.35, 0.1), bahan("#1f5622", 0.5)
krim, krom = bahan("#f3e6d0", 0.4), bahan("#d5d8de", 0.2, 0.9)
hitam, kayu = bahan("#17181a", 0.4), bahan("#a8754a", 0.55)
kraft, kopi = bahan("#b98c5c", 0.8), bahan("#4a2716", 0.35)
putih = bahan("#f4f1ea", 0.45)
depan = (math.pi / 2, 0, 0)

m = []
# papan alas
m.append(kotak((3.0, 1.9, 0.14), (0, 0.15, 0.07), kayu, 0.06))
# tiang belakang dan kepala mesin
m.append(kotak((1.34, 0.46, 2.62), (0, 0.76, 1.45), hijau, 0.12))
m.append(kotak((1.42, 1.22, 0.46), (0, 0.38, 2.55), krim, 0.14))
m.append(kotak((1.28, 1.04, 0.07), (0, 0.40, 2.81), krom, 0.025))
for i in range(5):
    m.append(kotak((0.07, 0.02, 1.5), (-0.4 + i * 0.2, 0.525, 1.22), hijau_tua, 0.008))
# corong tuang
m.append(silinder(0.17, 0.1, (0, 0, 2.28), krom, tumpul=0.025))
m.append(silinder(0.10, 0.07, (0, 0, 2.205), hitam, tumpul=0.02))
m.append(silinder(0.045, 0.06, (0, 0, 2.15), krom, tumpul=0.012))
# kenop di sisi kepala mesin
for x in (-0.76, 0.76):
    m.append(silinder(0.11, 0.1, (x, 0.2, 2.55), hitam, (0, math.pi / 2, 0), tumpul=0.03))
    m.append(silinder(0.05, 0.13, (x, 0.2, 2.55), krom, (0, math.pi / 2, 0), tumpul=0.015))
# cangkir di atas mesin
for x in (-0.38, 0.0, 0.38):
    m.append(silinder(0.12, 0.17, (x, 0.55, 2.935), putih, tumpul=0.03))
    m.append(cincin(0.075, 0.02, (x + 0.12, 0.55, 2.93), putih, depan))
# wadah tetesan di bawah gelas
m.append(kotak((1.12, 0.98, 0.07), (0, -0.02, 0.175), krom, 0.025))
for i in range(8):
    m.append(kotak((0.9, 0.04, 0.012), (0, -0.40 + i * 0.108, 0.211), hitam, 0.004))
# kantong biji kopi
m.append(kotak((0.52, 0.38, 0.84), (-1.12, 0.42, 0.56), kraft, 0.13))
m.append(kotak((0.4, 0.34, 0.12), (-1.12, 0.42, 1.0), kraft, 0.04))
m.append(kotak((0.36, 0.015, 0.34), (-1.12, 0.225, 0.52), krim, 0.006))
m.append(silinder(0.1, 0.012, (-1.12, 0.212, 0.52), hijau, depan))
# biji kopi bertebaran
for i in range(22):
    x, y = random.uniform(-1.35, -0.72), random.uniform(-0.55, 0.02)
    biji = bola(0.05, (x, y, 0.17), kopi, (1.35, 0.9, 0.7))
    biji.rotation_euler = (0, 0, random.uniform(0, math.pi))
    m.append(biji)
# dua stoples: gula aren dan boba
for x, y, isi in ((1.12, 0.45, bahan("#7a3d1c", 0.3)), (1.05, -0.12, bahan("#2b1a14", 0.25))):
    m.append(silinder(0.22, 0.44, (x, y, 0.36), isi, tumpul=0.07))
    m.append(silinder(0.235, 0.1, (x, y, 0.62), kayu, tumpul=0.03))
    m.append(silinder(0.226, 0.15, (x, y, 0.36), krim, tumpul=0.01))
gabung(m, "kopi_mesin")

# papan merek di muka kepala mesin, teksturnya diisi dari JavaScript
layar("layar_merek", 1.08, 0.27, (0, -0.236, 2.55))

tujuan = os.path.join(AKAR, "assets", "3d", "kopi.glb")
bpy.ops.export_scene.gltf(filepath=tujuan, export_format="GLB", export_apply=True)
print("SELESAI", os.path.getsize(tujuan), flush=True)
