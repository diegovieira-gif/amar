// Gera a logo leve usada na home (320 px = 160 px em telas 2x) a partir de public/icon-512x512.png.
// Uso: node scripts/gerar-logo.mjs
import sharp from "sharp";

await sharp("public/icon-512x512.png")
  .resize(320, 320, { fit: "inside" })
  .webp({ quality: 85, effort: 6 })
  .toFile("public/logo-320.webp");

console.log("public/logo-320.webp gerado");
