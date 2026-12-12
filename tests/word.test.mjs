import test from "node:test";
import assert from "node:assert/strict";
import { strFromU8, unzipSync } from "fflate";
import { documento, gerar } from "../src/word.mjs";

const base = {
  titulo: "Desempenho & inclusão",
  subtitulo: "aplicação local",
  resumo: "Um resumo.",
  palavrasChave: "pesquisa; avaliação",
  corpo: [
    "# Introdução",
    "Medição de **tempo** e *distância* com x < 2 & y > 1.",
    "## Método",
    "> Trecho citado.",
    "Quadro 1 – Comparação",
    "| Produto | Preço |",
    "| --- | --- |",
    "| Maçã | R$ 4,50 |",
    "Fonte: ilustração.",
    "# Resultados",
    "Observações.",
    "# Conclusão",
    "Síntese.",
  ].join("\n"),
  referencias: "AUTORIA. **Exemplo**.\nOUTRA AUTORIA. **Estudo**.",
};

// A leitura das partes do próprio DOCX dispensa Word e arquivos temporários.
async function abrir(projeto, paginas) {
  const dados = await gerar(projeto, paginas);
  const partes = unzipSync(new Uint8Array(await dados.arrayBuffer()));
  const xml = (nome) => strFromU8(partes[nome]);
  return {
    texto: xml("word/document.xml"),
    estilos: xml("word/styles.xml"),
    opcoes: xml("word/settings.xml"),
    cabecalho: xml("word/header1.xml"),
    metadados: xml("docProps/core.xml"),
  };
}

const relatorio = await abrir(base, { Secao0: 4, Referencias: 7 });
const artigo = await abrir({
  ...base,
  tipo: "artigo",
  autores: "Autora A\nAutor B",
  afiliacao: "Instituição de teste",
  abstract: "An abstract.",
  keywords: "study; evaluation",
  submissao: "01/02/2026",
  aprovacao: "15/03/2026",
  fonte: "Arial",
  espacamento: "1.5",
});

for (const [modelo, arquivo, n, fonte] of [
  ["Relatório", relatorio, 3, "Times New Roman"],
  ["Artigo", artigo, 1, "Arial"],
]) {
  test(
    modelo +
      " usa A4, margens de 3 e 2 cm, fonte de 12 pt e paginação no cabeçalho",
    () => {
      const secoes = arquivo.texto.match(/<w:sectPr>.*?<\/w:sectPr>/gs);
      assert.equal(secoes.length, n);
      // Medidas do Word em vigésimos de ponto.
      for (const s of secoes) {
        assert.match(s, /<w:pgSz [^>]*w:w="11906"[^>]*w:h="16838"/);
        const margens = s.match(/<w:pgMar [^>]*>/)[0];
        for (const [lado, valor] of Object.entries({
          top: 1701,
          left: 1701,
          right: 1134,
          bottom: 1134,
        })) {
          assert.ok(margens.includes("w:" + lado + '="' + valor + '"'));
        }
      }
      const padrao = arquivo.estilos.match(
        /<w:docDefaults>.*?<\/w:docDefaults>/s,
      )[0];
      assert.ok(padrao.includes('w:ascii="' + fonte + '"'));
      assert.match(padrao, /<w:sz w:val="24"/);
      assert.match(arquivo.cabecalho, />PAGE<\/w:instrText>/);
      assert.equal(
        secoes.filter((s) => s.includes("headerReference")).length,
        1,
      );
      assert.match(secoes.at(-1), /headerReference/);
    },
  );

  test(
    modelo +
      " mantém quadro editável, acentos, citação e caracteres XML escapados",
    () => {
      const { texto, metadados } = arquivo;
      assert.match(metadados, /Desempenho &amp; inclusão: aplicação local/);
      assert.match(texto, /x &lt; 2 &amp; y &gt; 1/);
      const trechos = texto.match(/<w:r>.*?<\/w:r>/gs);
      assert.match(
        trechos.find((t) => t.includes(">tempo<")),
        /<w:b\/>/,
      );
      assert.match(
        trechos.find((t) => t.includes(">distância<")),
        /<w:i\/>/,
      );
      assert.doesNotMatch(texto, /\*\*tempo\*\*|\*distância\*/);
      const citacao = texto
        .split("</w:p>")
        .find((p) => p.includes("Trecho citado."));
      assert.match(citacao, /w:left="2268"/);
      assert.match(citacao, /<w:sz w:val="20"/);
      const tabela = texto.match(/<w:tbl>.*?<\/w:tbl>/s)[0];
      assert.equal(tabela.match(/<w:tr>/g).length, 2);
      assert.equal(tabela.match(/<w:tc>/g).length, 4);
      assert.match(tabela, /<w:tblHeader/);
      assert.match(tabela, /Maçã/);
      assert.match(tabela, /R\$ 4,50/);
      assert.match(texto, /Fonte: ilustração\./);
      assert.match(texto, /pesquisa; avaliação\./);
      assert.ok(texto.indexOf("AUTORIA.") > texto.lastIndexOf("REFERÊNCIAS"));
      assert.ok(texto.indexOf("OUTRA AUTORIA.") > texto.indexOf("AUTORIA."));
    },
  );
}

