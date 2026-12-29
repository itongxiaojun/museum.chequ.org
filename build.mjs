import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
const bundle = await build({
  entryPoints: ["museum.js"],
  bundle: true,
  write: false,
  minify: true,
  loader: { ".png": "dataurl", ".jpg": "dataurl", ".webp": "dataurl" },
});
const html = readFileSync("page.html", "utf8")
  .replace("</style>", () => readFileSync("tour.css", "utf8") + "</style>")
  .replace("/*APPLICATION*/", () => bundle.outputFiles[0].text);
writeFileSync("index.html", html);
