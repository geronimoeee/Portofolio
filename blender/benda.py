"""Membuat benda 3D tambahan untuk portofolio: mesin arcade, printer struk,
lemari koleksi, kamera, piringan hitam, dan sepatu. Hasil: assets/3d/benda.glb.
Cahaya dihitung di browser, jadi tidak ada proses panggang.

Jalankan:  blender --background --python blender/benda.py
"""

import math
import os

import bpy
from mathutils import Vector

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def warna(hexa):
    h = hexa.lstrip("#")
    return tuple(linear(int(h[i : i + 2], 16) / 255) for i in (0, 2, 4)) + (1.0,)


_bahan = {}


def bahan(hexa, kasar=0.5, logam=0.0, nyala=0.0):
    kunci = (hexa, kasar, logam, nyala)
    if kunci not in _bahan:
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
    return _bahan[kunci]


def pilih(o):
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o


def halus(o):
    pilih(o)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))


def tumpulkan(o, lebar):
    pilih(o)
    m = o.modifiers.new("tumpul", "BEVEL")
    m.width = lebar
    m.segments = 7 if lebar > 0.012 else 4
    m.limit_method = "ANGLE"
    bpy.ops.object.modifier_apply(modifier=m.name)
    halus(o)


def kotak(ukuran, posisi, b, tumpul=0.02, putar=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=posisi, rotation=putar)
    o = bpy.context.object
    o.scale = ukuran
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if tumpul:
        tumpulkan(o, min(tumpul, min(ukuran) * 0.45))
    o.data.materials.append(b)
    return o


def silinder(jari, tinggi, posisi, b, putar=(0, 0, 0), sisi=40, tumpul=0.008):
    sisi = max(48, sisi * 2) if jari > 0.05 else max(32, sisi)
    bpy.ops.mesh.primitive_cylinder_add(radius=jari, depth=tinggi, location=posisi, rotation=putar, vertices=sisi)
    o = bpy.context.object
    if tumpul:
        tumpulkan(o, min(tumpul, jari * 0.4, tinggi * 0.4))
    else:
        halus(o)
    o.data.materials.append(b)
    return o


def bola(jari, posisi, b, gepeng=(1, 1, 1)):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=jari, subdivisions=4, location=posisi)
    o = bpy.context.object
    o.scale = gepeng
    halus(o)
    o.data.materials.append(b)
    return o


def cincin(jari, tebal, posisi, b, putar=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=jari, minor_radius=tebal, location=posisi, rotation=putar,
                                     major_segments=96, minor_segments=18)
    o = bpy.context.object
    halus(o)
    o.data.materials.append(b)
    return o


