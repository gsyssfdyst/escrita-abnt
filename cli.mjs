import fs from "node:fs/promises";
import { gerar } from "./src/word.mjs";
import { normalizar, avisos } from "./src/modelo.mjs";
const [entrada, saida, paginas] = process.argv.slice(2);
if (!entrada || !saida?.toLowerCase().endsWith(".docx")) {
  console.error("Use node cli.mjs projeto.json trabalho.docx [paginas.json]");
  process.exit(1);
}
const ler = async (arq) => JSON.parse(await fs.readFile(arq, "utf8"));
const projeto = normalizar(await ler(entrada));
for (const a of avisos(projeto)) console.warn(a);
const blob = await gerar(projeto, paginas ? await ler(paginas) : {});
await fs.writeFile(saida, new Uint8Array(await blob.arrayBuffer()));
console.log("Word gerado em", saida);
