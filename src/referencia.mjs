// Os autores entram como aparecem na referência. Preservar siglas e nomes compostos.
function ponto(s) {
  return /[.?!]$/.test(s) ? s : s + ".";
}
export function referencia(dados) {
  const d = Object.fromEntries(
    Object.entries(dados).map(([k, v]) => [k, v.trim()]),
  );
  const livro = d.obra === "livro";
  const titulo =
    (livro ? "**" + d.nome + "**" : d.nome) +
    (d.complemento ? ": " + d.complemento : "");
  let partes = [ponto(d.autor), ponto(titulo)];
  if (livro) {
    if (d.edicao) partes.push(ponto(d.edicao));
    partes.push(
      ponto((d.local ? d.local + ": " : "") + d.editora + ", " + d.data),
    );
  } else {
    partes.push(
      ponto(
        [
          "**" + d.revista + "**",
          d.local,
          d.volume && "v. " + d.volume,
          d.numero && "n. " + d.numero,
          d.paginas,
          d.data,
        ]
          .filter(Boolean)
          .join(", "),
      ),
    );
  }
  if (d.doi) partes.push(ponto("DOI: " + d.doi));
  if (d.link)
    partes.push(
      ponto("Disponível em: " + d.link),
      ponto("Acesso em: " + d.acesso),
    );
  return partes.join(" ");
}