def prisma(titik, x0, x1, b, tumpul=0.015):
    """Profil 2D (a, z) yang ditarik sepanjang sumbu X; a adalah koordinat Y."""
    n = len(titik)
    v = [(x0, y, z) for y, z in titik] + [(x1, y, z) for y, z in titik]
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))]
    f += [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    me = bpy.data.meshes.new("prisma")
    me.from_pydata(v, [], f)
    o = bpy.data.objects.new("prisma", me)
    scene.collection.objects.link(o)
    pilih(o)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    if tumpul:
        tumpulkan(o, tumpul)
    o.data.materials.append(b)
    return o


def lembar(titik, y0, y1, b, tumpul=0.02):
    """Profil 2D (x, z) yang ditarik sepanjang sumbu Y."""
    o = prisma(titik, y0, y1, b, 0)
    for v in o.data.vertices:
        v.co = (v.co.y, v.co.x, v.co.z)
    pilih(o)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    if tumpul:
        tumpulkan(o, tumpul)
    return o


def lunakkan(o, butir=0.011, ulang=6):
    """Membulatkan bentuk bersudut: jala dibuat ulang merata, lalu dihaluskan."""
    pilih(o)
    m = o.modifiers.new("jala", "REMESH")
    m.mode = "VOXEL"
    m.voxel_size = butir
    bpy.ops.object.modifier_apply(modifier=m.name)
    m = o.modifiers.new("lunak", "SMOOTH")
    m.factor = 0.6
    m.iterations = ulang
    bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.ops.object.shade_smooth()
    return o


def layar(nama, lebar, tinggi, posisi, putar=(0, 0, 0), b=None):
    """Bidang ber-UV menghadap -Y, teksturnya diisi dari JavaScript."""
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
    me.materials.append(b or bahan("#8d93a6", 0.4))
    return o


def gabung(objek, nama, asal=(0, 0, 0)):
    """Menyatukan objek; titik asalnya diletakkan di `asal` (untuk poros gerak)."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in objek:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objek[0]
    if len(objek) > 1:
        bpy.ops.object.join()
    o = bpy.context.object
    o.name = o.data.name = nama
    scene.cursor.location = asal
    pilih(o)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    return o


def grup(nama, anak):
    e = bpy.data.objects.new(nama, None)
    scene.collection.objects.link(e)
    for o in anak:
        o.parent = e
    return e


hitam, arang = bahan("#16171a", 0.35), bahan("#2a2c31", 0.55)
perak = bahan("#c7cad1", 0.28, 0.9)
putih = bahan("#eceae2", 0.45)
lime = bahan("#cdf000", 0.4)
ungu, tosca = bahan("#6f4cf0", 0.4), bahan("#10bfae", 0.4)
merah = bahan("#ff3d57", 0.3)
kayu = bahan("#9a6a43", 0.5)

# ====================================================== mesin arcade
a = []
profil = [(-0.55, 0), (0.55, 0), (0.55, 2.86), (-0.36, 2.86), (-0.46, 2.46), (-0.08, 2.32),
          (-0.30, 1.44), (-0.68, 1.22), (-0.68, 1.04), (-0.52, 0.96), (-0.52, 0)]
for x0, x1 in ((-0.68, -0.59), (0.59, 0.68)):
    a.append(prisma(profil, x0, x1, ungu, 0.02))
    # garis pinggir menyala di sisi mesin
    xa, xb = (x0 - 0.006, x0 + 0.004) if x0 < 0 else (x1 - 0.004, x1 + 0.006)
    a.append(prisma([(-0.44, 0.18), (-0.32, 0.18), (0.44, 2.5), (0.32, 2.5)], xa, xb, bahan("#cdf000", 0.4, 0, 0.7), 0))
    a.append(prisma([(-0.22, 0.18), (-0.16, 0.18), (0.50, 2.20), (0.44, 2.20)], xa, xb, bahan("#10e0cc", 0.4, 0, 0.7), 0))
a.append(kotak((1.19, 0.06, 2.86), (0, 0.50, 1.43), arang, 0.01))
a.append(kotak((1.19, 0.06, 0.96), (0, -0.47, 0.48), hitam, 0.01))
a.append(kotak((1.19, 0.95, 0.06), (0, 0.04, 2.83), hitam, 0.01))
# pintu koin
a.append(kotak((0.5, 0.03, 0.44), (0, -0.51, 0.46), arang, 0.02))
for x in (-0.12, 0.12):
    a.append(kotak((0.12, 0.02, 0.17), (x, -0.53, 0.5), perak, 0.01))
    a.append(kotak((0.018, 0.012, 0.08), (x, -0.545, 0.5), hitam, 0.003))
    a.append(kotak((0.07, 0.012, 0.03), (x, -0.545, 0.36), bahan("#ff9d2e", 0.4, 0, 2.0), 0.006))
a.append(kotak((1.19, 0.05, 0.06), (0, -0.52, 0.035), perak, 0.012))
# papan tombol miring
miring = math.atan2(0.22, 0.40)
pusat_meja = Vector((0, -0.47, 1.215))
normal = Vector((0, -math.sin(miring), math.cos(miring)))
maju = Vector((0, math.cos(miring), math.sin(miring)))
a.append(kotak((1.19, 0.47, 0.06), pusat_meja, hitam, 0.015, (miring, 0, 0)))
a.append(kotak((1.19, 0.06, 0.16), (0, -0.66, 1.07), lime, 0.02))
# bingkai layar
condong = math.radians(-14)
pusat_layar = Vector((0, -0.17, 1.88))
muka = Vector((0, -math.cos(condong), -math.sin(condong)))
a.append(kotak((1.19, 0.08, 0.93), pusat_layar - muka * 0.045, hitam, 0.015, (condong, 0, 0)))
# papan nama di atas
a.append(kotak((1.19, 0.06, 0.36), (0, -0.34, 2.64), hitam, 0.012, (math.radians(14), 0, 0)))
for z in (1.36, 2.36):
    a.append(kotak((1.19, 0.04, 0.035), (0, -0.33 if z < 2 else -0.12, z), perak, 0.008))
badan = gabung(a, "arcade_badan")
anak = [badan]
anak.append(layar("arcade_layar", 1.06, 0.80, pusat_layar + muka * 0.004, (condong, 0, 0)))
pn = Vector((0, -0.34, 2.64))
mp = Vector((0, -math.cos(math.radians(14)), -math.sin(math.radians(14))))
anak.append(layar("arcade_papan", 1.10, 0.30, pn + mp * 0.034, (math.radians(14), 0, 0)))
# tuas
poros = pusat_meja + normal * 0.03 + Vector((-0.32, 0, 0))
dasar = silinder(0.07, 0.02, poros + normal * 0.005, arang, (miring, 0, 0))
anak.append(dasar)
tuas = [silinder(0.017, 0.15, poros + normal * 0.08, perak, (miring, 0, 0)),
        bola(0.052, poros + normal * 0.17, merah)]
anak.append(gabung(tuas, "arcade_stik", poros))
for nama, x, b in (("arcade_tombol_kiri", 0.06, tosca), ("arcade_tombol_main", 0.25, lime),
                   ("arcade_tombol_kanan", 0.44, merah)):
    di = pusat_meja + Vector((x, 0, 0)) + normal * 0.055
    anak.append(silinder(0.082 if nama.endswith("main") else 0.062, 0.018, di - normal * 0.017, perak, (miring, 0, 0)))
    t = silinder(0.065 if nama.endswith("main") else 0.047, 0.05, di, b, (miring, 0, 0), 40, 0.016)
    anak.append(gabung([t], nama, di))
grup("arcade", anak)

# ====================================================== printer struk
p = []
badan_p = bahan("#e9e7df", 0.38)
p.append(kotak((2.06, 1.3, 0.62), (0, 0, 0.37), badan_p, 0.16))
p.append(kotak((1.96, 1.18, 0.2), (0, 0.04, 0.74), arang, 0.09))
p.append(kotak((1.78, 0.62, 0.12), (0, 0.24, 0.86), hitam, 0.06))
p.append(kotak((1.68, 0.05, 0.1), (0, -0.645, 0.40), hitam, 0.02))
p.append(kotak((1.74, 0.07, 0.03), (0, -0.66, 0.475), perak, 0.01))
for x in (0.5, 0.72):
    p.append(silinder(0.075, 0.05, (x, -0.34, 0.85), lime if x < 0.6 else perak, (0, 0, 0), 32, 0.018))
p.append(kotak((0.52, 0.2, 0.012), (-0.52, -0.33, 0.845), hitam, 0.004))
for x in (-0.8, 0.8):
    for y in (-0.45, 0.45):
        p.append(silinder(0.1, 0.08, (x, y, 0.03), hitam))
p.append(kotak((2.08, 1.32, 0.05), (0, 0, 0.2), lime, 0.02))
anak = [gabung(p, "printer_badan")]
anak.append(kotak((0.07, 0.035, 0.035), (0.86, -0.655, 0.56), bahan("#5dff6a", 0.4, 0, 3.0), 0.008))
anak[-1].name = "printer_led"
grup("printer", anak)

# ====================================================== lemari koleksi
l = []
tua = bahan("#5b3b25", 0.45)
for x in (-1.2, 1.2):
    l.append(kotak((0.1, 0.82, 3.1), (x, 0, 1.65), tua, 0.02))
l.append(kotak((2.58, 0.9, 0.12), (0, 0, 3.24), tua, 0.03))
l.append(kotak((2.5, 0.82, 0.14), (0, 0, 0.17), tua, 0.025))
l.append(kotak((2.32, 0.05, 3.0), (0, 0.38, 1.7), bahan("#20242a", 0.7), 0.005))
for z in (1.2, 2.2):
    l.append(kotak((2.3, 0.74, 0.06), (0, 0.0, z), kayu, 0.012))
for z in (3.15, 2.15, 1.15):
    l.append(kotak((2.1, 0.05, 0.025), (0, 0.27, z), bahan("#fff0c8", 0.4, 0, 2.6), 0.006))
for x in (-1.08, 1.08):
    for y in (-0.28, 0.28):
        l.append(silinder(0.06, 0.12, (x, y, 0.06), perak))
grup("lemari", [gabung(l, "lemari_badan")])

# ====================================================== kamera analog
k = []
kulit = bahan("#1b1b1d", 0.75)
k.append(kotak((0.78, 0.25, 0.29), (0, 0, 0.175), kulit, 0.04))
k.append(kotak((0.79, 0.26, 0.11), (0, 0, 0.36), perak, 0.025))
k.append(kotak((0.79, 0.26, 0.04), (0, 0, 0.03), perak, 0.015))
k.append(lembar([(-0.15, 0.41), (0.15, 0.41), (0.09, 0.52), (-0.09, 0.52)], -0.12, 0.12, perak, 0.018))
k.append(kotak((0.09, 0.02, 0.05), (0, -0.125, 0.455), hitam, 0.008))
k.append(silinder(0.072, 0.05, (-0.27, 0, 0.44), perak, sisi=24))
k.append(silinder(0.05, 0.075, (-0.27, 0, 0.455), hitam, sisi=16))
k.append(silinder(0.06, 0.045, (0.26, 0.01, 0.437), perak, sisi=24))
k.append(silinder(0.024, 0.05, (0.33, -0.07, 0.435), merah, sisi=20))
depan = (math.pi / 2, 0, 0)
k.append(silinder(0.19, 0.06, (0.02, -0.15, 0.2), perak, depan))
k.append(silinder(0.165, 0.17, (0.02, -0.23, 0.2), hitam, depan))
for i in range(5):
    k.append(cincin(0.166, 0.006, (0.02, -0.19 - i * 0.022, 0.2), arang, depan))
k.append(cincin(0.14, 0.016, (0.02, -0.318, 0.2), perak, depan))
k.append(bola(0.115, (0.02, -0.285, 0.2), bahan("#101c38", 0.04, 0.85), (1, 0.42, 1)))
k.append(kotak((0.13, 0.014, 0.055), (-0.28, -0.128, 0.35), merah, 0.006))
for x in (-0.41, 0.41):
    k.append(cincin(0.03, 0.008, (x, 0, 0.33), perak, (0, math.pi / 2, 0)))
grup("kamera", [gabung(k, "kamera_badan")])

# ====================================================== piringan hitam
v = []
v.append(silinder(0.37, 0.022, (0.17, 0.04, 0.39), bahan("#0c0c0e", 0.22, 0.2), depan, 72, 0.004))
for i in range(8):
    v.append(cincin(0.16 + i * 0.026, 0.0022, (0.17, 0.027, 0.39), bahan("#2b2b30", 0.3, 0.3), depan))
v.append(silinder(0.125, 0.03, (0.17, 0.038, 0.39), bahan("#ff8a3c", 0.5), depan))
v.append(silinder(0.014, 0.04, (0.17, 0.035, 0.39), perak, depan))
biru = bahan("#1f3f8f", 0.6)
v.append(kotak((0.74, 0.045, 0.74), (-0.1, -0.02, 0.37), biru, 0.008))
v.append(kotak((0.5, 0.008, 0.09), (-0.16, -0.046, 0.62), putih, 0.003))
v.append(kotak((0.34, 0.008, 0.035), (-0.24, -0.046, 0.52), bahan("#8fb4ff", 0.6), 0.002))
v.append(silinder(0.19, 0.008, (-0.02, -0.046, 0.25), bahan("#4f7be0", 0.55), depan))
v.append(silinder(0.1, 0.012, (-0.02, -0.048, 0.25), bahan("#0f2257", 0.55), depan))
grup("piringan", [gabung(v, "piringan_badan")])

# ====================================================== sepatu
s = []
sol = bahan("#efede6", 0.55)
atas = bahan("#d9d6cc", 0.7)
aksen = bahan("#2f6bff", 0.4)
s.append(lunakkan(lembar([(-0.44, 0.0), (0.34, 0.0), (0.47, 0.07), (0.47, 0.11), (-0.45, 0.13)], -0.17, 0.17, sol, 0.035), 0.01, 4))
s.append(lembar([(-0.43, 0.0), (0.32, 0.0), (0.38, 0.03), (-0.44, 0.035)], -0.175, 0.175, hitam, 0.012))
s.append(lembar([(-0.43, 0.11), (0.45, 0.095), (0.40, 0.18), (0.22, 0.23), (0.06, 0.31), (-0.08, 0.41), (-0.19, 0.35),
                 (-0.30, 0.37), (-0.40, 0.43), (-0.45, 0.30)], -0.15, 0.15, atas, 0.06))
lunakkan(s[-1], 0.012, 9)
for y0, y1 in ((-0.166, -0.146), (0.146, 0.166)):
    s.append(lembar([(-0.36, 0.14), (-0.22, 0.14), (0.02, 0.28), (-0.06, 0.30)], y0, y1, aksen, 0.006))
    s.append(lembar([(-0.16, 0.13), (-0.06, 0.13), (0.13, 0.245), (0.07, 0.26)], y0, y1, perak, 0.006))
    s.append(lembar([(0.04, 0.12), (0.42, 0.12), (0.34, 0.17), (0.14, 0.19)], y0, y1, bahan("#a9adb5", 0.5), 0.006))
for i in range(5):
    t = i / 4
    s.append(kotak((0.035, 0.22, 0.022), (-0.055 + t * 0.27, 0, 0.395 - t * 0.155), putih, 0.01,
                   (0, math.radians(33), 0)))
s.append(kotak((0.09, 0.2, 0.06), (-0.405, 0, 0.42), aksen, 0.022))
s.append(bola(0.075, (-0.24, 0, 0.35), hitam, (1.35, 1.1, 0.35)))
grup("sepatu", [gabung(s, "sepatu_badan")])

bpy.ops.export_scene.gltf(
    filepath=os.path.join(AKAR, "assets", "3d", "benda.glb"),
    export_format="GLB",
    export_apply=True,
)
print("SELESAI", os.path.getsize(os.path.join(AKAR, "assets", "3d", "benda.glb")), flush=True)
