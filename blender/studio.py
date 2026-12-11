"""Membangun studio 3D untuk portofolio (meja kerja + mesin sablon), memanggang
pencahayaannya, lalu mengekspor assets/3d/studio.glb.

Jalankan:  blender --background --python blender/studio.py
Opsi (setelah "--"):  cepat  = panggang resolusi kecil, untuk cek bentuk
"""

import math
import os
import random
import sys

import bpy
from mathutils import Euler, Vector

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KELUAR = os.path.join(AKAR, "assets", "3d")
CEPAT = "cepat" in sys.argv
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def warna(hexa):
    h = hexa.lstrip("#")
    return tuple(linear(int(h[i : i + 2], 16) / 255) for i in (0, 2, 4)) + (1.0,)


_bahan = {}


def bahan(hexa, kasar=0.7, logam=0.0, nyala=0.0):
    kunci = (hexa, kasar, logam, nyala)
    if kunci in _bahan:
        return _bahan[kunci]
    m = bpy.data.materials.new("b%d" % len(_bahan))
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = warna(hexa)
    p.inputs["Roughness"].default_value = kasar
    p.inputs["Metallic"].default_value = logam
    if nyala:
        p.inputs["Emission Color"].default_value = warna(hexa)
        p.inputs["Emission Strength"].default_value = nyala
    _bahan[kunci] = m
    return m


# daftar objek per kelompok panggang
kelompok = {"ruang": [], "mesin": [], "kopi": [], "kucing": []}
aktif = "ruang"


def daftar(o, b=None):
    if b:
        o.data.materials.clear()
        o.data.materials.append(b)
    kelompok[aktif].append(o)
    return o


def pilih(o):
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o


def halus(o, sudut=40):
    pilih(o)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(sudut))


def kotak(ukuran, posisi, b, tumpul=0.015, putar=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=posisi, rotation=putar)
    o = bpy.context.object
    o.scale = ukuran
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if tumpul:
        m = o.modifiers.new("tumpul", "BEVEL")
        m.width = min(tumpul, min(ukuran) * 0.45)
        m.segments = 6 if m.width > 0.012 else 3
        bpy.ops.object.modifier_apply(modifier=m.name)
        halus(o)
    return daftar(o, b)


def silinder(jari, tinggi, posisi, b, putar=(0, 0, 0), sisi=32, tumpul=0.008):
    sisi = max(64, sisi) if jari > 0.05 else max(28, sisi)
    bpy.ops.mesh.primitive_cylinder_add(radius=jari, depth=tinggi, location=posisi, rotation=putar, vertices=sisi)
    o = bpy.context.object
    if tumpul:
        m = o.modifiers.new("tumpul", "BEVEL")
        m.width = min(tumpul, jari * 0.4, tinggi * 0.4)
        m.segments = 4
        m.limit_method = "ANGLE"
        bpy.ops.object.modifier_apply(modifier=m.name)
    halus(o)
    return daftar(o, b)


def batang(a, z, jari, b):
    """Silinder yang menghubungkan dua titik."""
    a, z = Vector(a), Vector(z)
    d = z - a
    o = silinder(jari, d.length, (a + z) / 2, b, sisi=16, tumpul=0)
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = d.to_track_quat("Z", "Y")
    return o


def bola(jari, posisi, b, gepeng=(1, 1, 1)):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=jari, subdivisions=4 if jari > 0.04 else 2, location=posisi)
    o = bpy.context.object
    o.scale = gepeng
    halus(o, 80)
    return daftar(o, b)


