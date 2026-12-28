// Troca as fotos .png de public/ por .jpg leves: o WhatsApp ignora prévia pesada.
import fs from "node:fs";
import sharp from "sharp";
for (const n of process.argv.slice(2)) { await sharp(`public/${n}`).flatten().jpeg({ quality: 84, mozjpeg: true }).toFile(`public/${n.replace(".png", ".jpg")}`); fs.rmSync(`public/${n}`); }
