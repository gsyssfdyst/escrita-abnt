import test from "node:test";
import assert from "node:assert/strict";
import {
  avisos,
  blocos,
  contagem,
  linhas,
  nomeArquivo,
  normalizar,
  palavras,
  titulo,
  vazio,
} from "../src/modelo.mjs";

test("Importação preserva acentos e trata quebras de linha, ano e caracteres de controle", () => {
  const p = normalizar({
    titulo: "Ação e educação",
    corpo: "Texto\r\nOutro\rFinal\u0000\u001f",
    ano: 2026,
    extra: "ignorar",
  });
  assert.deepEqual(p, {
    ...vazio,
    titulo: "Ação e educação",
    corpo: "Texto\nOutro\nFinal",
    ano: "2026",
  });
  assert.deepEqual(normalizar(JSON.parse(JSON.stringify(p))), p);
});

test("Importação recusa dados incompatíveis em vez de produzir outro tipo de trabalho", () => {
  for (const invalido of [null, [], {}, { autores: "Ana" }, { corpo: [] }]) {
    assert.throws(() => normalizar(invalido), /JSON/);
  }
  for (const campo of [
    { tipo: "livro" },
    { autores: [] },
    { fonte: "Outra" },
    { espacamento: "5" },
  ]) {
    assert.throws(() => normalizar({ titulo: "Teste", ...campo }));
  }
});

test("Título, palavras-chave e nome do arquivo preservam seu formato de destino", () => {
  const p = normalizar({ titulo: " Saúde / ciência ", subtitulo: " teste " });
  assert.equal(titulo(p), "Saúde / ciência: teste");
  assert.equal(nomeArquivo(p), "Saude-ciencia");
  assert.equal(palavras(" café;água ;  mel. "), "café; água; mel.");
  assert.deepEqual(linhas(" A\n  \n B \n"), ["A", "B"]);
  assert.equal(contagem(" À  beira\ndo rio "), 4);
  assert.equal(contagem("  "), 0);
});

test("Seções são renumeradas e os contadores das subseções reiniciam", () => {
  const secoes = blocos(
    "# 9. Introdução\n## Origem\n### Área\n## 9.4 Etapas\n# Método\n## Amostra",
  );
  assert.deepEqual(
    secoes.map((s) => s.texto),
    [
      "1 INTRODUÇÃO",
      "1.1 Origem",
      "1.1.1 Área",
      "1.2 Etapas",
      "2 MÉTODO",
      "2.1 Amostra",
    ],
  );
  assert.equal(new Set(secoes.map((s) => s.id)).size, secoes.length);
});

test("Legenda, células e fonte do quadro são distintas de parágrafos e citações", () => {
  const b = blocos(
    "Parágrafo\n> Citação\nQuadro 1 – Valores\n| Item | Valor |\n|:---|---:|\n| Açaí | 2 |\nFonte: exemplo.",
  );
  assert.deepEqual(
    b.map((x) => x.tipo),
    ["texto", "citacao", "legenda", "tabela", "fonte"],
  );
  assert.deepEqual(b[3].linhas, [
    ["Item", "Valor"],
    ["Açaí", "2"],
  ]);
  assert.equal(b[1].texto, "Citação");
});

test("Avisos de resumo respeitam as faixas de cada modelo, incluindo os limites", () => {
  for (const [tipo, min, max] of [
    ["relatorio", 150, 500],
    ["artigo", 100, 250],
  ]) {
    for (const n of [min - 1, min, max, max + 1]) {
      const avisar = avisos(normalizar({ tipo, resumo: "palavra ".repeat(n) }));
      assert.equal(
        avisar.some((a) => a.includes("faixa")),
        n < min || n > max,
        tipo + " " + n,
      );
    }
  }
});

test("Avisos distinguem datas editoriais, tradução sem palavras-chave e salto de nível", () => {
  const p = normalizar({
    tipo: "artigo",
    abstract: "Example",
    corpo: "# Início\n### Salto",
  });
  const mensagem = avisos(p).join(" ");
  assert.match(mensagem, /datas editoriais/i);
  assert.match(mensagem, /inglês/);
  assert.match(mensagem, /níveis/);
  assert.doesNotMatch(
    avisos({ ...p, tipo: "relatorio" }).join(" "),
    /datas editoriais/i,
  );
});