def poligon(titik, tebal, posisi, b, putar=(0, 0, 0), tumpul=0.006):
    """Bentuk datar (di bidang XY) yang diberi ketebalan ke arah Z."""
    n = len(titik)
    v = [(x, y, 0) for x, y in titik] + [(x, y, tebal) for x, y in titik]
    f = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))]
    f += [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    me = bpy.data.meshes.new("poli")
    me.from_pydata(v, [], f)
    o = bpy.data.objects.new("poli", me)
    scene.collection.objects.link(o)
    o.location = posisi
    o.rotation_euler = putar
    pilih(o)
    if tumpul:
        m = o.modifiers.new("tumpul", "BEVEL")
        m.width = tumpul
        m.segments = 5
        bpy.ops.object.modifier_apply(modifier=m.name)
        halus(o)
    return daftar(o, b)


def layar(nama, lebar, tinggi, posisi, putar=(0, 0, 0)):
    """Bidang ber-UV yang teksturnya diisi dari JavaScript. Menghadap -Y."""
    w, h = lebar / 2, tinggi / 2
    me = bpy.data.meshes.new(nama)
    me.from_pydata([(-w, 0, -h), (w, 0, -h), (w, 0, h), (-w, 0, h)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name="UVMap")
    for i, t in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = t
    o = bpy.data.objects.new(nama, me)
    scene.collection.objects.link(o)
    o.location = posisi
    o.rotation_euler = putar
    me.materials.append(bahan("#8d93a6", 0.4, 0.0, 0.5))
    return o


KAOS = [(-0.14, 0.30), (-0.30, 0.24), (-0.43, 0.05), (-0.31, -0.02), (-0.22, 0.08), (-0.22, -0.34),
        (0.22, -0.34), (0.22, 0.08), (0.31, -0.02), (0.43, 0.05), (0.30, 0.24), (0.14, 0.30),
        (0.07, 0.25), (-0.07, 0.25)]


def kaos(posisi, hexa, skala=1.0, putar=(0, 0, 0)):
    return poligon([(x * skala, y * skala) for x, y in KAOS], 0.03 * skala, posisi, bahan(hexa, 0.95), putar, 0.01 * skala)


def titik_bulat(w, h, r, potong=None):
    """Titik-titik persegi bersudut bulat, berlawanan arah jarum jam."""
    potong = potong or (10 if r > 0.012 else 3)
    titik = []
    for cx, cy, awal in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90),
                         (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(potong + 1):
            a = math.radians(awal + 90 * i / potong)
            titik.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return titik


def datar(w, d, r, tebal, posisi, b, putar_z=0, tumpul=0.003):
    """Lempeng mendatar bersudut bulat; posisi adalah sisi bawahnya."""
    return poligon(titik_bulat(w, d, r), tebal, posisi, b, (0, 0, putar_z), tumpul)


def sumbu(miring, hadap):
    """Arah kanan, atas, dan depan sebuah benda tegak."""
    m = Euler((miring, 0, hadap)).to_matrix()
    return m @ Vector((1, 0, 0)), m @ Vector((0, 0, 1)), m @ Vector((0, -1, 0))


def tegak(w, h, r, tebal, tengah, b, miring=0, hadap=0, tumpul=0.003):
    """Lempeng berdiri bersudut bulat yang berpusat di `tengah`."""
    depan = sumbu(miring, hadap)[2]
    return poligon(titik_bulat(w, h, r), tebal, Vector(tengah) - depan * (tebal / 2), b,
                   (math.pi / 2 + miring, 0, hadap), tumpul)


def layar_bulat(nama, w, h, r, posisi, miring=0, hadap=0):
    """Seperti layar(), tetapi sudutnya membulat."""
    titik = titik_bulat(w, h, r)
    me = bpy.data.meshes.new(nama)
    me.from_pydata([(x, 0, z) for x, z in titik], [], [tuple(range(len(titik)))])
    uv = me.uv_layers.new(name="UVMap")
    for i, (x, z) in enumerate(titik):
        uv.data[i].uv = (x / w + 0.5, z / h + 0.5)
    o = bpy.data.objects.new(nama, me)
    scene.collection.objects.link(o)
    o.location = posisi
    o.rotation_euler = (miring, 0, hadap)
    me.materials.append(bahan("#8d93a6", 0.4, 0.0, 0.5))
    return o


def iphone(tengah, miring, hadap, nama_layar, k=1.0):
    kanan, atas, depan = sumbu(miring, hadap)
    c = Vector(tengah)
    titan = bahan("#a49d92", 0.28, 0.85)
    tegak(0.225 * k, 0.462 * k, 0.040 * k, 0.026 * k, c, titan, miring, hadap, 0.006 * k)
    tegak(0.217 * k, 0.454 * k, 0.036 * k, 0.003, c + depan * (0.0135 * k), bahan("#050506", 0.15), miring, hadap, 0)
    layar_bulat(nama_layar, 0.205 * k, 0.442 * k, 0.030 * k, c + depan * (0.0135 * k + 0.004), miring, hadap)
    # Dynamic Island
    tegak(0.062 * k, 0.017 * k, 0.0083 * k, 0.002, c + atas * (0.203 * k) + depan * (0.0135 * k + 0.0065),
          bahan("#020203", 0.2), miring, hadap, 0)
    # tombol samping
    for sisi, tinggi, panjang in ((-1, 0.135, 0.028), (-1, 0.080, 0.052), (-1, 0.018, 0.052), (1, 0.070, 0.085)):
        a = c + kanan * (sisi * 0.1135 * k) + atas * (tinggi * k)
        batang(a - atas * (panjang * k / 2), a + atas * (panjang * k / 2), 0.0042 * k, titan)
    # tiga lensa di punggung
    tegak(0.098 * k, 0.098 * k, 0.026 * k, 0.008 * k, c - depan * (0.016 * k) + atas * (0.165 * k) + kanan * (0.052 * k),
          bahan("#8b857b", 0.4, 0.7), miring, hadap)
    for dx, dy in ((0.074, 0.187), (0.074, 0.143), (0.030, 0.165)):
        p = c - depan * (0.022 * k) + atas * (dy * k) + kanan * (dx * k)
        batang(p, p - depan * (0.008 * k), 0.017 * k, bahan("#0a0b0d", 0.1, 0.6))


def macbook(x, y, z):
    alu = bahan("#bfc2c8", 0.32, 0.75)
    gelap = bahan("#121315", 0.5)
    datar(0.92, 0.64, 0.035, 0.026, (x, y, z), alu, tumpul=0.006)
    atas = z + 0.026
    datar(0.80, 0.30, 0.012, 0.002, (x, y + 0.085, atas), bahan("#1d1e21", 0.6), tumpul=0)
    # papan ketik: baris fungsi tipis, empat baris huruf, baris spasi
    baris = [(0.213, 0.026, [1.0] * 14),
             (0.172, 0.040, [1.0] * 12 + [1.7]),
             (0.127, 0.040, [1.5] + [1.0] * 12),
             (0.082, 0.040, [1.8] + [1.0] * 10 + [1.8]),
             (0.037, 0.040, [2.3] + [1.0] * 10 + [2.3]),
             (-0.012, 0.042, [1.0, 1.0, 1.0, 1.25, 5.2, 1.25, 1.0, 1.0, 1.0])]
    for dy, tinggi, lebar in baris:
        satu = (0.775 - 0.006 * (len(lebar) - 1)) / sum(lebar)
        kiri = x - 0.3875
        for w in lebar:
            datar(w * satu, tinggi, 0.006, 0.006, (kiri + w * satu / 2, y + dy, atas), gelap, tumpul=0)
            kiri += w * satu + 0.006
    # trackpad dan kisi pengeras suara
    datar(0.37, 0.205, 0.014, 0.0025, (x, y - 0.19, atas), bahan("#adb0b7", 0.25, 0.7), tumpul=0.0008)
    for sisi in (-1, 1):
        for i in range(16):
            for k in range(3):
                silinder(0.0028, 0.002, (x + sisi * (0.418 + k * 0.011), y - 0.045 + i * 0.018, atas + 0.001), gelap,
                         sisi=8, tumpul=0)
    # engsel dan layar
    batang((x - 0.33, y + 0.312, atas), (x + 0.33, y + 0.312, atas), 0.012, bahan("#2a2b2e", 0.4, 0.5))
    miring = math.radians(-13)
    kanan, naik, depan = sumbu(miring, 0)
    c = Vector((x, y + 0.312, atas)) + naik * 0.31
    tegak(0.92, 0.605, 0.030, 0.016, c, alu, miring, 0, 0.005)
    tegak(0.902, 0.587, 0.024, 0.002, c + depan * 0.0085, bahan("#050506", 0.15), miring, 0, 0)
    layar_bulat("layar_laptop", 0.88, 0.55, 0.014, c + depan * 0.012 - naik * 0.004, miring)
    tegak(0.105, 0.026, 0.008, 0.002, c + naik * 0.262 + depan * 0.0145, bahan("#050506", 0.15), miring, 0, 0)


# ---------------------------------------------------------------- ruangan
kayu, kayu_tua = bahan("#b98555", 0.55), bahan("#6e4a31", 0.7)
hitam, arang = bahan("#17181a", 0.45), bahan("#2b2d31", 0.6)
perak = bahan("#c9ccd2", 0.35, 0.7)
putih, krem = bahan("#ece9e0", 0.8), bahan("#d8cbb3", 0.85)
lime, tosca = bahan("#cdf000", 0.5), bahan("#12bfae", 0.55)
ungu, jingga = bahan("#7d5cf0", 0.6), bahan("#ff8a3c", 0.6)

# lantai papan
kotak((7.2, 4.9, 0.3), (0, 0, -0.16), bahan("#3a2a20", 0.8), 0.06)
for i in range(14):
    x = -3.5 + i * 0.5 + 0.25
    kotak((0.485, 4.8, 0.03), (x, 0, 0.0), bahan(random.choice(["#8a603f", "#93684a", "#7f5738"]), 0.65), 0.008)
# dinding belakang dan kiri
dinding = bahan("#3d4a48", 0.9)
# lubang jendela: x -1.6..-0.4, z 1.45..2.75
kotak((2.0, 0.2, 3.5), (-2.6, 2.5, 1.6), dinding, 0)
kotak((4.0, 0.2, 3.5), (1.6, 2.5, 1.6), dinding, 0)
kotak((1.2, 0.2, 1.6), (-1.0, 2.5, 0.65), dinding, 0)
kotak((1.2, 0.2, 0.6), (-1.0, 2.5, 3.05), dinding, 0)
kotak((0.2, 4.9, 3.5), (-3.6, 0.05, 1.6), bahan("#36423f", 0.9), 0.04)
kotak((7.0, 0.04, 0.14), (0, 2.38, 0.085), hitam, 0.01)
kotak((0.04, 4.8, 0.14), (-3.48, 0.0, 0.085), hitam, 0.01)
# karpet
silinder(1.25, 0.025, (-1.35, 0.15, 0.03), bahan("#c9b79a", 1.0), sisi=64)
silinder(0.95, 0.027, (-1.35, 0.15, 0.032), bahan("#40554f", 1.0), sisi=64)

# ---------------------------------------------------------------- meja kerja
TINGGI = 1.02
kotak((2.7, 1.05, 0.09), (-1.5, 1.72, TINGGI), kayu, 0.025)
for x in (-2.75, -0.25):
    for y in (1.3, 2.14):
        kotak((0.09, 0.09, TINGGI - 0.05), (x, y, (TINGGI - 0.05) / 2), hitam, 0.015)
# laci
kotak((0.6, 0.85, 0.55), (-2.35, 1.75, 0.7), arang, 0.025)
for z in (0.55, 0.82):
    kotak((0.5, 0.02, 0.22), (-2.35, 1.315, z), kayu_tua, 0.008)
    kotak((0.16, 0.03, 0.025), (-2.35, 1.295, z + 0.03), perak, 0.008)

ATAS = TINGGI + 0.045
macbook(-1.55, 1.60, ATAS)
# iPhone di dudukan
m2 = math.radians(-12)
datar(0.2, 0.17, 0.05, 0.022, (-0.72, 1.58, ATAS), arang, tumpul=0.008)
iphone((-0.72, 1.55, ATAS + 0.248), m2, 0, "layar_hp")
# lampu meja
silinder(0.13, 0.03, (-2.45, 1.9, ATAS + 0.015), hitam)
batang((-2.45, 1.9, ATAS), (-2.55, 2.0, ATAS + 0.55), 0.018, perak)
batang((-2.55, 2.0, ATAS + 0.55), (-2.22, 1.78, ATAS + 0.78), 0.018, perak)
bpy.ops.mesh.primitive_cone_add(radius1=0.17, radius2=0.07, depth=0.2, location=(-2.18, 1.75, ATAS + 0.73),
                                rotation=(math.radians(18), math.radians(-28), 0), vertices=80, end_fill_type="NOTHING")
tudung = bpy.context.object
halus(tudung)
daftar(tudung, lime)
bola(0.055, (-2.17, 1.745, ATAS + 0.70), bahan("#ffd9a0", 0.5, 0.0, 14.0))
# mug, buku catatan, pena, kaktus
silinder(0.075, 0.17, (-0.38, 1.5, ATAS + 0.085), tosca)
silinder(0.062, 0.012, (-0.38, 1.5, ATAS + 0.168), bahan("#3b2214", 0.3))
bpy.ops.mesh.primitive_torus_add(major_radius=0.048, minor_radius=0.014, location=(-0.30, 1.5, ATAS + 0.09),
                                 rotation=(math.pi / 2, 0, 0), major_segments=64, minor_segments=20)
halus(bpy.context.object, 80)
daftar(bpy.context.object, tosca)
kotak((0.34, 0.25, 0.03), (-2.22, 1.45, ATAS + 0.015), ungu, 0.01, (0, 0, 0.3))
batang((-2.35, 1.40, ATAS + 0.038), (-2.12, 1.52, ATAS + 0.038), 0.008, hitam)
silinder(0.09, 0.13, (-0.38, 2.05, ATAS + 0.065), jingga)
bola(0.075, (-0.38, 2.05, ATAS + 0.21), bahan("#4f9a4a", 0.8), (1, 1, 1.5))
bola(0.04, (-0.30, 2.05, ATAS + 0.22), bahan("#5cab55", 0.8), (1, 1, 1.4))

# kursi
kx, ky = -1.5, 0.55
kotak((0.68, 0.62, 0.11), (kx, ky, 0.62), arang, 0.05)
kotak((0.64, 0.11, 0.72), (kx, ky - 0.34, 1.07), arang, 0.05, (math.radians(7), 0, 0))
kotak((0.5, 0.02, 0.1), (kx, ky - 0.425, 1.22), lime, 0.008, (math.radians(7), 0, 0))
batang((kx, ky - 0.30, 0.62), (kx, ky - 0.35, 0.85), 0.03, hitam)
silinder(0.045, 0.45, (kx, ky, 0.35), perak)
for i in range(5):
    a = i / 5 * math.tau + 0.3
    ujung = (kx + math.cos(a) * 0.38, ky + math.sin(a) * 0.38, 0.1)
    batang((kx, ky, 0.15), ujung, 0.028, hitam)
    bola(0.05, (ujung[0], ujung[1], 0.07), hitam)

# ---------------------------------------------------------------- dinding
# sertifikat berbingkai
kotak((0.92, 0.05, 0.68), (-2.45, 2.37, 2.25), kayu_tua, 0.015)
kotak((0.84, 0.012, 0.60), (-2.45, 2.343, 2.25), putih, 0.003)
layar("layar_sertifikat", 0.76, 0.52, (-2.45, 2.334, 2.25))
# poster
for x, z, c1, c2 in ((3.05, 2.2, "#7d5cf0", "#ece9e0"),):
    kotak((0.5, 0.03, 0.7), (x, 2.38, z), bahan(c1, 0.8), 0.006)
    silinder(0.13, 0.012, (x, 2.36, z + 0.08), bahan(c2, 0.8), (math.pi / 2, 0, 0))
    for i in range(3):
        kotak((0.34 - i * 0.07, 0.012, 0.028), (x, 2.36, z - 0.15 - i * 0.065), bahan(c2, 0.8), 0.003)
# jendela: bingkai, sekat, ambang, dan tanaman kecil
kotak((1.2, 0.14, 0.07), (-1.0, 2.5, 2.715), kayu_tua, 0.008)
kotak((1.2, 0.14, 0.07), (-1.0, 2.5, 1.485), kayu_tua, 0.008)
for x in (-1.565, -0.435):
    kotak((0.07, 0.14, 1.3), (x, 2.5, 2.1), kayu_tua, 0.008)
kotak((0.05, 0.09, 1.3), (-1.0, 2.5, 2.1), kayu_tua, 0.006)
kotak((1.2, 0.09, 0.05), (-1.0, 2.5, 2.1), kayu_tua, 0.006)
kotak((1.4, 0.26, 0.05), (-1.0, 2.31, 1.455), kayu, 0.012)
silinder(0.05, 0.08, (-0.62, 2.3, 1.52), putih, tumpul=0.012)
for dx, dz, r in ((0, 0.075, 0.05), (-0.035, 0.06, 0.04), (0.04, 0.06, 0.04)):
    bola(r, (-0.62 + dx, 2.3, 1.56 + dz), bahan("#4f9a4a", 0.8), (1, 1, 1.3))
silinder(0.034, 0.06, (-1.42, 2.3, 1.49), tosca, tumpul=0.008)
# langit di balik jendela, gambarnya dilukis di JavaScript
langit = layar("layar_langit", 3.2, 2.0, (-1.0, 3.2, 1.8))
langit.data.materials.clear()
langit.data.materials.append(bahan("#ff9a5a", 0.5, 0.0, 2.2))
# rak dengan buku dan lipatan kaos
for z in (2.15, 2.75):
    kotak((1.5, 0.34, 0.05), (1.9, 2.24, z), kayu, 0.012)
x = 1.25
while x < 1.95:
    t = random.uniform(0.28, 0.42)
    w = random.uniform(0.055, 0.1)
    kotak((w, 0.24, t), (x + w / 2, 2.24, 2.775 + t / 2), random.choice([lime, tosca, ungu, jingga, putih, arang]), 0.007)
    x += w + 0.008
bola(0.12, (2.35, 2.24, 2.9), perak)
for tumpuk, x in enumerate((1.45, 2.0, 2.5)):
    for i in range(4 - tumpuk % 2):
        kotak((0.4, 0.28, 0.075), (x, 2.24, 2.215 + i * 0.08), [putih, arang, lime, tosca, jingga][(i + tumpuk * 2) % 5], 0.028)
# rel gantungan kaos di dinding kiri
batang((-3.38, -1.35, 2.35), (-3.38, 0.75, 2.35), 0.022, perak)
for y in (-1.35, 0.75):
    batang((-3.5, y, 2.35), (-3.36, y, 2.35), 0.022, perak)
for i, c in enumerate(["#ece9e0", "#17181a", "#cdf000", "#7d5cf0", "#12bfae"]):
    y = -1.1 + i * 0.42
    batang((-3.38, y, 2.35), (-3.38, y, 2.22), 0.008, perak)
    kaos((-3.40, y, 1.9), c, 1.0, (math.radians(90), 0, math.radians(68)))

# tanaman lantai
silinder(0.23, 0.42, (-3.05, 1.95, 0.22), putih)
for i in range(16):
    a = random.uniform(0, math.tau)
    r = random.uniform(0.04, 0.27)
    z = random.uniform(0.65, 1.35)
    ujung = (-3.05 + math.cos(a) * r, 1.95 + math.sin(a) * r, z)
    batang((-3.05, 1.95, 0.4), ujung, 0.008, bahan("#37622f", 0.8))
    bola(0.13, ujung, bahan(random.choice(["#3f8a45", "#57a353", "#2f6d38"]), 0.75), (1, 0.75, 0.3))
    bpy.context.object.rotation_euler = (random.uniform(-0.6, 0.6), random.uniform(-0.6, 0.6), a)

# ---------------------------------------------------------------- server (data)
sx, sy = 0.55, 1.9
kotak((0.78, 0.72, 1.5), (sx, sy, 0.8), hitam, 0.04)
for i in range(5):
    z = 0.3 + i * 0.26
    kotak((0.66, 0.03, 0.2), (sx, sy - 0.37, z), arang, 0.01)
    for k in range(5):
        kotak((0.025, 0.012, 0.09), (sx - 0.02 + k * 0.055, sy - 0.39, z), hitam, 0.003)
for x in (sx - 0.3, sx + 0.3):
    for y in (sy - 0.26, sy + 0.26):
        silinder(0.045, 0.07, (x, y, 0.04), perak)
lampu_server = []
for i in range(5):
    for k in range(3):
        me = layar("lampu_%d_%d" % (i, k), 0.032, 0.032, (sx - 0.27 + k * 0.058, sy - 0.40, 0.3 + i * 0.26))
        lampu_server.append(me)
# kabel dari server ke meja
for a, z in (((sx - 0.39, sy, 0.5), (-0.1, 2.2, 0.05)), ((-0.1, 2.2, 0.05), (-0.26, 2.15, 0.9))):
    batang(a, z, 0.018, tosca)

# ---------------------------------------------------------------- mesin sablon
aktif = "mesin"
MX, MY = 2.05, -0.15
cat, besi = bahan("#e8e6de", 0.4, 0.2), bahan("#9ba0a8", 0.35, 0.85)
silinder(0.52, 0.09, (MX, MY, 0.065), hitam, sisi=48)
silinder(0.11, 0.95, (MX, MY, 0.58), besi)
silinder(0.2, 0.14, (MX, MY, 0.86), cat)
silinder(0.17, 0.1, (MX, MY, 1.16), cat)
silinder(0.06, 0.2, (MX, MY, 1.28), besi)
bola(0.085, (MX, MY, 1.4), lime)
WARNA_KAOS = ["#cdf000", "#ece9e0", "#7d5cf0", "#12bfae"]
for i in range(4):
    a = math.radians(-90 + i * 90)
    ux, uy = math.cos(a), math.sin(a)
    # papan alas kaos
    batang((MX, MY, 0.86), (MX + ux * 0.62, MY + uy * 0.62, 0.86), 0.04, besi)
    px, py = MX + ux * 0.86, MY + uy * 0.86
    kotak((0.52, 0.66, 0.05), (px, py, 0.9), hitam, 0.025, (0, 0, a + math.pi / 2))
    kaos((px, py, 0.928), WARNA_KAOS[i], 0.86, (0, 0, a + math.pi / 2))
    # bingkai screen di atasnya
    z = 1.19 if i == 0 else 1.34
    batang((MX, MY, 1.16), (MX + ux * 0.52, MY + uy * 0.52, z), 0.028, besi)
    for dx, dy, w, h in ((0, 0.25, 0.52, 0.045), (0, -0.25, 0.52, 0.045), (0.24, 0, 0.045, 0.5), (-0.24, 0, 0.045, 0.5)):
        c, s = math.cos(a + math.pi / 2), math.sin(a + math.pi / 2)
        kotak((w, h, 0.05), (px + dx * c - dy * s, py + dx * s + dy * c, z), cat if i else lime, 0.012, (0, 0, a + math.pi / 2))
# meja tinta di samping mesin
kotak((0.5, 0.8, 0.06), (3.1, 0.95, 0.74), kayu, 0.018)
for x in (2.9, 3.3):
    for y in (0.62, 1.28):
        kotak((0.05, 0.05, 0.72), (x, y, 0.37), hitam, 0.01)
for i, c in enumerate(["#cdf000", "#12bfae", "#7d5cf0", "#ff8a3c"]):
    y = 0.68 + i * 0.18
    silinder(0.075, 0.15, (3.1, y, 0.845), perak)
    silinder(0.066, 0.012, (3.1, y, 0.922), bahan(c, 0.25))

# cetakan di kaos depan dan rakel digerakkan dari JavaScript
layar("layar_cetak", 0.27, 0.24, (MX, MY - 0.86, 0.956), (math.radians(-90), 0, 0))
aktif = "ruang"
rakel_bagian = []
sebelum = len(kelompok["ruang"])
kotak((0.34, 0.035, 0.07), (0, 0, 0.035), bahan("#ff8a3c", 0.5), 0.008)
kotak((0.28, 0.06, 0.055), (0, 0, 0.095), kayu, 0.018)
rakel_bagian = kelompok["ruang"][sebelum:]
del kelompok["ruang"][sebelum:]


def gabung(objek, nama):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objek:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objek[0]
    bpy.ops.object.join()
    o = bpy.context.object
    o.name = o.data.name = nama
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return o


rakel = gabung(rakel_bagian, "rakel")
rakel.location = (MX, MY - 0.86, 1.19)

# ---------------------------------------------------------------- jam dinding dan headphone
silinder(0.25, 0.05, (0.38, 2.38, 2.55), hitam, (math.pi / 2, 0, 0))
silinder(0.215, 0.012, (0.38, 2.35, 2.55), putih, (math.pi / 2, 0, 0))
for i in range(12):
    a = i / 12 * math.tau
    bola(0.009, (0.38 + math.sin(a) * 0.175, 2.342, 2.55 + math.cos(a) * 0.175), arang)
JAM = (0.38, 2.55)


def jarum(nama, panjang, lebar, y, b):
    """Jarum terpisah dari bangunan; titik putarnya di tengah jam."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(JAM[0], y, JAM[1]))
    o = bpy.context.object
    o.name = o.data.name = nama
    o.scale = (lebar, 0.004, panjang)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for v in o.data.vertices:
        v.co.z += panjang / 2 - 0.012
    o.data.materials.append(b)
    return o


jarum("jarum_jam", 0.115, 0.014, 2.338, hitam)
jarum("jarum_menit", 0.165, 0.010, 2.333, hitam)
jarum("jarum_detik", 0.185, 0.004, 2.328, lime)
bola(0.016, (0.38, 2.322, 2.55), lime)
# headphone di atas server
for sisi in (-1, 1):
    silinder(0.085, 0.07, (sx + sisi * 0.15, sy - 0.05, 1.645), hitam, (0, math.pi / 2, 0), tumpul=0.025)
    silinder(0.05, 0.078, (sx + sisi * 0.15, sy - 0.05, 1.645), lime, (0, math.pi / 2, 0), tumpul=0.012)
lama = (sx - 0.16, sy - 0.05, 1.68)
for i in range(1, 17):
    a = math.pi - i / 16 * math.pi
    titik = (sx + math.cos(a) * 0.16, sy - 0.05, 1.68 + math.sin(a) * 0.15)
    batang(lama, titik, 0.018, arang)
    bola(0.018, titik, arang)
    lama = titik

# ---------------------------------------------------------------- lampu tumblr
# kawat menyusuri atas dinding kiri lalu dinding belakang, bohlamnya terpisah supaya bisa berkedip
JALUR = [(-3.46, -2.3, 3.2), (-3.46, -0.8, 3.2), (-3.46, 0.7, 3.2), (-3.46, 2.2, 3.2),
         (-3.0, 2.37, 3.2), (-1.8, 2.37, 3.2), (-0.6, 2.37, 3.2), (0.6, 2.37, 3.2)]
kawat = bahan("#2b2d31", 0.5)
nomor = 0
for (ax, ay, az), (bx, by, bz) in zip(JALUR, JALUR[1:]):
    panjang = math.dist((ax, ay), (bx, by))
    langkah = max(10, int(panjang * 9))
    lama = None
    for i in range(langkah + 1):
        u = i / langkah
        titik = (ax + (bx - ax) * u, ay + (by - ay) * u, az - 0.2 * math.sin(u * math.pi))
        if lama:
            batang(lama, titik, 0.006, kawat)
        lama = titik
    for k in range(1, max(2, int(panjang / 0.42))):
        u = k / max(2, int(panjang / 0.42))
        x, y = ax + (bx - ax) * u, ay + (by - ay) * u
        z = az - 0.2 * math.sin(u * math.pi) - 0.035
        o = bola(0.03, (x, y, z), bahan("#ffd9a0", 0.4, 0.0, 14.0))
        kelompok[aktif].remove(o)
        o.name = o.data.name = "bohlam_%d" % nomor
        nomor += 1

# ---------------------------------------------------------------- kucing tidur di karpet (dipanggang terpisah agar bisa bernapas)
aktif = "kucing"
KX, KY, ARAH = -0.85, -0.5, math.radians(-35)
bulu, krem_bulu = bahan("#e9a35c", 0.9), bahan("#f4e6cf", 0.9)
loreng, gelap_bulu = bahan("#c47a34", 0.9), bahan("#3b2214", 0.5)
hidung = bahan("#e7889a", 0.6)


def kc(x, y, z=0.0):
    """Koordinat badan kucing (kepala ke +x) menjadi koordinat ruangan."""
    c, sn = math.cos(ARAH), math.sin(ARAH)
    return (KX + x * c - y * sn, KY + x * sn + y * c, 0.046 + z)


def elips(jari, x, y, z, gepeng, b):
    o = bola(jari, kc(x, y, z), b, gepeng)
    o.rotation_euler = (0, 0, ARAH)
    return o


elips(0.25, 0, 0, 0.14, (1.36, 0.96, 0.6), bulu)
elips(0.17, -0.15, -0.06, 0.13, (1.0, 1.0, 0.85), bulu)
elips(0.15, 0.17, 0.0, 0.11, (1.0, 0.95, 0.8), krem_bulu)
elips(0.13, 0.31, 0.04, 0.15, (1.0, 1.0, 0.88), bulu)
elips(0.045, 0.40, 0.04, 0.125, (1.0, 1.15, 0.8), krem_bulu)
elips(0.045, 0.36, -0.09, 0.05, (1.6, 1.0, 0.8), krem_bulu)
elips(0.045, 0.36, 0.10, 0.05, (1.6, 1.0, 0.8), krem_bulu)
for sisi in (-1, 1):
    elips(0.018, 0.424, 0.04 + sisi * 0.052, 0.168, (0.4, 1.6, 0.35), gelap_bulu)
    bpy.ops.mesh.primitive_cone_add(radius1=0.045, depth=0.075, vertices=24,
                                    location=kc(0.285, 0.04 + sisi * 0.078, 0.262),
                                    rotation=(-sisi * 0.32, 0, ARAH))
    telinga = bpy.context.object
    halus(telinga)
    daftar(telinga, bulu)
elips(0.014, 0.447, 0.04, 0.135, (1.0, 1.2, 0.8), hidung)
for x in (-0.2, -0.08, 0.04):
    elips(0.085, x, 0, 0.14 + 0.15 * math.sqrt(max(0, 1 - (x / 0.34) ** 2)) - 0.005, (0.18, 1.5, 0.32), loreng)
ekor = [(-0.30, -0.02), (-0.35, -0.14), (-0.29, -0.26), (-0.13, -0.32), (0.08, -0.31), (0.24, -0.26), (0.34, -0.2)]
for (ax, ay), (bx, by) in zip(ekor, ekor[1:]):
    batang(kc(ax, ay, 0.045), kc(bx, by, 0.045), 0.036, bulu)
for i, (x, y) in enumerate(ekor):
    bola(0.036, kc(x, y, 0.045), krem_bulu if i == len(ekor) - 1 else bulu)
aktif = "ruang"

# ---------------------------------------------------------------- paket kiriman dekat mesin sablon
kraft_p, selotip = bahan("#b98c5c", 0.85), bahan("#e2d2ae", 0.6)


def paket(ukuran, x, y, putar, tumpuk=0.0):
    p, q, r = ukuran
    z = r / 2 + tumpuk
    kotak(ukuran, (x, y, z), kraft_p, 0.02, (0, 0, putar))
    kotak((p * 1.02, 0.07, 0.006), (x, y, z + r / 2 + 0.001), selotip, 0.002, (0, 0, putar))
    c, sn = math.cos(putar), math.sin(putar)
    # stiker lime di sisi depan
    silinder(0.045, 0.006, (x + (-q / 2 - 0.002) * -sn, y + (-q / 2 - 0.002) * c, z), lime, (math.pi / 2, 0, putar), tumpul=0)
    kotak((0.12, 0.006, 0.05), (x + (-q / 2 - 0.003) * -sn + 0.12 * c, y + (-q / 2 - 0.003) * c + 0.12 * sn, z - 0.03), putih, 0.002, (0, 0, putar))


paket((0.56, 0.42, 0.40), 3.22, -1.1, math.radians(8))
paket((0.46, 0.36, 0.28), 3.2, -1.08, math.radians(-12), 0.4)
paket((0.5, 0.38, 0.26), 2.66, -1.5, math.radians(22))

# ---------------------------------------------------------------- benda menyala dipisah dari tekstur panggang
# (tetap menerangi sekitarnya saat dipanggang, tapi tidak ikut diredupkan saat malam)


def lepaskan(o, nama):
    kelompok[aktif].remove(o)
    o.name = o.data.name = nama
    return o


# ---------------------------------------------------------------- polaroid dijepit di kawat lampu
# (latar foto, tanah, matahari)
FOTO = [("#ff9a5a", "#6e3b5a", "#ffe9a8"), ("#7fb8ff", "#2f8f6a", "#fff3b0"), ("#2a2f6b", "#14163a", "#f2efe4"),
        ("#cdf000", "#3a4a12", "#fffbe0"), ("#e86f9a", "#5a2b6b", "#ffe6f2")]
jepit = bahan("#c99a62", 0.6)
benang = bahan("#d8cbb3", 0.9)
nomor_foto = 0
for (ax, ay, az), (bx, by, bz) in zip(JALUR, JALUR[1:]):
    if ay == by == 2.37:
        wajah = "belakang"
        a_awal, a_akhir = ax, bx
    elif ax == bx == -3.46:
        wajah = "kiri"
        a_awal, a_akhir = ay, by
    else:
        continue
    jumlah = max(2, int(abs(a_akhir - a_awal) / 0.42))
    for k in range(jumlah):
        if k % 2:
            continue
        u = (k + 0.5) / jumlah
        along = a_awal + (a_akhir - a_awal) * u
        if wajah == "belakang" and -1.78 < along < -0.22:
            continue  # tidak menutupi jendela
        zk = az - 0.2 * math.sin(u * math.pi)  # titik kawat
        zc = zk - 0.24
        t = random.uniform(-0.14, 0.14)
        c, sn = math.cos(t), math.sin(t)

        def titik(dx, dz, kedalaman):
            """Posisi dunia dari koordinat polaroid (sepanjang dinding, tegak, menjauhi dinding)."""
            if wajah == "belakang":
                return (along + dx * c + dz * sn, 2.4 - kedalaman, zc - dx * sn + dz * c)
            return (-3.5 + kedalaman, along + dx * c - dz * sn, zc + dx * sn + dz * c)

        def papan(ukuran, dx, dz, kedalaman, b, tumpul):
            """Kotak setebal 'ukuran[1]' yang menempel di dinding dan ikut miring."""
            lebar, tebal, tinggi = ukuran
            if wajah == "belakang":
                return kotak((lebar, tebal, tinggi), titik(dx, dz, kedalaman), b, tumpul, (0, t, 0))
            return kotak((tebal, lebar, tinggi), titik(dx, dz, kedalaman), b, tumpul, (t, 0, 0))

        bg, tanah, mt = FOTO[nomor_foto % len(FOTO)]
        nomor_foto += 1
        papan((0.22, 0.008, 0.27), 0, 0, 0.044, putih, 0.004)
        papan((0.17, 0.005, 0.165), 0, 0.02, 0.049, bahan(bg, 0.7), 0.002)
        papan((0.17, 0.004, 0.07), 0, -0.03, 0.052, bahan(tanah, 0.8), 0.002)
        sx, sy_, sz = titik(0.035, 0.045, 0.052)
        silinder(0.032, 0.004, (sx, sy_, sz), bahan(mt, 0.5),
                 (math.pi / 2, 0, 0) if wajah == "belakang" else (0, math.pi / 2, 0))
        papan((0.03, 0.018, 0.06), 0, 0.135, 0.038, jepit, 0.004)
        px, py_, pz = titik(0, 0.155, 0.034)
        if wajah == "belakang":
            batang((along, 2.37, zk), (px, py_, pz), 0.0035, benang)
        else:
            batang((-3.46, along, zk), (px, py_, pz), 0.0035, benang)

# ---------------------------------------------------------------- LED di bawah meja dan server (lime menyala)
nyala_lime = bahan("#cdf000", 0.4, 0.0, 9.0)
lepaskan(kotak((2.6, 0.02, 0.016), (-1.5, 1.23, 0.925), nyala_lime, 0.004), "led_meja")
lepaskan(kotak((0.7, 0.02, 0.016), (sx, sy - 0.375, 0.065), nyala_lime, 0.004), "led_server")

# ---------------------------------------------------------------- pemutar piringan hitam
kotak((1.7, 0.42, 0.52), (2.05, 2.1, 0.26), kayu_tua, 0.02)
for x in (1.35, 2.75):
    kotak((0.05, 0.38, 0.05), (x, 2.1, 0.545), kayu_tua, 0.01)
kotak((0.64, 0.38, 0.05), (1.95, 2.1, 0.545), arang, 0.012)
silinder(0.19, 0.012, (1.95, 2.08, 0.576), hitam)
batang((2.17, 2.22, 0.58), (2.17, 2.22, 0.62), 0.022, perak)
batang((2.17, 2.22, 0.62), (1.99, 2.04, 0.605), 0.006, perak)
kotak((0.05, 0.03, 0.012), (1.98, 2.03, 0.603), hitam, 0.004, (0, 0, 0.8))
for i, x in enumerate((1.45, 2.6)):
    kotak((0.3, 0.28, 0.46), (x, 2.1, 0.75), hitam, 0.02)
    silinder(0.095, 0.014, (x, 1.955, 0.68), arang, (math.pi / 2, 0, 0))
    silinder(0.04, 0.014, (x, 1.953, 0.85), arang, (math.pi / 2, 0, 0))
    silinder(0.025, 0.016, (x, 1.95, 0.68), perak, (math.pi / 2, 0, 0))


def lepas(nama, jari, tinggi, posisi, b):
    """Benda lepas (tidak dipanggang) supaya JavaScript bisa memutarnya."""
    bpy.ops.mesh.primitive_cylinder_add(radius=jari, depth=tinggi, vertices=48, location=posisi)
    o = bpy.context.object
    o.name = o.data.name = nama
    halus(o)
    o.data.materials.append(b)
    return o


lepas("piringan", 0.17, 0.008, (1.95, 2.08, 0.587), hitam)
lepas("piringan_label", 0.055, 0.010, (1.95, 2.08, 0.589), lime)
# pemutar piringan di atasnya tidak boleh tertimpa panggang: lepas() tidak masuk kelompok

# ---------------------------------------------------------------- neon sign </> di dinding
neon_lime = bahan("#cdf000", 0.4, 0.0, 16.0)
neon_ungu = bahan("#a98bff", 0.4, 0.0, 14.0)
NX, NZ = 2.0, 1.62
kotak((1.3, 0.03, 0.7), (NX, 2.385, NZ), bahan("#1b1c20", 0.6), 0.015)
for dx in (-0.55, 0.55):
    for dz in (-0.28, 0.28):
        batang((NX + dx, 2.37, NZ + dz), (NX + dx, 2.355, NZ + dz), 0.012, perak)


NEON_N = [0]


def neon(a, z, m):
    for o in (batang((a[0], 2.352, a[1]), (z[0], 2.352, z[1]), 0.015, m),
              bola(0.015, (a[0], 2.352, a[1]), m),
              bola(0.015, (z[0], 2.352, z[1]), m)):
        lepaskan(o, "neon_%d" % NEON_N[0])
        NEON_N[0] += 1


neon((NX - 0.5, NZ), (NX - 0.3, NZ + 0.2), neon_lime)
neon((NX - 0.5, NZ), (NX - 0.3, NZ - 0.2), neon_lime)
neon((NX + 0.5, NZ), (NX + 0.3, NZ + 0.2), neon_lime)
neon((NX + 0.5, NZ), (NX + 0.3, NZ - 0.2), neon_lime)
neon((NX + 0.07, NZ - 0.24), (NX - 0.07, NZ + 0.24), neon_ungu)

# ---------------------------------------------------------------- tanaman besar di pojok kanan
daun_t = bahan("#3f8f46", 0.8)
daun_m = bahan("#58ad4f", 0.8)
silinder(0.17, 0.3, (3.2, 2.0, 0.15), krem, tumpul=0.03)
silinder(0.15, 0.03, (3.2, 2.0, 0.31), bahan("#3b2214", 0.9))
random.seed(7)
for i in range(9):
    a = i / 9 * math.tau + random.uniform(-0.2, 0.2)
    h = random.uniform(0.55, 1.15)
    ex, ey = 3.2 + math.cos(a) * random.uniform(0.12, 0.3), 2.0 + math.sin(a) * random.uniform(0.1, 0.25)
    batang((3.2, 2.0, 0.32), (ex, ey, 0.32 + h), 0.012, daun_t)
    bola(0.13, (ex, ey, 0.32 + h + 0.08), daun_m if i % 2 else daun_t, (0.55, 0.9, 1.7))

# ---------------------------------------------------------------- pojok kopi (Warkop Konco)
aktif = "kopi"
hijau, hijau_tua = bahan("#2f7d32", 0.55), bahan("#1f5622", 0.65)
krim_kopi, krom = bahan("#efe3cc", 0.5), bahan("#d3d6dc", 0.22, 0.9)
kopi_pekat, kraft = bahan("#3a1f14", 0.35), bahan("#b08657", 0.85)
MEJA = 0.93
# meja bar
kotak((0.56, 1.7, 0.83), (-3.19, -1.35, 0.43), hijau, 0.03)
for i in range(11):
    kotak((0.012, 0.05, 0.7), (-2.903, -2.1 + i * 0.15, 0.43), hijau_tua, 0.004)
kotak((0.66, 1.82, 0.07), (-3.17, -1.35, MEJA - 0.035), kayu, 0.02)
kotak((0.50, 1.7, 0.05), (-3.19, -1.35, 0.04), hitam, 0.01)
# mesin espresso, menghadap ke ruangan (+X)
ey = -0.78
kotak((0.30, 0.46, 0.30), (-3.24, ey, MEJA + 0.25), krim_kopi, 0.05)
kotak((0.34, 0.48, 0.07), (-3.22, ey, MEJA + 0.055), krom, 0.02)
kotak((0.32, 0.48, 0.035), (-3.23, ey, MEJA + 0.42), krom, 0.012)
for dy in (-0.225, 0.225):
    batang((-3.37, ey + dy, MEJA + 0.47), (-3.09, ey + dy, MEJA + 0.47), 0.008, krom)
for dy in (-0.13, 0.02, 0.15):
    silinder(0.038, 0.07, (-3.27, ey + dy, MEJA + 0.475), putih)
silinder(0.062, 0.06, (-3.065, ey - 0.02, MEJA + 0.25), krom)
silinder(0.045, 0.045, (-3.065, ey - 0.02, MEJA + 0.205), hitam)
batang((-3.05, ey - 0.02, MEJA + 0.2), (-2.91, ey - 0.07, MEJA + 0.19), 0.019, hitam)
for dy in (-0.16, 0.15):
    silinder(0.032, 0.035, (-3.075, ey + dy, MEJA + 0.32), hitam, (0, math.pi / 2, 0), tumpul=0.012)
silinder(0.045, 0.012, (-3.085, ey + 0.12, MEJA + 0.21), putih, (0, math.pi / 2, 0))
batang((-3.087, ey + 0.12, MEJA + 0.21), (-3.078, ey + 0.145, MEJA + 0.23), 0.004, bahan("#e0442f", 0.5))
batang((-3.09, ey + 0.19, MEJA + 0.24), (-2.99, ey + 0.23, MEJA + 0.13), 0.01, krom)
kotak((0.14, 0.30, 0.02), (-3.01, ey, MEJA + 0.095), bahan("#44474d", 0.3, 0.8), 0.006)
# cangkir di bawah corong
silinder(0.048, 0.075, (-3.01, ey - 0.02, MEJA + 0.143), putih, tumpul=0.012)
silinder(0.04, 0.008, (-3.01, ey - 0.02, MEJA + 0.178), bahan("#8a5a30", 0.4))
# es kopi susu gula aren
gy = -1.2
silinder(0.072, 0.05, (-3.03, gy, MEJA + 0.027), bahan("#6b3515", 0.25), tumpul=0.012)
silinder(0.078, 0.10, (-3.03, gy, MEJA + 0.10), bahan("#e6c9a0", 0.3), tumpul=0.006)
silinder(0.083, 0.07, (-3.03, gy, MEJA + 0.183), kopi_pekat, tumpul=0.008)
for dx, dy, p in ((0.02, 0.015, 0.4), (-0.025, -0.02, 1.1), (0.0, 0.03, 2.0)):
    kotak((0.045, 0.045, 0.045), (-3.03 + dx, gy + dy, MEJA + 0.235), bahan("#cfeaf5", 0.1), 0.012, (0.3, 0.2, p))
batang((-3.03, gy, MEJA + 0.06), (-3.0, gy - 0.07, MEJA + 0.37), 0.011, bahan("#57b44a", 0.4))
for i in range(9):
    a = i * 2.4
    bola(0.016, (-3.03 + math.cos(a) * 0.068, gy + math.sin(a) * 0.068, MEJA + 0.02 + (i % 3) * 0.012), bahan("#1c0e08", 0.3))
# gelas bawa pulang
for dx, dy in ((-0.0, 0.0), (-0.1, -0.13)):
    px, py = -3.26 + dx * 0.5, -1.27 + dy
    silinder(0.062, 0.18, (px, py, MEJA + 0.09), putih, tumpul=0.01)
    silinder(0.066, 0.07, (px, py, MEJA + 0.085), hijau, tumpul=0.006)
    silinder(0.07, 0.028, (px, py, MEJA + 0.192), hitam, tumpul=0.009)
# kantong biji kopi dan bijinya
kotak((0.17, 0.24, 0.34), (-3.28, -2.08, MEJA + 0.17), kraft, 0.045)
kotak((0.12, 0.22, 0.05), (-3.28, -2.08, MEJA + 0.36), kraft, 0.015)
kotak((0.008, 0.16, 0.13), (-3.19, -2.08, MEJA + 0.17), krim_kopi, 0.003)
silinder(0.035, 0.006, (-3.184, -2.08, MEJA + 0.17), hijau, (0, math.pi / 2, 0))
for i in range(14):
    bola(0.017, (random.uniform(-3.1, -2.93), random.uniform(-2.12, -1.95), MEJA + 0.012), kopi_pekat, (1.35, 0.9, 0.7))
# iPhone besar berisi aplikasi Warkop Konco
hadap = math.radians(78)
datar(0.2, 0.26, 0.05, 0.03, (-3.06, -1.66, MEJA), kayu_tua, tumpul=0.01)
iphone((-3.05, -1.66, MEJA + 0.375), math.radians(-10), hadap, "layar_kopi", 1.45)
# papan nama di dinding
kotak((0.05, 0.86, 0.56), (-3.485, -1.93, 2.18), kayu, 0.016)
layar("layar_papan_kopi", 0.78, 0.48, (-3.452, -1.93, 2.18), (0, 0, math.pi / 2))
# bangku bar
silinder(0.17, 0.07, (-2.55, -2.12, 0.62), kayu, tumpul=0.02)
for a in range(3):
    r = a / 3 * math.tau + 0.4
    batang((-2.55, -2.12, 0.58), (-2.55 + math.cos(r) * 0.17, -2.12 + math.sin(r) * 0.17, 0.03), 0.02, hitam)
aktif = "ruang"

# ---------------------------------------------------------------- cahaya
dunia = bpy.data.worlds.new("dunia")
scene.world = dunia
dunia.use_nodes = True
dunia.node_tree.nodes["Background"].inputs["Color"].default_value = (0.55, 0.62, 0.75, 1)
dunia.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.35


def cahaya(jenis, posisi, daya, c, ukuran=1.0, arah=None):
    d = bpy.data.lights.new("l", jenis)
    d.energy = daya
    d.color = c
    if jenis == "AREA":
        d.size = ukuran
    else:
        d.shadow_soft_size = ukuran
    o = bpy.data.objects.new("l", d)
    scene.collection.objects.link(o)
    o.location = posisi
    if arah:
        o.rotation_euler = (Vector(arah) - Vector(posisi)).to_track_quat("-Z", "Y").to_euler()
    return o


cahaya("AREA", (1.8, -3.2, 4.6), 150, (1.0, 0.94, 0.85), 2.2, (-0.3, 0.8, 0.6))
cahaya("AREA", (-3.0, -2.4, 2.4), 35, (0.55, 0.75, 1.0), 1.6, (-1.0, 0.8, 1.0))
cahaya("POINT", (-2.15, 1.68, ATAS + 0.62), 16, (1.0, 0.66, 0.35), 0.07)
cahaya("AREA", (3.1, 1.6, 2.9), 26, (0.62, 0.45, 1.0), 0.9, (1.8, 0.2, 0.8))
cahaya("AREA", (-0.4, 2.1, 3.2), 9, (0.8, 1.0, 0.1), 0.5, (-0.4, 2.4, 1.6))
cahaya("AREA", (-0.2, 5.2, 3.0), 420, (1.0, 0.6, 0.28), 1.3, (-1.45, 1.0, 0.6))
cahaya("AREA", (NX, 1.9, NZ), 14, (0.82, 1.0, 0.25), 0.5, (NX, 2.4, NZ))
cahaya("AREA", (-2.3, -1.4, 2.6), 14, (1.0, 0.78, 0.52), 0.6, (-3.2, -1.3, 1.0))

# ---------------------------------------------------------------- panggang
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 24 if CEPAT else 192
scene.cycles.max_bounces = 4
scene.render.bake.margin = 6
bpy.context.view_layer.update()


def panggang(nama, sisi):
    o = gabung(kelompok[nama], nama)
    pilih(o)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.0015, area_weight=0.0)
    bpy.ops.uv.average_islands_scale()
    bpy.ops.uv.pack_islands(margin=0.0015)
    bpy.ops.object.mode_set(mode="OBJECT")
    gambar = bpy.data.images.new(nama + "_cahaya", sisi, sisi, alpha=False)
    for slot in o.material_slots:
        # bahan dipakai bersama antar kelompok: salin agar tiap kelompok punya sasaran sendiri
        slot.material = slot.material.copy()
        n = slot.material.node_tree.nodes
        t = n.get("panggang") or n.new("ShaderNodeTexImage")
        t.name = "panggang"
        t.image = gambar
        for x in n:
            x.select = False
        t.select = True
        n.active = t
    return o, gambar


hasil = []
rakel.hide_render = True
for nama, sisi in (("ruang", 3072), ("mesin", 1536), ("kopi", 1536), ("kucing", 512)):
    hasil.append(panggang(nama, sisi // 2 if CEPAT else sisi))
for o, gambar in hasil:
    pilih(o)
    print("memanggang", o.name, gambar.size[0], flush=True)
    bpy.ops.object.bake(type="COMBINED")
rakel.hide_render = False
# rakel dipanggang terpisah agar warnanya ikut terang
kelompok["rakel"] = [rakel]
o_r, g_r = panggang("rakel", 256)
pilih(o_r)
bpy.ops.object.bake(type="COMBINED")
hasil.append((o_r, g_r))

# ganti semua bahan dengan satu tekstur hasil panggang
for o, gambar in hasil:
    gambar.filepath_raw = os.path.join(bpy.app.tempdir, gambar.name + ".jpg")
    gambar.file_format = "JPEG"
    gambar.save()
    m = bpy.data.materials.new(o.name + "_jadi")
    m.use_nodes = True
    n = m.node_tree.nodes
    t = n.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(gambar.filepath_raw)
    t.image.pack()
    m.node_tree.links.new(t.outputs["Color"], n["Principled BSDF"].inputs["Base Color"])
    o.data.materials.clear()
    o.data.materials.append(m)

for o in list(scene.collection.objects):
    if o.type == "LIGHT":
        bpy.data.objects.remove(o)
os.makedirs(KELUAR, exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=os.path.join(KELUAR, "studio.glb"),
    export_format="GLB",
    export_image_format="JPEG",
    export_jpeg_quality=90,
    export_normals=False,
    export_apply=True,
)
print("SELESAI", os.path.getsize(os.path.join(KELUAR, "studio.glb")), flush=True)
