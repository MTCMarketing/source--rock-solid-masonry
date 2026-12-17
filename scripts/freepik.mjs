// Freepik stock photos (real photography, AI-generated excluded). Reads FREEPIK_API_KEY from .env.
//   node scripts/freepik.mjs search "<term>" [sheet.jpg]   -> lists results, optional numbered contact sheet
//   node scripts/freepik.mjs get <id> <name> [width]       -> static/images/<name>.webp
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const env = Object.fromEntries(
  fs.readFileSync(path.join(root, ".env"), "utf8").split(/\r?\n/).filter((l) => l.includes("=")).map((l) => l.split(/=(.*)/s).slice(0, 2))
);
const api = (p) =>
  fetch(`https://api.freepik.com/v1${p}`, { headers: { "x-freepik-api-key": env.FREEPIK_API_KEY, "Accept-Language": "en-US" } }).then(async (r) => {
    const j = await r.json();
    if (!r.ok) throw new Error(`${r.status} ${JSON.stringify(j).slice(0, 300)}`);
    return j;
  });

const [cmd, a, b, c] = process.argv.slice(2);

if (cmd === "search") {
  const q = new URLSearchParams({ term: a, limit: "8", order: "relevance" });
  q.append("filters[content_type][photo]", "1");
  q.append("filters[ai-generated][excluded]", "1");
  q.append("filters[orientation][landscape]", "1");
  const { data } = await api(`/resources?${q}`);
  data.forEach((d, i) => console.log(i, d.id, "|", d.title));
  if (b) {
    const W = 250, H = 166;
    const tiles = await Promise.all(
      data.map(async (d, i) => {
        const buf = Buffer.from(await (await fetch(d.image.source.url)).arrayBuffer());
        const label = Buffer.from(`<svg width="${W}" height="${H}"><rect width="34" height="24" fill="#000"/><text x="6" y="18" font-size="16" font-family="Arial" fill="#ff0">${i}</text></svg>`);
        return sharp(buf).resize(W, H, { fit: "cover" }).composite([{ input: label }]).toBuffer();
      })
    );
    await sharp({ create: { width: W * 4, height: H * 2, channels: 3, background: "#222" } })
      .composite(tiles.map((t, i) => ({ input: t, left: (i % 4) * W, top: Math.floor(i / 4) * H })))
      .jpeg({ quality: 70 })
      .toFile(b);
  }
} else if (cmd === "get") {
  const { data } = await api(`/resources/${a}/download`);
  const buf = Buffer.from(await (await fetch(data.url)).arrayBuffer());
  const out = path.join(root, "static", "images", `${b}.webp`);
  const info = await sharp(buf).resize({ width: Number(c || 1600), withoutEnlargement: true }).webp({ quality: 76 }).toFile(out);
  console.log("saved", b, a, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)}KB`);
} else {
  console.log('usage: search "<term>" [sheet.jpg] | get <id> <name> [width]');
}
