"""Membuat vending machine sertifikat. Hasil: assets/3d/mainan.glb.

Jalankan:  blender --background --python blender/mainan.py
"""

import math
import os

# fungsi pembantu (bahan, kotak, silinder, dan lainnya) dipakai bersama benda.py
_sumber = os.path.join(os.path.dirname(os.path.abspath(__file__)), "benda.py")
with open(_sumber, encoding="utf-8") as f:
    exec(f.read().split("hitam, arang = bahan")[0])

hitam, arang = bahan("#16171a", 0.35), bahan("#2a2c31", 0.55)
perak = bahan("#c7cad1", 0.25, 0.9)
putih, krem = bahan("#f1efe8", 0.45), bahan("#e6d6b4", 0.6)
lime, tosca = bahan("#cdf000", 0.35), bahan("#10bfae", 0.35)
ungu, merah = bahan("#6f4cf0", 0.35), bahan("#ff4d5e", 0.3)
jingga, kuning = bahan("#ff9442", 0.4), bahan("#ffd23f", 0.35)
kayu = bahan("#9a6a43", 0.55)
depan = (math.pi / 2, 0, 0)  # silinder menghadap penonton
samping = (0, math.pi / 2, 0)  # silinder memanjang searah X

# ====================================================== vending machine
v = []
badan_v = bahan("#e8394d", 0.3, 0.15)
for x in (-0.82, 0.82):
    v.append(kotak((0.12, 0.92, 2.82), (x, 0, 1.43), badan_v, 0.05))
v.append(kotak((1.7, 0.92, 0.34), (0, 0, 2.67), badan_v, 0.06))
v.append(kotak((1.58, 0.06, 2.6), (0, 0.42, 1.34), arang, 0.01))  # punggung
v.append(kotak((1.56, 0.86, 0.3), (0, 0, 0.19), badan_v, 0.04))  # dasar
# panel tombol di kanan
v.append(kotak((0.42, 0.86, 2.16), (0.56, 0, 1.58), badan_v, 0.03))
v.append(kotak((0.32, 0.03, 1.28), (0.56, -0.445, 1.72), arang, 0.015))
for baris in range(3):
    for kol in range(3):
        v.append(kotak((0.062, 0.03, 0.05), (0.475 + kol * 0.085, -0.47, 1.90 - baris * 0.078), perak, 0.012))
v.append(kotak((0.12, 0.03, 0.03), (0.56, -0.47, 1.27), hitam, 0.008))  # lubang koin
v.append(kotak((0.17, 0.02, 0.055), (0.56, -0.455, 1.27), perak, 0.01))
v.append(silinder(0.105, 0.03, (0.56, -0.45, 1.46), perak, depan))
# jendela etalase: bingkai dan rak
v.append(kotak((1.12, 0.05, 0.07), (-0.2, -0.44, 2.49), perak, 0.015))
v.append(kotak((1.12, 0.05, 0.07), (-0.2, -0.44, 0.93), perak, 0.015))
for x in (-0.745, 0.345):
    v.append(kotak((0.06, 0.05, 1.56), (x, -0.44, 1.71), perak, 0.015))
for z in (1.01, 1.49, 1.97):
    v.append(kotak((1.08, 0.72, 0.035), (-0.2, 0.03, z), perak, 0.008))
    v.append(kotak((1.08, 0.025, 0.06), (-0.2, -0.335, z), putih, 0.008))
# wadah jatuhan
v.append(kotak((1.12, 0.82, 0.07), (-0.2, 0.0, 0.375), arang, 0.015))
v.append(kotak((1.12, 0.82, 0.09), (-0.2, 0.0, 0.875), badan_v, 0.02))
for x in (-0.74, 0.34):
    v.append(kotak((0.05, 0.82, 0.46), (x, 0.0, 0.62), arang, 0.012))
v.append(kotak((1.04, 0.04, 0.46), (-0.2, 0.37, 0.62), hitam, 0.008))
v.append(kotak((1.16, 0.05, 0.06), (-0.2, -0.44, 0.835), perak, 0.015))
v.append(kotak((1.16, 0.05, 0.05), (-0.2, -0.44, 0.40), perak, 0.015))
for x in (-0.7, 0.7):
    for y in (-0.3, 0.3):
        v.append(silinder(0.07, 0.08, (x, y, 0.035), hitam))
anak = [gabung(v, "vending_badan")]
anak.append(layar("vending_papan", 1.46, 0.24, (0, -0.465, 2.67)))
anak.append(layar("vending_layar", 0.28, 0.17, (0.56, -0.465, 2.15)))
tombol = silinder(0.08, 0.06, (0.56, -0.48, 1.46), lime, depan, 64, 0.025)
anak.append(gabung([tombol], "vending_tombol", (0.56, -0.48, 1.46)))


def per(nama, x, z):
    """Per spiral pendorong barang, memanjang ke belakang."""
    kurva = bpy.data.curves.new(nama, "CURVE")
    kurva.dimensions = "3D"
    kurva.bevel_depth = 0.008
    kurva.bevel_resolution = 3
    garis = kurva.splines.new("POLY")
    n = 150
    garis.points.add(n - 1)
    for i in range(n):
        t = i / (n - 1)
        a = t * 6 * math.tau
        garis.points[i].co = (x + math.cos(a) * 0.085, -0.31 + t * 0.62, z + math.sin(a) * 0.085, 1)
    o = bpy.data.objects.new(nama, kurva)
    scene.collection.objects.link(o)
    pilih(o)
    bpy.ops.object.convert(target="MESH")
    o = bpy.context.object
    o.data.materials.append(perak)
    halus(o)
    return gabung([o], nama, (x, 0, z))


i = 0
for z in (1.97, 1.49, 1.01):
    for x in (-0.47, 0.07):
        anak.append(per("vending_per_%d" % i, x, z + 0.105))
        i += 1
grup("vending", anak)


tujuan = os.path.join(AKAR, "assets", "3d", "mainan.glb")
bpy.ops.export_scene.gltf(filepath=tujuan, export_format="GLB", export_apply=True)
print("SELESAI", os.path.getsize(tujuan), flush=True)
