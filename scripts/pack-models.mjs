/* Run after changing an STL: node scripts/pack-models.mjs
   Writes the .bin files the site loads (see src/three/cameraCase.js): shared corners as 16-bit numbers.
   Header: corner count, triangle count (uint32), min x y z, step (float32). */
import fs from "fs";
const dir = "public/models/camera-case/";
let before = 0, after = 0;
for (const f of fs.readdirSync(dir).filter((n) => n.endsWith(".stl"))) {
  const b = fs.readFileSync(dir + f), n = b.readUInt32LE(80);
  if (b.length !== 84 + n * 50) throw new Error(f + " is not a binary STL");
  const p = [];
  for (let i = 0; i < n; i++) for (let v = 0; v < 9; v++) p.push(b.readFloatLE(84 + i * 50 + 12 + v * 4));
  const min = [0, 1, 2].map((a) => { let m = Infinity; for (let i = a; i < p.length; i += 3) m = Math.min(m, p[i]); return m; });
  let size = 0; p.forEach((v, i) => { size = Math.max(size, v - min[i % 3]); });
  const step = size / 65535, seen = new Map(), corners = [], index = [];
  let worst = 0;
  for (let i = 0; i < p.length; i += 3) {
    const q = [0, 1, 2].map((a) => Math.round((p[i + a] - min[a]) / step));
    q.forEach((v, a) => { worst = Math.max(worst, Math.abs(v * step + min[a] - p[i + a])); });
    const k = q.join();
    if (!seen.has(k)) { seen.set(k, corners.length / 3); corners.push(...q); }
    index.push(seen.get(k));
  }
  const count = corners.length / 3;
  if (count > 65535) throw new Error("too many corners");
  const head = Buffer.alloc(24);
  head.writeUInt32LE(count, 0); head.writeUInt32LE(n, 4);
  min.forEach((m, a) => head.writeFloatLE(m, 8 + a * 4)); head.writeFloatLE(step, 20);
  const out = Buffer.concat([head, Buffer.from(new Uint16Array(corners).buffer), Buffer.from(new Uint16Array(index).buffer)]);
  fs.writeFileSync(dir + f.replace(".stl", ".bin"), out);
  before += b.length; after += out.length;
  console.log(f, n, "triangles", count, "corners", b.length, "->", out.length, "worst error mm", worst.toFixed(5));
}
console.log(before, "->", after);
