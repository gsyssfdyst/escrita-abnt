export const vazio = {
  tipo: "relatorio",
  titulo: "",
  subtitulo: "",
  autores: "",
  instituicao: "",
  curso: "",
  orientador: "",
  cidade: "",
  ano: "",
  natureza: "",
  afiliacao: "",
  submissao: "",
  aprovacao: "",
  resumo: "",
  palavrasChave: "",
  abstract: "",
  keywords: "",
  corpo: "",
  referencias: "",
  fonte: "Times New Roman",
  espacamento: "1",
};
export function normalizar(entrada) {
  if (
    !entrada ||
    typeof entrada !== "object" ||
    Array.isArray(entrada) ||
    !["titulo", "corpo", "resumo"].some((c) => typeof entrada[c] === "string")
  )
    throw Error("Escolha um projeto JSON do Escrita ABNT.");
  const p = { ...vazio };
  for (const chave of Object.keys(vazio)) {
    if (entrada[chave] != null) {
      if (
        typeof entrada[chave] !== "string" &&
        !(chave === "ano" && typeof entrada[chave] === "number")
      )
        throw Error("Confira o campo " + chave + ". Use texto simples.");
      p[chave] = String(entrada[chave])
        .replace(/\r\n?/g, "\n")
        .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
    }
  }
  if (!["relatorio", "artigo"].includes(p.tipo))
    throw Error("Use relatorio ou artigo no campo tipo.");
  if (
    !["Times New Roman", "Arial"].includes(p.fonte) ||
    !["1", "1.5"].includes(p.espacamento)
  )
    throw Error("Selecione a fonte e o espaçamento no editor.");
  return p;
}
export const linhas = (s) =>
  s
    .split("\n")
    .map((t) => t.trim())
    .filter(Boolean);
export const contagem = (s) => (s.trim() ? s.trim().split(/\s+/).length : 0);
export const palavras = (s) =>
  s
    .trim()
    .split(/\s*;\s*/)
    .filter(Boolean)
    .join("; ")
    .replace(/\.+$/, "") + ".";
export const titulo = (p) =>
  [p.titulo.trim() || "[Título]", p.subtitulo.trim()]
    .filter(Boolean)
    .join(": ");
export const nomeArquivo = (p) =>
  (p.titulo || p.tipo)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 90) || "documento";
export function blocos(texto) {
  const out = [],
    contador = [0, 0, 0];
  for (const l of linhas(texto)) {
    const h = l.match(/^(#{1,3})\s+(.+)$/);
    if (h) {
      const nivel = h[1].length;
      contador[nivel - 1]++;
      contador.fill(0, nivel);
      const rotulo = h[2].replace(/^\d{1,3}(?:\.\d+)*\.?\s+/, "");
      out.push({
        tipo: "titulo",
        nivel,
        texto:
          contador.slice(0, nivel).join(".") +
          " " +
          (nivel === 1 ? rotulo.toUpperCase() : rotulo),
        id: "Secao" + out.length,
      });
    } else if (l.startsWith("|") && l.endsWith("|")) {
      const celulas = l
        .slice(1, -1)
        .split("|")
        .map((c) => c.trim());
      if (celulas.every((c) => /^:?-{2,}:?$/.test(c))) continue;
      if (out.at(-1)?.tipo !== "tabela")
        out.push({ tipo: "tabela", linhas: [] });
      out.at(-1).linhas.push(celulas);
    } else if (/^>\s?/.test(l))
      out.push({ tipo: "citacao", texto: l.slice(1).trim() });
    else if (/^(Quadro|Tabela|Figura) \d+\s*[–—-]/i.test(l))
      out.push({ tipo: "legenda", texto: l });
    else if (/^Fonte:/i.test(l)) out.push({ tipo: "fonte", texto: l });
    else out.push({ tipo: "texto", texto: l });
  }
  return out;
}
export function avisos(p) {
  const a = [],
    rel = p.tipo === "relatorio";
  const faltam = [
    "titulo",
    "autores",
    "resumo",
    "palavrasChave",
    "corpo",
    "referencias",
    ...(rel ? ["instituicao", "cidade", "ano"] : []),
  ].filter((k) => !p[k].trim());
  const rotulos = {
    titulo: "título",
    autores: "autoria",
    palavrasChave: "palavras-chave",
    corpo: "texto",
    instituicao: "instituição",
    referencias: "referências",
  };
  if (faltam.length)
    a.push(
      "Preencha agora ou no Word os campos de " +
        faltam.map((k) => rotulos[k] || k).join(", ") +
        ".",
    );
  const n = contagem(p.resumo),
    min = rel ? 150 : 100,
    max = rel ? 500 : 250;
  if (n && (n < min || n > max))
    a.push(
      "O resumo tem " +
        n +
        " palavras. A faixa recomendada é de " +
        min +
        " a " +
        max +
        ".",
    );
  const secoes = blocos(p.corpo).filter((b) => b.tipo === "titulo");
  if (p.corpo.trim() && secoes.filter((b) => b.nivel === 1).length < 3)
    a.push(
      "Use # para indicar no mínimo introdução, desenvolvimento e considerações finais.",
    );
  if (secoes.some((b) => /^0\.|\.0\./.test(b.texto)))
    a.push(
      "Revise os níveis dos títulos. Use # antes de ## e ## antes de ###.",
    );
  if (!rel && (!p.submissao || !p.aprovacao))
    a.push(
      "Datas editoriais em aberto. Informe a submissão e a aprovação somente quando conhecidas.",
    );
  if (p.abstract && !p.keywords) a.push("Inclua as palavras-chave em inglês.");
  return a;
}
