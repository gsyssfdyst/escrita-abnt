import test from "node:test";
import assert from "node:assert/strict";
import { referencia } from "../src/referencia.mjs";
import { previa, partes } from "../src/previa.mjs";
import { blocos, normalizar } from "../src/modelo.mjs";

test("Data na abertura de título não é confundida com numeração", () => {
  assert.equal(
    blocos("# 2026 em perspectiva")[0].texto,
    "1 2026 EM PERSPECTIVA",
  );
});
test("Prévia escapa os dados importados em todas as partes", () => {
  const x = '<img src="x"> **A&B**';
  for (const tipo of ["relatorio", "artigo"]) {
    const p = normalizar({
      tipo,
      titulo: x,
      autores: x,
      resumo: x,
      abstract: x,
      corpo: "# " + x + "\n| " + x + " |\n> " + x,
      referencias: x,
    });
    for (const parte of partes(p)) {
      const tela = previa(p, parte);
      assert.doesNotMatch(tela, /<img/i);
      assert.match(tela, /&lt;img/i);
    }
  }
});
test("Referência de livro separa subtítulo, edição e editora", () => {
  const dados = {
    obra: "livro",
    autor: "SILVA, A.",
    nome: "Título",
    complemento: "subtítulo",
    edicao: "2. ed.",
    local: "Recife",
    editora: "Editora",
    data: "2024",
  };
  assert.equal(
    referencia(dados),
    "SILVA, A. **Título**: subtítulo. 2. ed. Recife: Editora, 2024.",
  );
});
test("Referência de artigo aceita identificador eletrônico e data de acesso", () => {
  const dados = {
    obra: "artigo",
    autor: "SILVA, Ana",
    nome: "Métodos",
    revista: "Revista Exemplo",
    volume: "3",
    paginas: "e0001",
    data: "2025",
    link: "https://example.org/teste",
    acesso: "2 fev. 2026",
  };
  assert.equal(
    referencia(dados),
    "SILVA, Ana. Métodos. **Revista Exemplo**, v. 3, e0001, 2025. Disponível em: https://example.org/teste. Acesso em: 2 fev. 2026.",
  );
});
