// Packages dist/ as a zip for itch.io ("HTML" project, "This file will be played in the browser").
//   node tools/build_itch.mjs            -> itch/commonworld-itch.zip
// index.html sits at the zip root, every path is relative, and nothing is fetched from another site,
// which is what itch's iframe needs. Entries use forward slashes (PowerShell's Compress-Archive does not), so the zip is written here.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const outDir = path.join(root, 'itch');
const out = path.join(outDir, 'commonworld-itch.zip');

const files = [];
(function walk(dir) {
  for (const name of fs.readdirSync(dir).sort()) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full);
    else if (!name.startsWith('_') && !name.endsWith('.map')) files.push(full);
  }
})(dist);

const table = Array.from({length: 256}, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = buf => { let c = 0xffffffff; for (const b of buf) c = table[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const u16 = n => { const b = Buffer.alloc(2); b.writeUInt16LE(n); return b; };
const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n >>> 0); return b; };

const parts = [], central = [];
let offset = 0;
const stamp = new Date(2026, 0, 1); // fixed, so the same files always give the same zip
const dosTime = (stamp.getHours() << 11) | (stamp.getMinutes() << 5) | (stamp.getSeconds() >> 1);
const dosDate = ((stamp.getFullYear() - 1980) << 9) | ((stamp.getMonth() + 1) << 5) | stamp.getDate();

for (const full of files) {
  const name = Buffer.from(path.relative(dist, full).split(path.sep).join('/'));
  const data = fs.readFileSync(full), packed = zlib.deflateRawSync(data, {level: 9});
  const crc = crc32(data);
  const head = Buffer.concat([u32(0x04034b50), u16(20), u16(0x0800), u16(8), u16(dosTime), u16(dosDate), u32(crc), u32(packed.length), u32(data.length), u16(name.length), u16(0), name]);
  parts.push(head, packed);
  central.push(Buffer.concat([u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(8), u16(dosTime), u16(dosDate), u32(crc), u32(packed.length), u32(data.length), u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset), name]));
  offset += head.length + packed.length;
}
const dir = Buffer.concat(central);
parts.push(dir, Buffer.concat([u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length), u32(dir.length), u32(offset), u16(0)]));

fs.mkdirSync(outDir, {recursive: true});
fs.writeFileSync(out, Buffer.concat(parts));
console.log(`${path.relative(root, out)}: ${files.length} files, ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
