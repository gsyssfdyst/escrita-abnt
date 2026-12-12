import { blocos, linhas, titulo, palavras } from "./modelo.mjs";
export const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const rich = (s) =>
  esc(s).replace(/\*\*([^*]+)\*\*|\*([^*]+)\*/g, (_, forte, italico) =>
    forte ? "<b>" + forte + "</b>" : "<em>" + italico + "</em>",
  );
const texto = (s, n) =>
  s.trim() ? rich(s.trim()) : '<span class="falta">[' + n + "]</span>";
const resumo = (s, chaves, en = false) =>
  "<h3>" +
  (en ? "Abstract" : "Resumo") +
  '</h3><div class="abstract">' +
  texto(s, en ? "Abstract" : "Resumo") +
  '</div><div class="keywords"><b>' +
  (en ? "Keywords" : "Palavras-chave") +
  ": </b>" +
  (chaves.trim() ? rich(palavras(chaves)) : "[Preencher]") +
  "</div>";
const tabela = (b) =>
  "<table>" +
  b.linhas
    .map(
      (l, i) =>
        "<tr>" +
        l
          .map((c) =>
            i ? "<td>" + rich(c) + "</td>" : "<th>" + rich(c) + "</th>",
          )
          .join("") +
        "</tr>",
    )
    .join("") +
  "</table>";
function montar(b) {
  if (b.tipo === "tabela") return tabela(b);
  if (b.tipo === "titulo") return "<h4>" + esc(b.texto) + "</h4>";
  return '<div class="' + b.tipo + '">' + rich(b.texto) + "</div>";
}
export function partes(p) {
  return p.tipo === "relatorio"
    ? [
        "Capa",
        "Folha de rosto",
        "Resumo",
        ...(p.abstract.trim() ? ["Abstract"] : []),
        "Sumário",
        "Texto",
        "Referências",
      ]
    : ["Abertura", "Texto", "Referências"];
}
export function previa(p, pagina) {
  const autores =
    linhas(p.autores).map(rich).join("<br>") || "[Autor ou equipe]";
  switch (pagina) {
    case "Capa":
    case "Folha de rosto":
      return (
        '<div class="cover"><div class="school"><b>' +
        texto(p.instituicao, "Instituição") +
        "</b><br>" +
        texto(p.curso, "Curso") +
        '</div><div class="authors">' +
        autores +
        '</div><div class="topic">' +
        rich(titulo(p)) +
        "</div>" +
        (pagina === "Capa"
          ? ""
          : '<div class="nature">' +
            texto(p.natureza, "Finalidade do relatório") +
            "<br><br>Orientação: " +
            texto(p.orientador, "Nome de quem orientou") +
            "</div>") +
        '<div class="city">' +
        texto(p.cidade, "Cidade") +
        "<br>" +
        texto(p.ano, "Ano") +
        "</div></div>"
      );
    case "Abertura":
      return (
        '<div class="article"><b>' +
        rich(titulo(p)) +
        '</b><div class="by">' +
        autores +
        "<br>" +
        rich(p.afiliacao || p.instituicao) +
        "</div>" +
        resumo(p.resumo, p.palavrasChave) +
        (p.abstract.trim() ? resumo(p.abstract, p.keywords, true) : "") +
        "<small>Submissão: " +
        texto(p.submissao, "data") +
        " &nbsp; Aprovação: " +
        texto(p.aprovacao, "data") +
        "</small></div>"
      );
    case "Resumo":
      return resumo(p.resumo, p.palavrasChave);
    case "Abstract":
      return resumo(p.abstract, p.keywords, true);
    case "Sumário":
      return (
        "<h3>Sumário</h3>" +
        [
          ...blocos(p.corpo || "# Introdução").filter(
            (b) => b.tipo === "titulo",
          ),
          { texto: "REFERÊNCIAS", nivel: 1 },
        ]
          .map(
            (b) =>
              '<div class="sum n' +
              b.nivel +
              '">' +
              esc(b.texto) +
              "<span></span></div>",
          )
          .join("")
      );
    case "Texto":
      return blocos(p.corpo || "# Introdução\n[Texto do trabalho]")
        .map(montar)
        .join("");
    case "Referências":
      return (
        "<h3>Referências</h3>" +
        linhas(p.referencias || "[Referências consultadas]")
          .map((l) => '<div class="ref">' + rich(l) + "</div>")
          .join("")
      );
  }
}
