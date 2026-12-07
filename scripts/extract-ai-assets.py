#!/usr/bin/env python3
"""
Extract and organize all 48 embedded raster assets from `Creative Portfolio Version 3.ai`
(Adobe Illustrator PDF-wrapped AIPrivateData stream) into categorized lossless PNG files
with full straight-RGB + planar-alpha transparency preservation.

Usage:
    python scripts/extract-ai-assets.py          # Extract & organize into src/raw-assets/portfolio-ai/
    python scripts/extract-ai-assets.py --stage  # Extract flat numbered PNGs into _staging/ only
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import sys
import zlib
from pathlib import Path
from typing import Dict, List, Tuple

from PIL import Image


ROOT = Path(__file__).resolve().parent.parent
DEFAULT_AI_PATH = ROOT / "Creative Portfolio Version 3.ai"
OUT_ROOT = ROOT / "src" / "raw-assets" / "portfolio-ai"
STAGING_DIR = OUT_ROOT / "_staging"

# Exact semantic organization mapping for all 48 rasters in Creative Portfolio Version 3.ai
# Format: raster_index (1..48) -> (category_folder, output_filename, short_note)
ASSET_CATALOG: Dict[int, Tuple[str, str, str]] = {
    # 01-portrait — Brand insignia render & creator monochrome portrait
    1: ("01-portrait", "mightyiest-crest-render.png", "MIGHTIEST brushed chrome crest render (4K RGBA cutout)"),
    2: ("01-portrait", "neil-germio-studio-portrait.png", "Neil Albert Germio monochrome studio portrait"),

    # 02-software-ui — Shipped software product screenshots
    46: ("02-software-ui", "truehour-landing-ui.png", "TrueHour automated time tracking simulation UI"),
    47: ("02-software-ui", "vs-theme-maker-obsidian-ui.png", "VS MD Theme Maker live Obsidian Dark editor UI"),
    48: ("02-software-ui", "taptap-spatial-audio-ui.png", "Taptap 3D binaural keyboard soundstage dark UI"),

    # 03-kolashots — Commercial 3D beverage product visualization
    39: ("03-kolashots", "kolashots-intro-poster.png", "KolaShots moody marble bar hero poster"),
    40: ("03-kolashots", "kolashots-trio-bar-01.png", "KolaShots Crimson / Noir / Light trio bar shot"),
    41: ("03-kolashots", "kolashots-trio-crimson-dof-02.png", "KolaShots Crimson depth-of-field bar shot"),
    42: ("03-kolashots", "kolashots-trio-light-ice-03.png", "KolaShots Light brushed aluminum ice rocks shot"),
    43: ("03-kolashots", "kolashots-edition-light-cutout.png", "KolaShots Light can & rocks (RGBA cutout)"),
    44: ("03-kolashots", "kolashots-edition-noir-cutout.png", "KolaShots Noir can & whiskey glasses (RGBA cutout)"),
    45: ("03-kolashots", "kolashots-edition-crimson-cutout.png", "KolaShots Crimson can & rocks (RGBA cutout)"),

    # 04-automotive-3d — Blender 3D scenes, wireframe/clay breakdowns, compositing & motion stills
    20: ("04-automotive-3d", "ferrari-f40-wireframe-pass.png", "Liberty Walk Ferrari F40 alley wireframe pass"),
    21: ("04-automotive-3d", "ferrari-f40-clay-pass.png", "Liberty Walk Ferrari F40 alley clay viewport pass"),
    22: ("04-automotive-3d", "ferrari-f40-alley-night-render.png", "Liberty Walk Ferrari F40 night alleyway Cycles render"),
    23: ("04-automotive-3d", "ferrari-f40-alley-overhead-render.png", "Liberty Walk Ferrari F40 overhead alley diorama render"),
    24: ("04-automotive-3d", "ferrari-f40-alley-graded-render.png", "Liberty Walk Ferrari F40 Lightroom daylight grade"),
    25: ("04-automotive-3d", "supra-gt500-neon-backstreet.png", "Toyota Supra GT500 neon backstreet Cycles render"),
    26: ("04-automotive-3d", "supra-gt500-clay-pass.png", "Toyota Supra GT500 clay viewport pass"),
    27: ("04-automotive-3d", "supra-gt500-wireframe-pass.png", "Toyota Supra GT500 wireframe viewport pass"),
    28: ("04-automotive-3d", "supra-gt500-neon-overpass-diorama.png", "Toyota Supra GT500 elevated neon alley overpass diorama"),
    29: ("04-automotive-3d", "supra-gt500-neon-backstreet-alt.png", "Toyota Supra GT500 alternate lighting/grade render"),
    32: ("04-automotive-3d", "mightyiest-ferrari-599-front-lowkey.png", "MIGHTIEST dark studio Ferrari 599 low-key front grille"),
    33: ("04-automotive-3d", "mightyiest-ferrari-599-wheel-detail.png", "MIGHTIEST dark studio Ferrari 599 wheel & caliper detail"),
    34: ("04-automotive-3d", "mightyiest-ferrari-599-front-hero.png", "MIGHTIEST dark studio Ferrari 599 symmetrical front hero"),
    35: ("04-automotive-3d", "mightyiest-ferrari-599-side-profile.png", "MIGHTIEST dark studio Ferrari 599 rim-lit side profile"),
    36: ("04-automotive-3d", "motion-study-nissan-gtr-vertical.png", "3D camera motion study still — Nissan GT-R (vertical)"),
    37: ("04-automotive-3d", "motion-study-toyota-supra-vertical.png", "3D camera motion study still — Toyota Supra (vertical)"),
    38: ("04-automotive-3d", "motion-study-bugatti-vertical.png", "3D camera motion study still — Bugatti (vertical)"),

    # 05-revive-dental — Clinical 3D & social campaign reel frames
    31: ("05-revive-dental", "revive-dental-flawless-cosmetics-aligner.png", "Revive Dental 3D clear aligner clinical reel frame"),

    # 06-graphic-design — Brand posters, architectural campaigns & airline graphics
    14: ("06-graphic-design", "nike-power-in-motion-poster.png", "Nike Power in Motion vertical poster card (RGBA corners)"),
    15: ("06-graphic-design", "nike-just-do-it-ronaldo-banner.png", "Nike Just Do It — Ronaldo x Visa horizontal banner"),
    16: ("06-graphic-design", "nike-power-in-motion-landscape.png", "Nike Power in Motion 16:9 widescreen card"),
    17: ("06-graphic-design", "veridian-group-editorial-poster.png", "The Veridian Group — Neo-Minimal Living vertical poster"),
    18: ("06-graphic-design", "veridian-group-modern-living-banner.png", "The Veridian Group — Modern Living Elevated banner"),
    19: ("06-graphic-design", "veridian-group-essential-home-spread.png", "The Veridian Group — The Essential Home spread"),
    30: ("06-graphic-design", "love-the-philippines-campaign-mark.png", "Love the Philippines campaign mark (RGBA cutout)"),

    # 07-illustrations — Classical grayscale statue studies & character illustrations
    11: ("07-illustrations", "grayscale-study-01-marble-bust.png", "Classical marble bust grayscale lighting study (4000x4000)"),
    12: ("07-illustrations", "grayscale-study-02-winged-statue.png", "Winged classical sculpture chiaroscuro study"),
    13: ("07-illustrations", "grayscale-study-03-chiaroscuro-profile.png", "Classical statue profile high-contrast grayscale study"),
    3: ("07-illustrations", "character-silksong-standing.png", "Hollow Knight: Silksong — Hornet full-body illustration"),
    4: ("07-illustrations", "character-silksong-nocturne.png", "Hollow Knight: Silksong — Hornet seated night silhouette"),
    5: ("07-illustrations", "character-silksong-aerial.png", "Hollow Knight: Silksong — Hornet aerial cloak study"),
    6: ("07-illustrations", "character-silksong-inverted.png", "Hollow Knight: Silksong — Hornet inverted balance study"),
    7: ("07-illustrations", "character-emerald-cheongsam.png", "Stylized character illustration in emerald cheongsam"),
    8: ("07-illustrations", "character-chainsaw-man-bomb-devil.png", "Chainsaw Man — Bomb Devil (Reze) crimson study"),
    9: ("07-illustrations", "character-nier-2b-front-ink.png", "NieR:Automata — 2B gothic inked front study"),
    10: ("07-illustrations", "character-nier-2b-back-silhouette.png", "NieR:Automata — 2B monochrome back silhouette"),
}


def parse_xref_offsets(f) -> Dict[int, int]:
    """Read classic PDF xref table offsets using startxref at the tail of the file."""
    f.seek(0, os.SEEK_END)
    file_size = f.tell()
    tail_len = min(file_size, 512_000)
    f.seek(file_size - tail_len)
    tail = f.read(tail_len)

    m = re.search(rb"startxref\s+(\d+)", tail)
    if not m:
        raise RuntimeError("Could not locate startxref in .ai file.")
    xref_pos = int(m.group(1))

    f.seek(xref_pos)
    xref_blob = f.read(file_size - xref_pos)
    lines = xref_blob.splitlines()

    if not lines or not lines[0].strip().startswith(b"xref"):
        raise RuntimeError(f"Expected classic xref table at byte {xref_pos}.")

    offsets: Dict[int, int] = {}
    i = 1
    while i < len(lines):
        line = lines[i].strip()
        if line == b"trailer" or line.startswith(b"<<"):
            break
        parts = line.split()
        if len(parts) == 2 and parts[0].isdigit() and parts[1].isdigit():
            start_obj = int(parts[0])
            count = int(parts[1])
            i += 1
            for k in range(count):
                if i + k >= len(lines):
                    break
                entry = lines[i + k].decode("latin1", errors="ignore").strip().split()
                if len(entry) >= 3 and entry[2] == "n":
                    offsets[start_obj + k] = int(entry[0])
            i += count
        else:
            i += 1
    return offsets


def read_object_header_and_stream(f, offset: int) -> Tuple[bytes, bytes]:
    """Read a PDF object dictionary and exact stream bytes given its xref byte offset."""
    f.seek(offset)
    head = f.read(512)
    m_stream = re.search(rb"stream(\r\n|\n|\r)", head)
    if not m_stream:
        return head, b""

    dict_bytes = head[: m_stream.start()]
    m_len = re.search(rb"/Length\s+(\d+)", dict_bytes)
    if not m_len:
        raise RuntimeError(f"Missing direct /Length in object at offset {offset}: {dict_bytes!r}")

    stream_len = int(m_len.group(1))
    stream_start = offset + m_stream.end()
    f.seek(stream_start)
    payload = f.read(stream_len)

    if b"/FlateDecode" in dict_bytes:
        payload = zlib.decompress(payload)

    return dict_bytes, payload


def collect_ai_private_stream(ai_path: Path) -> bytearray:
    """Reconstruct the full ordered Illustrator PostScript stream from /AIPrivateData1..N."""
    with ai_path.open("rb") as f:
        offsets = parse_xref_offsets(f)

        piece_blob = b""
        for candidate_id in sorted(offsets.keys())[:25]:
            f.seek(offsets[candidate_id])
            probe = f.read(1024).split(b"endobj")[0]
            if b"/AIPrivateData1 " in probe:
                f.seek(offsets[candidate_id])
                chunk = f.read(1_048_576)
                end_pos = chunk.find(b"endobj")
                piece_blob = chunk[:end_pos] if end_pos != -1 else chunk
                break

        if not piece_blob:
            raise RuntimeError("Could not locate /AIPrivateData1 dictionary.")

        refs = [
            (int(k), int(obj_id))
            for k, obj_id in re.findall(rb"/AIPrivateData(\d+)\s+(\d+)\s+0\s+R", piece_blob)
        ]
        if not refs:
            raise RuntimeError("Found zero /AIPrivateData chunk references.")
        refs.sort(key=lambda item: item[0])

        ps_data = bytearray()
        for _, obj_id in refs:
            if obj_id not in offsets:
                raise RuntimeError(f"Missing xref offset for AIPrivateData object {obj_id}.")
            _, chunk_bytes = read_object_header_and_stream(f, offsets[obj_id])
            ps_data.extend(chunk_bytes)

    return ps_data


def slugify(text: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-").lower()
    return cleaned or "embedded"


def unescape_ps_string(raw: str) -> str:
    return raw.replace(r"\\", "\\").replace(r"\(", "(").replace(r"\)", ")")


def parse_and_extract_rasters(ps_data: bytearray, stage_only: bool) -> List[dict]:
    """Locate every %AI5_BeginRaster ... %AI5_EndRaster block and decode to lossless PNG."""
    buf = bytes(ps_data)
    starts = [m.start() for m in re.finditer(rb"%AI5_BeginRaster", buf)]
    records: List[dict] = []
    seen_sha: Dict[str, str] = {}

    if not stage_only and STAGING_DIR.exists():
        for child in STAGING_DIR.iterdir():
            try:
                if child.is_file():
                    child.unlink()
            except OSError:
                pass
        shutil.rmtree(STAGING_DIR, ignore_errors=True)

    for idx, start_pos in enumerate(starts, 1):
        end_pos = buf.find(b"%AI5_EndRaster", start_pos)
        if end_pos == -1:
            end_pos = len(buf)
        block = buf[start_pos:end_pos]
        header = block[:1200]

        fn_match = re.search(rb"\(([^)]*)\)\s+\d+\s+XG", header)
        raw_fn = unescape_ps_string(fn_match.group(1).decode("latin1")) if fn_match else ""
        base_fn = raw_fn.split("\\")[-1].split("/")[-1] if raw_fn else ""

        cs_match = re.search(rb"/(\w+)\s+XN", header)
        colorspace = cs_match.group(1).decode("latin1") if cs_match else "DeviceRGB"

        xi_params = re.search(
            rb"\]\s+-?\d+\s+-?\d+\s+-?\d+\s+-?\d+\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)",
            header,
        )
        if not xi_params:
            xh = re.search(rb"\]\s+(\d+)\s+(\d+)\s+\d+\s+Xh", header)
            width = int(xh.group(1)) if xh else 0
            height = int(xh.group(2)) if xh else 0
            bpc, img_type, alpha_count = 8, 3, 0
        else:
            width = int(xi_params.group(1))
            height = int(xi_params.group(2))
            bpc = int(xi_params.group(3))
            img_type = int(xi_params.group(4))
            alpha_count = int(xi_params.group(5))

        data_matches = list(
            re.finditer(rb"%%BeginData:\s*(\d+)[^\r\n]*(?:\r\n|\n|\r)XI(?:\r\n|\n)", block)
        )
        if not data_matches:
            raise RuntimeError(f"Raster #{idx}: Missing %%BeginData / XI marker.")

        first_m = data_matches[0]
        declared_bytes = int(first_m.group(1))
        px_start = first_m.end()
        px_end = block.find(b"%%EndData", px_start)
        if px_end == -1:
            raise RuntimeError(f"Raster #{idx}: Missing %%EndData marker.")

        raw_section = block[px_start:px_end]

        if img_type == 3:
            channels = 3
            pil_mode = "RGB"
        elif img_type == 4:
            channels = 4
            pil_mode = "CMYK" if "CMYK" in colorspace else "RGBA"
        elif img_type == 1:
            channels = 1
            pil_mode = "L"
        else:
            px_count = max(1, width * height)
            channels = max(1, round((declared_bytes - 4) / px_count))
            pil_mode = "RGB" if channels == 3 else ("RGBA" if channels == 4 else "L")

        expected_px_len = width * height * channels
        if len(raw_section) < expected_px_len:
            raise RuntimeError(
                f"Raster #{idx}: Byte underflow ({len(raw_section)} < expected {expected_px_len})."
            )

        pixel_bytes = raw_section[:expected_px_len]
        img = Image.frombytes(pil_mode, (width, height), pixel_bytes)

        # Recover Illustrator planar alpha channel appended right after RGB bytes inside %%BeginData
        has_transparency = False
        extra_payload = raw_section[expected_px_len:]
        alpha_len = width * height
        if img.mode == "RGB" and alpha_count >= 1 and len(extra_payload) >= alpha_len:
            alpha_bytes = extra_payload[:alpha_len]
            if min(alpha_bytes) < 255:
                alpha_img = Image.frombytes("L", (width, height), alpha_bytes)
                img = img.convert("RGBA")
                img.putalpha(alpha_img)
                has_transparency = True

        if img.mode == "CMYK":
            img = img.convert("RGB")
        elif img.mode == "RGBA":
            has_transparency = True

        sha_payload = pixel_bytes + (extra_payload[:alpha_len] if has_transparency else b"")
        sha256_hex = hashlib.sha256(sha_payload).hexdigest()

        if stage_only:
            category = "_staging"
            stem = slugify(Path(base_fn).stem) if base_fn else "embedded"
            out_name = f"{idx:02d}_{stem}.png"
            note = f"Staged raster #{idx}"
            out_path = STAGING_DIR / out_name
        else:
            if idx in ASSET_CATALOG:
                category, out_name, note = ASSET_CATALOG[idx]
            else:
                category = "08-misc"
                stem = slugify(Path(base_fn).stem) if base_fn else "embedded"
                out_name = f"raster-{idx:02d}-{stem}.png"
                note = f"Uncataloged raster #{idx}"
            out_path = OUT_ROOT / category / out_name

        out_path.parent.mkdir(parents=True, exist_ok=True)
        img.save(out_path, format="PNG", optimize=False)

        rel_path = f"{category}/{out_name}"
        dup_of = seen_sha.get(sha256_hex)
        if dup_of is None:
            seen_sha[sha256_hex] = rel_path

        records.append(
            {
                "index": idx,
                "category": category,
                "filename": out_name,
                "relativePath": rel_path,
                "originalSourceName": base_fn or "(embedded)",
                "originalSourcePath": raw_fn,
                "width": width,
                "height": height,
                "bpc": bpc,
                "mode": img.mode,
                "hasTransparency": has_transparency,
                "fileSizeBytes": out_path.stat().st_size,
                "sha256": sha256_hex,
                "duplicateOf": dup_of,
                "notes": note,
            }
        )
        print(
            f"[{idx:02d}/{len(starts)}] {width}x{height} {img.mode:<4s} "
            f"{'ALPHA' if has_transparency else 'OPAQUE'} -> {rel_path}"
        )

    return records


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--ai", type=Path, default=DEFAULT_AI_PATH)
    parser.add_argument(
        "--stage",
        action="store_true",
        help="Extract flat numbered PNGs into _staging/ instead of semantic category folders",
    )
    args = parser.parse_args()

    if not args.ai.exists():
        print(f"ERROR: Source .ai file not found: {args.ai}", file=sys.stderr)
        return 1

    print(f"Reading AIPrivateData streams from: {args.ai}")
    ps_data = collect_ai_private_stream(args.ai)
    print(f"Reconstructed PostScript stream: {len(ps_data):,} bytes")

    records = parse_and_extract_rasters(ps_data, stage_only=args.stage)

    manifest_path = (STAGING_DIR if args.stage else OUT_ROOT) / "manifest.json"
    summary = {
        "sourceFile": args.ai.name,
        "totalExtracted": len(records),
        "transparentCount": sum(1 for r in records if r["hasTransparency"]),
        "categories": {},
        "assets": records,
    }
    for rec in records:
        summary["categories"].setdefault(rec["category"], 0)
        summary["categories"][rec["category"]] += 1

    manifest_path.write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
    print(f"Manifest written: {manifest_path} ({len(records)} assets)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