test("Relatório reserva campos da capa e começa a contagem na folha de rosto", () => {
  const { texto } = relatorio;
  for (const campo of [
    "[INSTITUIÇÃO]",
    "[CURSO]",
    "[AUTOR OU EQUIPE]",
    "[Cidade]",
    "[Ano]",
    "[Nome de quem orientou]",
  ]) {
    assert.ok(texto.includes(campo), campo);
  }
  assert.equal(texto.match(/DESEMPENHO &amp; INCLUSÃO/g).length, 2);
  const secoes = texto.match(/<w:sectPr>.*?<\/w:sectPr>/gs);
  assert.match(secoes[1], /<w:pgNumType w:start="1"/);
  assert.ok(texto.indexOf("RESUMO") < texto.indexOf("SUMÁRIO"));
  assert.doesNotMatch(texto, /Submissão|Aprovação|ABSTRACT/);
});

test("Cada item do sumário aponta para seu título e tem página atualizável", () => {
  const { texto, opcoes } = relatorio;
  const ancoras = [
    ...texto.matchAll(/<w:hyperlink [^>]*w:anchor="([^"]+)"/g),
  ].map((m) => m[1]);
  const titulos = [
    ...texto.matchAll(/<w:bookmarkStart [^>]*w:name="([^"]+)"/g),
  ].map((m) => m[1]);
  const paginas = [...texto.matchAll(/PAGEREF (\w+) \\h/g)].map((m) => m[1]);
  assert.equal(ancoras.length, 5);
  assert.deepEqual(ancoras, titulos);
  assert.deepEqual(paginas, titulos);
  assert.match(texto, /PAGEREF Secao0 [^>]*><w:r><w:t[^>]*>4<\/w:t>/);
  assert.match(texto, /PAGEREF Referencias [^>]*><w:r><w:t[^>]*>7<\/w:t>/);
  assert.match(opcoes, /<w:updateFields/);
});

test("Artigo inclui afiliação, datas, abstract e espaçamento escolhido, sem capa nem sumário", () => {
  const { texto } = artigo;
  assert.doesNotMatch(
    texto,
    /SUMÁRIO|PAGEREF|\[CURSO\]|\[Cidade\]|<w:pageBreakBefore/,
  );
  for (const campo of [
    "Autora A",
    "Autor B",
    "Instituição de teste",
    "Resumo",
    "Abstract",
    "study; evaluation.",
    "01/02/2026",
    "15/03/2026",
  ]) {
    assert.ok(texto.includes(campo), campo);
  }
  assert.match(
    texto.split("</w:p>").find((p) => p.includes("Medição")),
    /w:line="360"/,
  );
  assert.match(
    texto.split("</w:p>").find((p) => p.includes("Trecho citado.")),
    /w:line="240"/,
  );
});

test("Quadros maiores que o limite do editor geram aviso legível", () => {
  assert.throws(
    () => documento({ corpo: "|" + "valor|".repeat(13) }),
    /12 colunas/,
  );
});

test("Relatório sem mapa de páginas mantém referências dinâmicas e aceita complementos em inglês", async () => {
  const { texto } = await abrir({
    ...base,
    abstract: "Bilingual summary.",
    keywords: "climate; water",
    autores: "Autora C",
    instituicao: "Instituição D",
    curso: "Curso E",
    cidade: "Município F",
    ano: 2026,
    orientador: "Docente G",
  });
  assert.match(texto, /PAGEREF Secao0/);
  assert.match(texto, /PAGEREF Referencias/);
  assert.match(texto, /ABSTRACT/);
  assert.match(texto, /climate; water\./);
  for (const campo of [
    "AUTORA C",
    "INSTITUIÇÃO D",
    "CURSO E",
    "Município F",
    "2026",
    "Docente G",
  ]) {
    assert.ok(texto.includes(campo), campo);
  }
});
