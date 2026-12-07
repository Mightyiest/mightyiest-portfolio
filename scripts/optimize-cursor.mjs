import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const INPUT_GLB = path.join(ROOT, 'asset', 'cursor.glb');
const OUTPUT_GLB = path.join(ROOT, 'public', 'models', 'cursor.glb');
const TARGET_SIZE = 256;

function align4(n) {
  return (n + 3) & ~3;
}

async function main() {
  const raw = await fs.readFile(INPUT_GLB);
  if (raw.slice(0, 4).toString('ascii') !== 'glTF') {
    throw new Error('Input cursor.glb is not a valid glTF 2.0 binary');
  }

  const version = raw.readUInt32LE(4);
  const jsonLen = raw.readUInt32LE(12);
  const jsonType = raw.slice(16, 20).toString('ascii');
  if (version !== 2 || jsonType !== 'JSON') {
    throw new Error(`Unsupported GLB header: version=${version}, chunk0=${jsonType}`);
  }

  const gltf = JSON.parse(raw.slice(20, 20 + jsonLen).toString('utf8'));
  const binChunkOffset = 20 + jsonLen;
  const binLen = raw.readUInt32LE(binChunkOffset);
  const binType = raw.slice(binChunkOffset + 4, binChunkOffset + 8).toString('ascii');
  if (binType !== 'BIN\0') {
    throw new Error(`Expected BIN chunk, got ${binType}`);
  }
  const binStart = binChunkOffset + 8;
  const oldBin = raw.subarray(binStart, binStart + binLen);

  // Map bufferView indices referenced by gltf.images -> resized 512x512 lossless PNGs
  const imageBufferViewMap = new Map();
  for (const img of gltf.images ?? []) {
    if (img.bufferView == null) continue;
    const bv = gltf.bufferViews[img.bufferView];
    const slice = oldBin.subarray(bv.byteOffset ?? 0, (bv.byteOffset ?? 0) + bv.byteLength);
    const meta = await sharp(slice).metadata();
    const resized = await sharp(slice)
      .resize(TARGET_SIZE, TARGET_SIZE, {
        kernel: 'lanczos3',
        withoutEnlargement: true,
      })
      .png({ compressionLevel: 9, palette: false })
      .toBuffer();

    img.mimeType = 'image/png';
    imageBufferViewMap.set(img.bufferView, resized);
    console.log(
      `Texture ${img.name ?? img.bufferView}: ${meta.width}x${meta.height} (${slice.length} B) -> ${TARGET_SIZE}x${TARGET_SIZE} (${resized.length} B)`
    );
  }

  // Rebuild BIN chunk keeping all non-image bufferViews byte-identical & 4-byte aligned
  const newParts = [];
  let currentOffset = 0;

  for (let i = 0; i < (gltf.bufferViews ?? []).length; i++) {
    const bv = gltf.bufferViews[i];
    const oldOffset = bv.byteOffset ?? 0;
    const data = imageBufferViewMap.has(i)
      ? imageBufferViewMap.get(i)
      : oldBin.subarray(oldOffset, oldOffset + bv.byteLength);

    bv.byteOffset = currentOffset;
    bv.byteLength = data.length;
    newParts.push(data);
    currentOffset += data.length;

    const pad = align4(currentOffset) - currentOffset;
    if (pad > 0) {
      newParts.push(Buffer.alloc(pad, 0x00));
      currentOffset += pad;
    }
  }

  const newBin = Buffer.concat(newParts, currentOffset);
  if (gltf.buffers?.[0]) {
    gltf.buffers[0].byteLength = newBin.length;
  }

  const jsonBufRaw = Buffer.from(JSON.stringify(gltf), 'utf8');
  const jsonPad = align4(jsonBufRaw.length) - jsonBufRaw.length;
  const jsonBuf =
    jsonPad > 0 ? Buffer.concat([jsonBufRaw, Buffer.alloc(jsonPad, 0x20)]) : jsonBufRaw;

  const totalLength = 12 + 8 + jsonBuf.length + 8 + newBin.length;
  const out = Buffer.allocUnsafe(totalLength);

  // GLB Header
  out.write('glTF', 0, 'ascii');
  out.writeUInt32LE(2, 4);
  out.writeUInt32LE(totalLength, 8);

  // Chunk 0: JSON
  out.writeUInt32LE(jsonBuf.length, 12);
  out.write('JSON', 16, 'ascii');
  jsonBuf.copy(out, 20);

  // Chunk 1: BIN
  const c1 = 20 + jsonBuf.length;
  out.writeUInt32LE(newBin.length, c1);
  out.write('BIN\0', c1 + 4, 'ascii');
  newBin.copy(out, c1 + 8);

  await fs.mkdir(path.dirname(OUTPUT_GLB), { recursive: true });
  await fs.writeFile(OUTPUT_GLB, out);
  console.log(
    `Optimized cursor.glb: ${(raw.length / 1024 / 1024).toFixed(2)} MB -> ${(
      out.length / 1024
    ).toFixed(1)} KB`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
