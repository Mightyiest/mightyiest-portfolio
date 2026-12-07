"""
Non-destructive headless Cycles bake & glTF 2.0 (.glb) export for blender/logo.blend.
NEVER writes to or saves over logo.blend.

Usage:
  blender --background "C:\\Users\\ownin\\OneDrive\\Documents\\Antigravity Project\\blender\\logo.blend" --python scripts/export-logo-glb.py
"""

from __future__ import annotations

import json
import struct
import sys
from math import radians
from pathlib import Path

import bmesh
import bpy
import numpy as np

WORKSPACE_ROOT = Path(__file__).resolve().parent.parent
BLENDER_DIR = Path(bpy.data.filepath).resolve().parent
if str(BLENDER_DIR) not in sys.path:
    sys.path.insert(0, str(BLENDER_DIR))

from generate_pbr_textures import linear_to_srgb, save_png_rgb8  # noqa: E402


def _resolve_source_textures(mat: bpy.types.Material, tex_dir: Path) -> None:
    if mat is None or mat.node_tree is None:
        return
    for n in mat.node_tree.nodes:
        if n.type == "TEX_IMAGE" and n.image is not None:
            raw_name = Path(n.image.filepath.replace("\\", "/")).name or n.image.name
            if ".png." in raw_name:
                raw_name = raw_name.split(".png.")[0] + ".png"
            candidate = tex_dir / raw_name
            if candidate.exists():
                n.image.filepath = str(candidate)
                n.image.reload()
            n.image.colorspace_settings.name = "sRGB" if "BaseColor" in raw_name else "Non-Color"


def _reunwrap_uvs_in_memory(obj: bpy.types.Object) -> None:
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(
        angle_limit=radians(45.0),
        island_margin=0.015,
        area_weight=0.0,
        correct_aspect=True,
        scale_to_bounds=False,
    )
    bpy.ops.uv.pack_islands(margin=0.015, rotate=True)
    bpy.ops.object.mode_set(mode="OBJECT")

    bm = bmesh.new()
    bm.from_mesh(obj.data)
    print(f"Re-unwrapped {obj.name} in memory ({len(bm.verts)} verts, {len(bm.faces)} faces)")
    bm.free()


def _configure_cycles(scene: bpy.types.Scene, samples: int = 32) -> None:
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.refresh_devices()

    chosen = None
    for backend in ("OPTIX", "CUDA"):
        if any(d.type == backend for d in prefs.devices):
            prefs.compute_device_type = backend
            for d in prefs.devices:
                d.use = (d.type == backend)
            chosen = backend
            break

    scene.cycles.device = "GPU" if chosen else "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    scene.cycles.use_denoising = False
    scene.render.bake.margin = 10
    scene.render.bake.margin_type = "EXTEND"
    scene.render.bake.use_selected_to_active = False
    print(f"Configured Cycles bake device={scene.cycles.device} ({chosen or 'CPU'}), samples={samples}")


def _image_to_numpy_topdown(img: bpy.types.Image) -> np.ndarray:
    w, h = img.size
    arr = np.asarray(img.pixels[:], dtype=np.float32).reshape((h, w, 4))[:, :, :3]
    return np.ascontiguousarray(arr[::-1, :, :])


