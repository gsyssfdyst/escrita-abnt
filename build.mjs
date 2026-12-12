import * as esbuild from "esbuild";
import { copyFile, mkdir, rm, readFile, writeFile } from "node:fs/promises";
await rm("dist", { recursive: true, force: true });
await mkdir("dist");
for (const item of ["index.html", "marca.svg"])
  await copyFile("src/" + item, "dist/" + item);
const licencas = await Promise.all(
  [
    "lucide",
    "docx",
    "@fontsource-variable/source-serif-4",
    "@fontsource-variable/dm-sans",
  ].map(
    async (lib) =>
      lib + "\n" + (await readFile("node_modules/" + lib + "/LICENSE", "utf8")),
  ),
);
await writeFile("dist/licencas.txt", licencas.join("\n\n"));
const config = {
  entryPoints: ["src/app.mjs", "src/estilo.css"],
  loader: { ".woff2": "file" },
  outdir: "dist",
  splitting: true,
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2022",
  logLevel: "info",
  legalComments: "eof",
};
if (process.argv.includes("--serve")) {
  const ctx = await esbuild.context(config);
  await ctx.watch();
  await ctx.serve({ servedir: "dist", host: "127.0.0.1", port: 5230 });
  console.log("http://127.0.0.1:5230/");
} else await esbuild.build(config);
