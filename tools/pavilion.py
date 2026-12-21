"""Generate the Faverton seminar hall with Blender 4.3.
Run from the repository root with blender -b --factory-startup -P tools/pavilion.py
"""
import bpy
import bmesh
import math
import os
from mathutils import Vector, Matrix

bpy.ops.wm.read_factory_settings(use_empty=True)
groups = {}
oak, dark, iron, linen, brass = 'Oak', 'Walnut', 'Bronze', 'Linen', 'Brass'


def beam(material, center, size, angle=0, axis='Y', radius=.005, segments=1):
    # Work in the same Y-up frame as Three.js until the final export.
    mesh = groups.setdefault(material, bmesh.new())
    part = bmesh.new()
    verts = bmesh.ops.create_cube(part, size=1)['verts']
    bmesh.ops.scale(part, vec=Vector(size), verts=verts)
    if radius:
        bmesh.ops.bevel(part, geom=list(part.edges), offset=min(radius, min(size)*.38),
                        segments=segments, affect='EDGES', profile=.5)
    part.normal_update()
    uv = mesh.loops.layers.uv.verify()
    transform = Matrix.Translation(center) @ Matrix.Rotation(angle, 4, axis)
    lookup = {v: mesh.verts.new(transform @ v.co) for v in part.verts}
    for face in part.faces:
        out = mesh.faces.new([lookup[v] for v in face.verts])
        axes = sorted(range(3), key=lambda a: abs(face.normal[a]))[:2]
        short, long = sorted(axes, key=lambda a: size[a])
        for corner, vert in zip(out.loops, face.verts):
            corner[uv].uv = (vert.co[short] + center[0]*.37, vert.co[long]*.58 + center[2]*.75)
    part.free()


# Slatted soffit, lintels, zinc drip edges and vertical corner trim.
for i in range(-18, 19):
    beam(dark, (i*.154, 2.313, 0), (.148, .048, 3.48))
for side in [-1, 1]:
    beam(iron, (0, 2.41, side*1.786), (5.91, .21, .044))
    beam(iron, (side*2.941, 2.41, 0), (.046, .21, 3.6))
    beam(dark, (0, 2.21, side*1.388), (5.37, .16, .22))
    beam(dark, (side*2.552, 2.21, 0), (.18, .16, 2.73))
    for j in range(-5, 6):
        x = j*.5
        if side > 0 and not j:
            continue
        beam(oak, (x, 1.24, side*1.38), (.095, 1.98, .15))
        beam(iron, (x, .366, side*1.38), (.108, .153, .16))
        for y in [.394, 2.072]:
            beam(brass, (x, y, side*1.46), (.032, .032, .013))
    for x in [-1.5, 1.5]:
        for y in [.313, 1.927]:
            beam(dark, (x, y, side*1.334), (2, .049, .061))
        for i in range(-7, 8):
            beam(oak, (x+i*.124, 2.035, side*1.334), (.017, .17, .03), radius=0)
    # Sliding doors parked clear of the aisle.
    x = side*.83
    for edge in [-.29,.29]:
        beam(dark, (x+edge, 1.204, 1.49), (.061, 1.86, .062))
    for y in [.33,.53,1.854,2.095]:
        beam(dark, (x, y, 1.49), (.61, .056, .064))
    for i in range(-3,4):
        beam(oak, (x+i*.073, .425, 1.49), (.07,.164,.035))
    beam(brass, (side*.547,1.127,1.546),(.021,.305,.04))
    for i in range(-4, 5):
        beam(oak, (side*2.54, 1.24, i*.326), (.14, 1.96, .07))
    for y in [.39,1.91]:
        beam(dark, (side*2.54, y, 0), (.16,.045,2.67))
    # Pegged knee braces.
    for z in [-1.38,1.38]:
        beam(dark, (side*2.312,1.974,z), (.51,.071,.106), -side*.8, 'Z')

# Twin trestle tables with tapered seating and curved back rails.
for side in [-1,1]:
    for j in range(-1,2):
        beam(oak,(side,.839,j*.196),(1.69,.077,.194),radius=.009,segments=2)
    beam(dark,(side,.581,0),(1.37,.066,.059))
    for end in [-.64,.64]:
        for v in [-1,1]:
            beam(dark,(side+end,.54,v*.124),(.075,.535,.061),-v*.19,'X')
        beam(iron,(side+end,.31,0),(.09,.046,.528))
    for j in range(-1,2):
        x=side+.58*j
        for direction in [-1,1]:
            z=direction*.586
            beam(linen,(x,.637,z),(.405,.092,.373),radius=.03,segments=3)
            beam(dark,(x,.583,z),(.382,.028,.365))
            for u in [-1,1]:
                beam(oak,(x+.155*u,.446,z-direction*.137),(.034,.32,.034),u*.085,'Z')
                beam(oak,(x+.155*u,.671,z+direction*.145),(.035,.766,.036),direction*.106,'X')
            for n in range(-3,4):
                beam(oak,(x+.054*n,.984,z+direction*(.207-.0038*n*n)),
                     (.059,.129,.033),direction*n*.132)
for name, data in groups.items():
    data.transform(Matrix.Rotation(math.pi/2,4,'X'))
    data.normal_update()
    mesh=bpy.data.meshes.new(name)
    data.to_mesh(mesh)
    data.free()
    obj=bpy.data.objects.new(name,mesh)
    obj.data.materials.append(bpy.data.materials.new(name))
    bpy.context.collection.objects.link(obj)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('public/pavilion.glb'), export_format='GLB', export_yup=True)