def bake_logo_pbr_maps(
    obj: bpy.types.Object, src_mat: bpy.types.Material, out_dir: Path, res: int = 1024
) -> dict[str, Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    _configure_cycles(bpy.context.scene, samples=32)

    nt = src_mat.node_tree
    nodes = nt.nodes
    links = nt.links

    out_node = nodes.get("Material Output")
    bsdf = nodes.get("Principled BSDF")
    if out_node is None or bsdf is None:
        raise RuntimeError("Missing Material Output or Principled BSDF in source material")

    sock_base = bsdf.inputs["Base Color"].links[0].from_socket
    sock_rough = bsdf.inputs["Roughness"].links[0].from_socket
    sock_metal = bsdf.inputs["Metallic"].links[0].from_socket
    ao_math = nodes.get("Math")
    sock_ao = ao_math.outputs[0] if ao_math else None

    temp_emit = nodes.new("ShaderNodeEmission")
    temp_emit.inputs["Strength"].default_value = 1.0

    bake_img = bpy.data.images.new(
        "_TempLogoBake", width=res, height=res, alpha=False, float_buffer=True
    )
    bake_img.colorspace_settings.name = "Non-Color"

    bake_tex = nodes.new("ShaderNodeTexImage")
    bake_tex.image = bake_img
    bake_tex.select = True
    nodes.active = bake_tex

    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    def _bake_emit_socket(from_socket, label: str) -> np.ndarray:
        for l in list(out_node.inputs["Surface"].links):
            links.remove(l)
        links.new(from_socket, temp_emit.inputs["Color"])
        links.new(temp_emit.outputs["Emission"], out_node.inputs["Surface"])
        bpy.ops.object.bake(type="EMIT", margin=12)
        arr = _image_to_numpy_topdown(bake_img)
        print(f"  Baked {label}: min={arr.min():.3f}, mean={arr.mean():.3f}, max={arr.max():.3f}")
        return arr

    print(f"Baking {res}x{res} PBR maps from {src_mat.name}...")
    arr_base_lin = _bake_emit_socket(sock_base, "BaseColor (linear)")
    arr_rough = _bake_emit_socket(sock_rough, "Roughness")[:, :, 0]
    arr_metal = _bake_emit_socket(sock_metal, "Metallic")[:, :, 0]
    arr_ao = _bake_emit_socket(sock_ao, "AO")[:, :, 0] if sock_ao else np.ones_like(arr_rough)

    for l in list(out_node.inputs["Surface"].links):
        links.remove(l)
    links.new(bsdf.outputs["BSDF"], out_node.inputs["Surface"])

    bpy.ops.object.bake(
        type="NORMAL",
        normal_space="TANGENT",
        normal_r="POS_X",
        normal_g="POS_Y",
        normal_b="POS_Z",
        margin=12,
    )
    arr_normal = _image_to_numpy_topdown(bake_img)
    print(f"  Baked Normal (OpenGL): mean={arr_normal.mean(axis=(0,1)).round(3).tolist()}")

    nodes.remove(temp_emit)
    nodes.remove(bake_tex)
    bpy.data.images.remove(bake_img)

    p_base = out_dir / "Logo_BaseColor.png"
    p_orm = out_dir / "Logo_ORM.png"
    p_norm = out_dir / "Logo_Normal.png"

    save_png_rgb8(p_base, linear_to_srgb(arr_base_lin))
    arr_orm = np.stack(
        [np.clip(arr_ao, 0.0, 1.0), np.clip(arr_rough, 0.0, 1.0), np.clip(arr_metal, 0.0, 1.0)],
        axis=-1,
    )
    save_png_rgb8(p_orm, arr_orm)
    save_png_rgb8(p_norm, np.clip(arr_normal, 0.0, 1.0))

    return {"base": p_base, "orm": p_orm, "normal": p_norm}


def _get_or_create_gltf_output_group() -> bpy.types.ShaderNodeTree:
    grp = bpy.data.node_groups.get("glTF Material Output")
    if grp is not None:
        return grp
    from io_scene_gltf2.blender.com.material_helpers import create_settings_group

    return create_settings_group("glTF Material Output")


def create_clean_gltf_material(
    paths: dict[str, Path], name: str = "Logo_Raw_Iron_GLB"
) -> bpy.types.Material:
    existing = bpy.data.materials.get(name)
    if existing is not None:
        bpy.data.materials.remove(existing, do_unlink=True)

    mat = bpy.data.materials.new(name=name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    links = nt.links

    def _tex(path: Path, cs: str, loc: tuple[float, float], label: str):
        img = bpy.data.images.load(str(path), check_existing=True)
        img.colorspace_settings.name = cs
        n = nt.nodes.new("ShaderNodeTexImage")
        n.image = img
        n.projection = "FLAT"
        n.location = loc
        n.label = label
        return n

    n_base = _tex(paths["base"], "sRGB", (-520, 320), "BaseColor (sRGB)")
    n_orm = _tex(paths["orm"], "Non-Color", (-520, 20), "ORM (R=AO, G=Rough, B=Metal)")
    n_norm = _tex(paths["normal"], "Non-Color", (-520, -300), "Normal (Tangent OpenGL)")

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.mode = "RGB"
    sep.location = (-200, 20)
    links.new(n_orm.outputs["Color"], sep.inputs["Color"])

    norm_map = nt.nodes.new("ShaderNodeNormalMap")
    norm_map.space = "TANGENT"
    norm_map.inputs["Strength"].default_value = 1.6
    norm_map.location = (-200, -300)
    links.new(n_norm.outputs["Color"], norm_map.inputs["Color"])

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Specular IOR Level"].default_value = 0.5
    bsdf.inputs["Coat Weight"].default_value = 0.0
    bsdf.location = (140, 120)

    links.new(n_base.outputs["Color"], bsdf.inputs["Base Color"])
    links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])
    links.new(norm_map.outputs["Normal"], bsdf.inputs["Normal"])

    gltf_out = nt.nodes.new("ShaderNodeGroup")
    gltf_out.node_tree = _get_or_create_gltf_output_group()
    gltf_out.location = (140, -240)
    gltf_out.label = "glTF Material Output"
    links.new(sep.outputs["Red"], gltf_out.inputs["Occlusion"])

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (440, 120)
    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    return mat


