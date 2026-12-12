import {
  AlignmentType as A,
  Bookmark,
  BorderStyle,
  Document,
  Header,
  HeadingLevel,
  InternalHyperlink,
  Packer,
  PageNumber,
  Paragraph,
  SimpleField,
  Tab,
  TabStopType,
  LeaderType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { normalizar, blocos, linhas, palavras, titulo } from "./modelo.mjs";

const cm = (n) => Math.round((n * 1440) / 2.54);
const largura = cm(16);
const paginas = {
  size: { width: cm(21), height: cm(29.7) },
  margin: {
    top: cm(3),
    bottom: cm(2),
    left: cm(3),
    right: cm(2),
    header: cm(2),
    footer: cm(1.5),
  },
};
const marcas = (s, attrs = {}) =>
  s
    .split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
    .filter(Boolean)
    .map((t) => {
      const n =
        t.startsWith("**") && t.endsWith("**")
          ? 2
          : t.startsWith("*") && t.endsWith("*") && t.length > 1
            ? 1
            : 0;
      return new TextRun({
        ...attrs,
        text: n ? t.slice(n, -n) : t,
        ...(n === 2 ? { bold: true } : n === 1 ? { italics: true } : {}),
      });
    });
const par = (s, op = {}, estilo = {}) =>
  new Paragraph({ children: marcas(s, estilo), ...op });
const central = (s, antes = 0, forte = false, op = {}) =>
  par(
    s,
    {
      alignment: A.CENTER,
      spacing: { before: antes, after: 0, line: 240 },
      ...op,
    },
    { bold: forte },
  );
const tituloSimples = (s, quebra = false) =>
  central(s, 0, true, {
    pageBreakBefore: quebra,
    keepNext: true,
    spacing: { before: 0, after: 300, line: 240 },
  });
const cabecalho = () =>
  new Header({
    children: [
      new Paragraph({
        alignment: A.RIGHT,
        spacing: { line: 240, after: 0 },
        children: [new TextRun({ size: 20, children: [PageNumber.CURRENT] })],
      }),
    ],
  });
const disponivel = (valor, nome) => valor.trim() || "[" + nome + "]";

function folha(p, capa) {
  const inicio = [
    central(disponivel(p.instituicao, "Instituição").toUpperCase(), 0, true),
    central(disponivel(p.curso, "Curso").toUpperCase()),
  ];
  const autores = linhas(disponivel(p.autores, "Autor ou equipe"));
  inicio.push(
    ...autores.map((a, i) => central(a.toUpperCase(), i ? 0 : cm(2))),
  );
  inicio.push(central(titulo(p).toUpperCase(), cm(capa ? 5.2 : 4.1), true));
  if (!capa) {
    const recuo = {
      indent: { left: cm(8) },
      spacing: { before: cm(1.7), line: 240, after: 0 },
      alignment: A.JUSTIFIED,
    };
    inicio.push(par(disponivel(p.natureza, "Finalidade do relatório"), recuo));
    inicio.push(
      par("Orientação: " + disponivel(p.orientador, "Nome de quem orientou"), {
        ...recuo,
        alignment: A.LEFT,
        spacing: { before: 220, line: 240 },
      }),
    );
  }
  inicio.push(
    central(disponivel(p.cidade, "Cidade"), cm(capa ? 8.4 : 5.4)),
    central(disponivel(p.ano, "Ano")),
  );
  return inicio;
}
function resumo(p, rel, ingles = false) {
  const valor = ingles ? p.abstract : p.resumo,
    chave = ingles ? p.keywords : p.palavrasChave;
  return [
    rel
      ? tituloSimples(ingles ? "ABSTRACT" : "RESUMO", true)
      : par(
          ingles ? "Abstract" : "Resumo",
          { keepNext: true, spacing: { before: 260, after: 120 } },
          { bold: true },
        ),
    par(
      disponivel(valor, ingles ? "Abstract" : "Resumo").replace(/\s+/g, " "),
      { alignment: A.JUSTIFIED, spacing: { line: 240, after: 200 } },
    ),
    par(
      (ingles ? "**Keywords:** " : "**Palavras-chave:** ") +
        (chave.trim() ? palavras(chave) : "[Preencher]"),
      { spacing: { line: 240, after: 180 } },
    ),
  ];
}
function artigo(p) {
  return [
    central(titulo(p), 0, true),
    ...linhas(disponivel(p.autores, "Autor ou equipe")).map((a) =>
      par(a, { alignment: A.RIGHT, spacing: { before: 170 } }),
    ),
    ...[p.afiliacao || p.instituicao]
      .filter(Boolean)
      .map((a) =>
        par(a, { alignment: A.RIGHT, spacing: { before: 90 } }, { size: 20 }),
      ),
    ...resumo(p, false),
    ...(p.abstract.trim() ? resumo(p, false, true) : []),
    par(
      "Submissão: " +
        disponivel(p.submissao, "data") +
        "      Aprovação: " +
        disponivel(p.aprovacao, "data"),
      { spacing: { before: 120, after: 150 } },
      { size: 20 },
    ),
  ];
}
function sumario(secoes, mapa) {
  return [
    tituloSimples("SUMÁRIO", true),
    ...secoes.map(
      (b) =>
        new Paragraph({
          spacing: { line: 240, after: 140 },
          tabStops: [
            {
              type: TabStopType.RIGHT,
              position: largura - 40,
              leader: LeaderType.DOT,
            },
          ],
          children: [
            new InternalHyperlink({
              anchor: b.id,
              children: [
                new TextRun({
                  text: b.texto,
                  bold: b.nivel === 1,
                  color: "000000",
                }),
              ],
            }),
            new TextRun({ children: [new Tab()] }),
            new SimpleField(
              "PAGEREF " + b.id + " \\h",
              String(mapa[b.id] ?? ""),
            ),
          ],
        }),
    ),
  ];
}
function quadro(linhas) {
  const n = Math.max(...linhas.map((l) => l.length));
  if (n > 12) throw Error("Use até 12 colunas em cada quadro.");
  const pesos = Array.from({ length: n }, (_, j) =>
    Math.sqrt(
      Math.max(12, ...linhas.map((l) => Math.min(100, l[j]?.length || 0))),
    ),
  );
  const col = pesos.map((v) =>
    Math.floor((largura * v) / pesos.reduce((s, p) => s + p, 0)),
  );
  const borda = { style: BorderStyle.SINGLE, color: "575757", size: 5 };
  return new Table({
    width: { size: largura, type: WidthType.DXA },
    columnWidths: col,
    layout: TableLayoutType.FIXED,
    borders: {
      top: borda,
      right: borda,
      bottom: borda,
      left: borda,
      insideHorizontal: borda,
      insideVertical: borda,
    },
    margins: { top: 65, bottom: 65, left: 85, right: 85 },
    rows: linhas.map(
      (l, i) =>
        new TableRow({
          cantSplit: true,
          tableHeader: i === 0,
          children: col.map(
            (v, j) =>
              new TableCell({
                width: { size: v, type: WidthType.DXA },
                shading: i === 0 ? { fill: "EDEDED" } : undefined,
                children: [
                  par(
                    l[j] || "",
                    {
                      alignment: A.LEFT,
                      spacing: { line: 240, before: 0, after: 0 },
                    },
                    { size: 20, bold: i === 0 },
                  ),
                ],
              }),
          ),
        }),
    ),
  });
}
export function documento(entrada, mapa = {}) {
  const p = normalizar(entrada),
    rel = p.tipo === "relatorio",
    linha = Math.round(Number(p.espacamento) * 240);
  const run = { font: p.fonte, size: 24, color: "000000" };
  const cab = {
    run: { ...run, bold: true },
    paragraph: {
      keepNext: true,
      keepLines: true,
      spacing: { before: 270, after: 230, line: 240 },
    },
  };
  const lista = blocos(p.corpo || "# Introdução\n[Texto do trabalho]");
  const refs = {
    tipo: "titulo",
    nivel: 1,
    texto: "REFERÊNCIAS",
    id: "Referencias",
  };
  const secoes = lista.filter((b) => b.tipo === "titulo").concat(refs);
  const sections = [];
  if (rel) {
    sections.push({ properties: { page: paginas }, children: folha(p, true) });
    sections.push({
      properties: { page: { ...paginas, pageNumbers: { start: 1 } } },
      children: [
        ...folha(p, false),
        ...resumo(p, true),
        ...(p.abstract.trim() ? resumo(p, true, true) : []),
        ...sumario(secoes, mapa),
      ],
    });
  }
  const conteudo = rel ? [] : artigo(p);
  for (const b of [...lista, refs]) {
    if (b.tipo === "titulo") {
      const referencia = b === refs;
      conteudo.push(
        new Paragraph({
          heading: [
            HeadingLevel.HEADING_1,
            HeadingLevel.HEADING_2,
            HeadingLevel.HEADING_3,
          ][b.nivel - 1],
          alignment: referencia ? A.CENTER : A.LEFT,
          pageBreakBefore: rel && b.nivel === 1 && conteudo.length > 0,
          spacing: {
            before: rel && b.nivel === 1 ? 0 : 260,
            after: 230,
            line: 240,
          },
          children: [
            new Bookmark({
              id: b.id,
              children: [new TextRun({ text: b.texto, ...run, bold: true })],
            }),
          ],
        }),
      );
    } else if (b.tipo === "tabela") conteudo.push(quadro(b.linhas));
    else if (b.tipo === "citacao")
      conteudo.push(
        par(
          b.texto,
          {
            indent: { left: cm(4) },
            alignment: A.JUSTIFIED,
            spacing: { line: 240, before: 180, after: 180 },
          },
          { size: 20 },
        ),
      );
    else if (b.tipo === "legenda" || b.tipo === "fonte")
      conteudo.push(
        par(
          b.texto,
          {
            keepNext: b.tipo === "legenda",
            spacing: { line: 240, before: 140, after: 110 },
          },
          { size: 20 },
        ),
      );
    else
      conteudo.push(
        par(b.texto, {
          alignment: A.JUSTIFIED,
          indent: { firstLine: cm(1.25) },
          spacing: { line: linha, before: 0, after: 0 },
          widowControl: true,
        }),
      );
  }
  for (const r of linhas(p.referencias || "[Referências consultadas]"))
    conteudo.push(
      par(r, {
        alignment: A.LEFT,
        keepLines: true,
        spacing: { line: 240, after: 240 },
      }),
    );
  sections.push({
    properties: { page: paginas },
    headers: { default: cabecalho() },
    children: conteudo,
  });
  return new Document({
    title: titulo(p),
    creator: p.autores || "Escrita ABNT",
    description: "Documento editável",
    features: { updateFields: true },
    styles: {
      default: {
        document: {
          run,
          paragraph: { spacing: { line: 240, after: 0, before: 0 } },
        },
        heading1: cab,
        heading2: cab,
        heading3: cab,
      },
    },
    sections,
  });
}
export const gerar = (p, mapa = {}) => Packer.toBlob(documento(p, mapa));
