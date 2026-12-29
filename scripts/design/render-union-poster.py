"""Run with Blender in background mode from the UNITERA repository."""

from math import radians
from pathlib import Path

import re

import bpy
from mathutils import Vector

SURFACE_MARKS = {
    "Mind Maze": (
        ((-0.85, -0.75), (-0.62, -0.75), (-0.62, 0.62), (0.77, 0.62)),
        ((-0.84, -0.52), (-0.84, 0.84), (0.52, 0.84)),
    ),
    "Build Lab": (
        ((-0.57, 0.49), (0.83, 0.49)), ((-0.57, 0.67), (0.57, 0.67)),
        ((-0.57, 0.85), (0.31, 0.85)), ((-0.65, -0.84), (-0.65, 0.04)),
    ),
    "Brain Blitz": (
        ((-0.8, 0.52), (-0.35, 0.52)), ((0.05, 0.52), (0.5, 0.52)),
        ((-0.8, 0.82), (-0.35, 0.82)), ((0.05, 0.82), (0.5, 0.82)),
        ((-0.65, -0.82), (-0.65, -0.42)), ((-0.65, -0.18), (-0.65, 0.20)),
    ),
    "Strategy Room": (
        ((-0.79, 0.86), (-0.35, 0.55), (0.18, 0.55), (0.48, 0.67), (0.82, 0.67)),
        ((-0.75, -0.78), (-0.59, -0.59), (-0.59, 0.24), (-0.35, 0.55)),
    ),
}


def srgb(hex_color):
    channels = (int(hex_color[i:i + 2], 16) / 255 for i in (0, 2, 4))
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels)


def painted_resin(name, hex_color):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes = material.node_tree.nodes
    finish = nodes.get("Principled BSDF")
    finish.inputs["Base Color"].default_value = (*srgb(hex_color), 1)
    finish.inputs["Roughness"].default_value = 0.58
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 145
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.16
    bump.inputs["Distance"].default_value = 0.025
    links = material.node_tree.links
    links.new(noise.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], finish.inputs["Normal"])
    return material


def cast_module(name, color, location, rotation):
    outline = [(-1.08, -1.08), (-0.27, -1.08), (-0.27, 0.27),
               (1.08, 0.27), (1.08, 1.08), (-1.08, 1.08)]
    count = len(outline)
    vertices = [(x, y, z) for z in (-0.22, 0.22) for x, y in outline]
    sides = [(i, (i + 1) % count, (i + 1) % count + count, i + count) for i in range(count)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], [tuple(reversed(range(count))), tuple(range(count, count * 2)), *sides])
    mesh.update()
    module = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(module)
    module.location = location
    module.rotation_euler = tuple(map(radians, rotation))
    module.data.materials.append(painted_resin(name, color))
    bevel = module.modifiers.new("Molded edge", "BEVEL")
    bevel.width = 0.116
    bevel.segments = 6
    bevel.harden_normals = True
    for polygon in mesh.polygons:
        polygon.use_smooth = True
    normal = module.modifiers.new("Face normals", "WEIGHTED_NORMAL")
    normal.keep_sharp = True
    mark_material = bpy.data.materials.new(f"{name} inlay")
    mark_material.diffuse_color = (*[channel * 0.30 for channel in srgb(color)], 1)
    groove = bpy.data.curves.new(f"{name} markings", "CURVE")
    groove.dimensions = "3D"
    groove.bevel_depth = 0.021
    groove.bevel_resolution = 2
    groove.use_fill_caps = True
    groove.materials.append(mark_material)
    for path in SURFACE_MARKS[name]:
        line = groove.splines.new("POLY")
        line.points.add(len(path) - 1)
        for point, (x, y) in zip(line.points, path):
            point.co = (x, y, 0.222, 1)
    inlay = bpy.data.objects.new(f"{name} inlay", groove)
    bpy.context.collection.objects.link(inlay)
    inlay.parent = module


def aim(obj, at):
    obj.rotation_euler = (Vector(at) - obj.location).to_track_quat("-Z", "Y").to_euler()


def area(name, position, size, energy, color):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = energy
    data.color = color
    data.shape = "DISK"
    data.size = size
    light = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(light)
    light.location = position
    aim(light, (0, 0, 0))


root = Path(bpy.path.abspath(str(Path.cwd())))
tokens = dict(re.findall(r"--([a-z-]+): *([^;]+);", (root / "src/design/colors.css").read_text()))


def pigment(key):
    return tokens[tokens[f"mission-{key}"][6:-1]].lstrip("#")


scene = bpy.context.scene
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
cast_module("Mind Maze", pigment("maze"), (-1.45, 1.36, 0.35), (-11, 14, -17))
cast_module("Build Lab", pigment("build"), (1.48, 1.34, 0.04), (18, -12, -106))
cast_module("Brain Blitz", pigment("blitz"), (1.46, -1.42, 0.45), (-13, -18, -205))
cast_module("Strategy Room", pigment("strategy"), (-1.40, -1.34, -0.11), (16, 17, -280))

camera = bpy.data.objects.new("Poster camera", bpy.data.cameras.new("Poster camera"))
bpy.context.collection.objects.link(camera)
camera.location = (4.4, -6.5, 13)
aim(camera, (0, 0, 0.2))
camera.data.type = "ORTHO"
camera.data.ortho_scale = 7.6
scene.camera = camera

scene.world.use_nodes = True
scene.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.64, 0.67, 0.62, 1)
scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.28
area("Warm key", (-5, 1, 8), 5, 410, (1, 0.89, 0.73))
area("Soft fill", (6, -4, 6), 6, 195, (0.72, 0.85, 1))
area("Rim", (3, 5, 4), 4, 310, (1, 1, 0.92))

scene.render.engine = "CYCLES"
scene.cycles.samples = 12
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x = 1000
scene.render.resolution_y = 860
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "WEBP"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.quality = 82
scene.view_settings.view_transform = "Standard"

for percentage, variant in ((100, "desktop"), (65, "mobile")):
    scene.render.resolution_percentage = percentage
    scene.render.filepath = str(root / "public" / "brand" / f"union-assembly-{variant}.webp")
    bpy.ops.render.render(write_still=True)

# Independent transparent layers keep the same camera and lighting on scroll.
for name, slug in zip(SURFACE_MARKS, ("maze", "build", "blitz", "strategy")):
    for obj in scene.objects:
        if obj.type in ("MESH", "CURVE"):
            obj.hide_render = not obj.name.startswith(name)
    camera.location = Vector((4.4, -6.5, 12.8)) + bpy.data.objects[name].location
    camera.data.ortho_scale = 3.72
    scene.render.resolution_x = scene.render.resolution_y = 512
    scene.render.resolution_percentage = 100
    scene.render.filepath = str(root / "public" / "brand" / f"module-{slug}.webp")
    bpy.ops.render.render(write_still=True)