def inspect_glb(glb_path: Path) -> None:
    data = glb_path.read_bytes()
    magic, version, length = struct.unpack_from("<III", data, 0)
    chunk0_len, _ = struct.unpack_from("<II", data, 12)
    gltf = json.loads(data[20 : 20 + chunk0_len].decode("utf-8"))
    print(f"=== EXPORTED {glb_path.name}: {length / 1024:.1f} KB, glTF v{version} ===")
    for m in gltf.get("meshes", []):
        for p in m.get("primitives", []):
            pos = gltf["accessors"][p["attributes"]["POSITION"]]
            idx = gltf["accessors"][p["indices"]]
            print(
                f"  Mesh '{m.get('name')}': verts={pos['count']}, tris={idx['count']//3}, "
                f"min={pos.get('min')}, max={pos.get('max')}"
            )
    print("  Materials:", json.dumps(gltf.get("materials", [])))


def main() -> None:
    obj = bpy.data.objects.get("Asset 21")
    if obj is None or obj.type != "MESH":
        raise RuntimeError("Expected mesh object 'Asset 21' in logo.blend")

    src_mat = obj.material_slots[0].material if obj.material_slots else None
    if src_mat is None:
        raise RuntimeError("Asset 21 has no material assigned")

    _resolve_source_textures(src_mat, BLENDER_DIR / "textures")
    _reunwrap_uvs_in_memory(obj)

    bake_dir = WORKSPACE_ROOT / "src" / "raw-assets" / "logo-glb"
    baked_paths = bake_logo_pbr_maps(obj, src_mat, bake_dir, res=1024)

    glb_mat = create_clean_gltf_material(baked_paths, "Logo_Raw_Iron_GLB")
    obj.data.materials.clear()
    obj.data.materials.append(glb_mat)

    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    out_glb = WORKSPACE_ROOT / "asset" / "logo.glb"
    out_glb.parent.mkdir(parents=True, exist_ok=True)

    bpy.ops.export_scene.gltf(
        filepath=str(out_glb),
        use_selection=True,
        export_format="GLB",
        export_texcoords=True,
        export_normals=True,
        export_tangents=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_apply=True,
    )
    inspect_glb(out_glb)


if __name__ == "__main__":
    main()
