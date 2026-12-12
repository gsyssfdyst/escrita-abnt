import { referencia } from "./referencia.mjs";
import {
  FileText,
  BookOpen,
  AlignLeft,
  NotebookPen,
  BookMarked,
  SlidersHorizontal,
  ClipboardCheck,
  SquareTerminal,
  CircleHelp,
  Download,
  Plus,
  Minus,
  FolderOpen,
  Folder,
  Save,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
  Eye,
  Maximize2,
  Minimize2,
  PenLine,
  Bold,
  Italic,
  Quote,
  Table2,
  Copy,
  Undo2,
  GraduationCap,
  FilePenLine,
  Heading1,
  Heading2,
  Heading3,
  Check,
  FileCheck2,
  AlertCircle,
  BookText,
  Library,
} from "lucide";
import {
  vazio,
  normalizar,
  linhas,
  avisos,
  nomeArquivo,
  contagem,
} from "./modelo.mjs";
import { esc, partes, previa } from "./previa.mjs";
import rel from "../exemplos/relatorio.json";
import art from "../exemplos/artigo.json";

const $ = (s) => document.querySelector(s);
const icons = {
  report: FileText,
  article: BookOpen,
  pen: PenLine,
  align: AlignLeft,
  write: NotebookPen,
  refs: BookMarked,
  settings: SlidersHorizontal,
  review: ClipboardCheck,
  code: SquareTerminal,
  help: CircleHelp,
  download: Download,
  plus: Plus,
  minus: Minus,
  folder: Folder,
  open: FolderOpen,
  save: Save,
  saved: CheckCheck,
  down: ChevronDown,
  left: ChevronLeft,
  right: ChevronRight,
  x: X,
  eye: Eye,
  max: Maximize2,
  min: Minimize2,
  bold: Bold,
  italic: Italic,
  quote: Quote,
  table: Table2,
  copy: Copy,
  undo: Undo2,
  school: GraduationCap,
  id: FilePenLine,
  h1: Heading1,
  h2: Heading2,
  h3: Heading3,
  check: Check,
  ok: FileCheck2,
  alert: AlertCircle,
  book: BookText,
  library: Library,
};
const icon = (i) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  icons[i]
    .map(
      ([tag, a]) =>
        "<" +
        tag +
        " " +
        Object.entries(a)
          .map(([k, v]) => k + '="' + v + '"')
          .join(" ") +
        "/>",
    )
    .join("") +
  "</svg>";
document
  .querySelectorAll("[data-i]")
  .forEach((el) => (el.outerHTML = icon(el.dataset.i)));
const key = "escrita-abnt.v1";
let projeto = normalizar(rel),
  demo = true,
  etapa = 0,
  pagina = "Capa",
  zoom = 1,
  substituto,
  timer;
try {
  const item = JSON.parse(localStorage.getItem(key));
  if (item) {
    projeto = normalizar(item.projeto);
    demo = item.demo === true;
  }
} catch {}
const relatorio = () => projeto.tipo === "relatorio";
const lista = [
  ["id", "Identificação", "Defina o tipo de trabalho e os dados principais."],
  ["school", "Instituição", "Preencha os dados da capa e da folha de rosto."],
  [
    "align",
    "Resumo",
    "Apresente o objetivo, o método e os principais resultados.",
  ],
  ["write", "Texto", "Organize seu trabalho em seções e subseções."],
  [
    "refs",
    "Referências",
    "Insira as fontes citadas no trabalho, uma por linha.",
  ],
  [
    "settings",
    "Formatação",
    "Ajuste o modelo às orientações da sua instituição.",
  ],
  [
    "review",
    "Revisão",
    "Confira o que ainda precisa de atenção antes de exportar.",
  ],
  ["code", "Usar com Codex", ""],
];
const acao = (id, s, cl = "", atrib = "") =>
  '<button class="' +
  cl +
  '" data-do="' +
  id +
  '" ' +
  atrib +
  ">" +
  s +
  "</button>";
function salvar() {
  try {
    localStorage.setItem(key, JSON.stringify({ projeto, demo }));
    $("#status").innerHTML = icon("saved") + "Salvo neste navegador";
  } catch {
    $("#status").innerHTML = icon("alert") + "Salve uma cópia em JSON";
  }
}
function notificar(s) {
  clearTimeout(timer);
  $("#toast").textContent = s;
  $("#toast").hidden = false;
  timer = setTimeout(() => ($("#toast").hidden = true), 4800);
}
function campo(k, label, ph = "", rows = 0, info = "") {
  const attrs =
    'id="' + k + '" data-key="' + k + '" placeholder="' + esc(ph) + '"';
  return (
    '<div class="field"><label for="' +
    k +
    '">' +
    label +
    "</label>" +
    (rows
      ? "<textarea " +
        attrs +
        ' rows="' +
        rows +
        '">' +
        esc(projeto[k]) +
        "</textarea>"
      : "<input " + attrs + ' value="' + esc(projeto[k]) + '">') +
    (info ? "<small>" + info + "</small>" : "") +
    "</div>"
  );
}
function seletor(k, label, options) {
  return (
    '<div class="field"><label for="' +
    k +
    '">' +
    label +
    '</label><select id="' +
    k +
    '" data-key="' +
    k +
    '">' +
    options
      .map(
        ([v, l]) =>
          '<option value="' +
          v +
          '" ' +
          (projeto[k] === v ? "selected" : "") +
          ">" +
          l +
          "</option>",
      )
      .join("") +
    "</select></div>"
  );
}
const opcoes = () =>
  '<div class="field"><span class="label">Tipo de documento</span><div class="seg">' +
  ["relatorio", "artigo"]
    .map((v, i) =>
      acao(
        v,
        icon(i ? "article" : "report") +
          (i ? "Artigo científico" : "Relatório técnico"),
        "",
        'aria-pressed="' + (projeto.tipo === v) + '"',
      ),
    )
    .join("") +
  "</div></div>";
const ferramentas = [
  ["h1", "Seção"],
  ["h2", "Subseção"],
  ["h3", "Terceiro nível"],
  ["bold", "Negrito"],
  ["italic", "Itálico"],
  ["quote", "Citação longa"],
  ["table", "Quadro"],
];
function formulario() {
  const r = relatorio(),
    p = projeto;
  switch (etapa) {
    case 0:
      return (
        opcoes() +
        campo("titulo", "Título do trabalho", "Digite o título") +
        campo(
          "subtitulo",
          "Subtítulo <span>opcional</span>",
          "Complemento do título",
        ) +
        campo("autores", "Autoria", "Nome completo", 2, "Um autor por linha.") +
        (r
          ? ""
          : campo(
              "afiliacao",
              "Afiliação",
              "Instituição, departamento e contato",
            ))
      );
    case 1:
      return r
        ? campo("instituicao", "Instituição", "Nome da instituição") +
            campo("curso", "Curso", "Nome do curso") +
            campo("orientador", "Orientação", "Nome de quem orientou") +
            campo(
              "natureza",
              "Finalidade do relatório",
              "Relatório técnico apresentado…",
              3,
            ) +
            '<div class="row">' +
            campo("cidade", "Cidade", "Cidade") +
            campo("ano", "Ano", "Ano") +
            "</div>"
        : campo("submissao", "Data de submissão", "dd/mm/aaaa") +
            campo("aprovacao", "Data de aprovação", "dd/mm/aaaa") +
            "<p>O Word exibirá [data] nos campos em aberto.</p>";
    case 2:
      return (
        campo(
          "resumo",
          "Resumo em português",
          "Escreva em um único parágrafo.",
          10,
          '<span id="resWords"></span> · Recomendação de ' +
            (r ? "150 a 500" : "100 a 250") +
            " palavras.",
        ) +
        campo(
          "palavrasChave",
          "Palavras-chave",
          "tema; método; contexto",
          2,
          "Separe os termos com ponto e vírgula.",
        ) +
        "<details " +
        (p.abstract || p.keywords ? "open" : "") +
        "><summary>" +
        icon("down") +
        "Resumo em inglês (opcional)</summary>" +
        campo("abstract", "Abstract", "Abstract", 8) +
        campo("keywords", "Keywords", "Keywords") +
        "</details>"
      );
    case 3:
      return (
        '<div class="toolbox" role="group" aria-label="Marcar texto">' +
        ferramentas
          .map(([i, n]) =>
            acao(
              "mark-" + i,
              icon(i),
              "",
              'title="' + n + '" aria-label="' + n + '"',
            ),
          )
          .join("") +
        "</div>" +
        campo(
          "corpo",
          "Texto do trabalho",
          "# Introdução\n\nApresente o objetivo.\n\n# Método\n\nDescreva as etapas.\n\n# Considerações finais",
          17,
          '<span id="bodyWords"></span> · A numeração das seções é automática.',
        ) +
        "<details><summary>" +
        icon("help") +
        "Como organizar o texto</summary><p>Cada linha de texto vira um parágrafo. Para criar títulos, use #, ## ou ### seguidos de espaço. Selecione o trecho para aplicar **negrito** ou *itálico*. Use &gt; para uma citação longa e indique a fonte. O botão de quadro insere um modelo editável.</p></details>"
      );
    case 4:
      return (
        acao(
          "fonte-ref",
          icon("plus") + "Montar referência",
          "secondary criar-ref",
        ) +
        campo(
          "referencias",
          "Lista de referências",
          "Inclua os dados completos de cada fonte.",
          15,
          "Use **negrito** ou *itálico* para destacar títulos.",
        ) +
        "<p>As referências mantêm a ordem e os dados que você informar. Confira a correspondência com as citações e a NBR 6023 antes de entregar.</p>"
      );
    case 5:
      return (
        seletor("fonte", "Fonte", [
          ["Times New Roman", "Times New Roman"],
          ["Arial", "Arial"],
        ]) +
        seletor("espacamento", "Entrelinhas do texto", [
          ["1", "Simples"],
          ["1.5", "1,5 linha"],
        ]) +
        "<h2>Padrões do modelo</h2><dl><dt>Papel</dt><dd>A4</dd><dt>Margens superior e esquerda</dt><dd>3 cm</dd><dt>Margens inferior e direita</dt><dd>2 cm</dd><dt>Texto e títulos</dt><dd>12 pt</dd><dt>Citações longas</dt><dd>10 pt, recuo de 4 cm</dd><dt>Início de seção principal</dt><dd>" +
        (r ? "Nova página" : "Contínuo") +
        "</dd></dl><p>A prévia mostra a estrutura. Confira a paginação final no Word.</p>"
      );
    case 6: {
      let itens = avisos(p);
      if (demo || [rel.corpo, art.corpo].includes(projeto.corpo))
        itens.unshift(
          "Este é um exemplo didático. Substitua o conteúdo antes de entregar.",
        );
      if (/\[[^\]]+\]/.test([p.corpo, p.referencias].join("\n")))
        itens.push(
          "Confira os trechos entre colchetes no texto e nas referências.",
        );
      return (
        "<h2>" +
        contagem(p.corpo) +
        " palavras no texto</h2><p>" +
        contagem(p.resumo) +
        " no resumo · " +
        linhas(p.referencias).length +
        ' linha(s) de referências</p><ul class="checks">' +
        (itens.length
          ? itens.map((i) => "<li>" + icon("alert") + esc(i) + "</li>").join("")
          : "<li>" +
            icon("check") +
            "Nenhuma pendência detectada nos campos verificados.</li>") +
        "</ul><p>Revise dados, citações e fontes. O editor não verifica a exatidão das informações nem todas as regras da instituição.</p>" +
        (r
          ? "<p>Após abrir no Word ou alterar a paginação, selecione o documento inteiro e pressione F9 para atualizar os números do sumário.</p>"
          : "") +
        acao("word", icon("download") + "Exportar Word", "primary")
      );
    }
  }
}
function painel() {
  lista[1] = relatorio()
    ? [
        "school",
        "Instituição",
        "Preencha os dados da capa e da folha de rosto.",
      ]
    : [
        "school",
        "Dados editoriais",
        "Insira as datas quando fornecidas pelo periódico.",
      ];
  const nav = lista.map(([i, t], j) =>
    acao(
      "step-" + j,
      icon(i) + t,
      "",
      j === etapa ? 'aria-current="step"' : "",
    ),
  );
  $("#partes").innerHTML = nav.slice(0, 5).join("");
  $("#ferramentas").innerHTML = nav.slice(5).join("");
  $("#steps").innerHTML = lista
    .map(([, t], i) => '<option value="' + i + '">' + t + "</option>")
    .join("");
  $("#steps").value = etapa;
  const [, nome, desc] = lista[etapa];
  $("#editor").innerHTML =
    '<div class="head"><h1 tabindex="-1">' +
    nome +
    "</h1>" +
    (demo ? '<span class="demo">Exemplo</span>' : "") +
    '</div><p class="intro">' +
    desc +
    "</p>" +
    formulario() +
    '<div class="bottom">' +
    (etapa
      ? acao("voltar", "Voltar", "secondary")
      : demo
        ? acao("novo", "Começar em branco", "link")
        : acao("abrir", icon("open") + "Abrir JSON", "link")) +
    (etapa < 6
      ? acao("avancar", "Continuar", "primary")
      : acao("salvar", "Salvar JSON", "secondary")) +
    "</div>";
  $(".editor").scrollTop = 0;
  $("#switch").innerHTML = icon("eye") + "Prévia";
  document.body.classList.remove("preview", "expanded");
  $("#expandir").setAttribute("aria-label", "Ampliar prévia");
  atualizar();
}
function atualizar() {
  if ($("#resWords"))
    $("#resWords").textContent = contagem(projeto.resumo) + " palavras";
  if ($("#bodyWords"))
    $("#bodyWords").textContent = contagem(projeto.corpo) + " palavras";
  const arr = partes(projeto);
  if (!arr.includes(pagina)) pagina = arr[0];
  $("#parte").innerHTML = arr
    .map((nome) => "<option>" + nome + "</option>")
    .join("");
  $("#parte").value = pagina;
  $('[data-do="ant"]').disabled = pagina === arr[0];
  $('[data-do="prox"]').disabled = pagina === arr.at(-1);
  $("#paper").style.fontFamily = projeto.fonte;
  $("#paper").style.setProperty(
    "--inter",
    projeto.espacamento === "1" ? "1.16" : "1.72",
  );
  $("#paper").innerHTML = previa(projeto, pagina);
  $("#expandir").innerHTML = icon(
    document.body.classList.contains("expanded") ? "min" : "max",
  );
  ajustar();
}
function ajustar() {
  const width = $(".scroll").clientWidth;
  if (!width) return;
  const real = Math.round(
    Math.min(
      width - (width > 500 ? 88 : 38),
      ($(".scroll").clientHeight - 22) * 0.707,
    ),
  );
  const base = Math.max(Math.min(width - 40, 300), real);
  $(".wrap").style.width = Math.round(base * zoom) + "px";
  $("#zoom").textContent = Math.round(zoom * 100) + "%";
  $("[data-do=menos]").disabled = zoom <= 0.65;
  $("[data-do=mais]").disabled = zoom >= 1.8;
}
function ver(s) {
  pagina = s;
  atualizar();
  $(".scroll").scrollTop = 0;
  $(".scroll").scrollLeft = 0;
}
function ir(indice) {
  if (indice === 7) {
    $("#steps").value = etapa;
    return codex();
  }
  etapa = indice;
  const primeira = relatorio() ? "Capa" : "Abertura";
  pagina = [
    primeira,
    relatorio() ? "Folha de rosto" : primeira,
    relatorio() ? "Resumo" : primeira,
    "Texto",
    "Referências",
    "Texto",
    relatorio() ? "Sumário" : primeira,
  ][indice];
  painel();
  $(".scroll").scrollTop = 0;
}
function baixar(blob, ext, dados = projeto) {
  const a = document.createElement("a");
  a.download = nomeArquivo(dados) + "." + ext;
  a.href = URL.createObjectURL(blob);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 45000);
}
function modal(t, html) {
  $("#dialog").innerHTML = '<h2 id="d-heading">' + t + "</h2>" + html;
  $("dialog").showModal();
}
function fechar() {
  $("dialog").close();
}
function trocar(p, exemplo = false) {
  substituto = { projeto: normalizar(p), demo: exemplo };
  if (
    demo ||
    Object.keys(vazio).every((k) => k === "tipo" || vazio[k] === projeto[k])
  )
    return aplicar();
  modal(
    "Trocar de documento?",
    '<p>O editor mantém um rascunho por navegador. Salve o documento atual em JSON para guardar uma cópia antes de trocar.</p><div class="actions">' +
      acao("salvar", "Salvar atual em JSON", "secondary") +
      acao("aplicar", "Trocar documento", "primary") +
      "</div>",
  );
}
function aplicar() {
  ({ projeto, demo } = substituto);
  fechar();
  ir(0);
  salvar();
}
function codex() {
  const pedido =
    "Trabalhe no projeto do Escrita ABNT em anexo. Use somente dados, anotações e fontes que eu fornecer. Revise a clareza do texto, preserve os fatos, as citações e as chaves do JSON. Deixe em branco os dados ausentes. Indique lacunas na conversa sem inventar autores, datas, resultados ou referências. No campo corpo, use #, ## e ### para títulos sem numeração e uma linha por parágrafo. Mantenha cada referência completa em uma linha de referencias. Entregue o arquivo revisado.json válido em UTF-8 para reabrir no editor.";
  modal(
    "Usar com Codex",
    '<p>Você controla o que compartilha. O editor não envia o seu texto para o Codex.</p><ol><li>Baixe o projeto e anexe o JSON à conversa com o Codex.</li><li>Envie suas anotações ou fontes junto com a instrução abaixo.</li><li>Abra o JSON revisado aqui e confira o resultado.</li></ol><label for="prompt">Instrução para o Codex</label><textarea readonly id="prompt" rows="5">' +
      esc(pedido) +
      '</textarea><div class="actions">' +
      acao("copiar", icon("copy") + "Copiar instrução", "secondary") +
      acao("salvar", icon("save") + "Salvar JSON", "primary") +
      acao("abrir", icon("open") + "Abrir JSON", "secondary") +
      "</div>",
  );
}
function montarReferencia() {
  const campoRef = (id, rotulo, ph = "", obrigatorio = false, tipo = "text") =>
    '<div class="field"><label for="ref-' +
    id +
    '">' +
    rotulo +
    (obrigatorio ? " *" : "") +
    '</label><input type="' +
    tipo +
    '" id="ref-' +
    id +
    '" name="' +
    id +
    '" placeholder="' +
    ph +
    '" ' +
    (obrigatorio ? "required" : "") +
    "></div>";
  modal(
    "Montar referência",
    '<form id="referenciar"><p>Preencha os dados da fonte. Os campos com * são obrigatórios.</p><div class="field"><label for="obra">Tipo de fonte</label><select id="obra" name="obra"><option value="livro">Livro</option><option value="artigo">Artigo de periódico</option></select></div>' +
      campoRef("autor", "Autoria", "SOBRENOME, Nome; SOBRENOME, Nome", true) +
      campoRef("nome", "Título", "Título da obra", true) +
      campoRef("complemento", "Subtítulo") +
      '<fieldset id="book">' +
      campoRef("edicao", "Edição", "2. ed.") +
      campoRef("editora", "Editora", "Nome da editora", true) +
      "</fieldset>" +
      '<fieldset id="journal" hidden disabled>' +
      campoRef("revista", "Nome do periódico", "Título da revista", true) +
      '<div class="row">' +
      campoRef("volume", "Volume", "12") +
      campoRef("numero", "Número", "3") +
      "</div>" +
      campoRef("paginas", "Páginas ou identificador", "p. 12-26 ou e0035") +
      "</fieldset>" +
      '<div class="row pair">' +
      campoRef("local", "Local de publicação", "Cidade") +
      campoRef("data", "Publicação", "Ano ou data", true) +
      "</div>" +
      campoRef("doi", "DOI", "https://doi.org/…") +
      campoRef("link", "Endereço eletrônico", "https://…", false, "url") +
      campoRef("acesso", "Data de acesso", "12 dez. 2026") +
      '<div class="actions">' +
      acao("fechar", "Cancelar", "secondary", 'type="button"') +
      '<button type="submit" class="primary">Inserir referência</button></div></form>',
  );
  const form = $("#referenciar");
  $("#obra").onchange = () => {
    const livro = $("#obra").value === "livro";
    $("#book").disabled = $("#book").hidden = !livro;
    $("#journal").disabled = $("#journal").hidden = livro;
  };
  const link = $("#ref-link"),
    acesso = $("#ref-acesso");
  form.oninput = (ev) => {
    acesso.required = !!link.value.trim();
    link.required = !!acesso.value.trim();
    ev.target.setCustomValidity("");
  };
  form.onsubmit = (ev) => {
    ev.preventDefault();
    for (const el of form.querySelectorAll("input:required:enabled"))
      if (!el.value.trim()) {
        el.setCustomValidity("Preencha este campo.");
        el.reportValidity();
        return;
      }
    const ref = referencia(Object.fromEntries(new FormData(form)));
    const lista = $("#referencias");
    lista.value = [
      lista.value.startsWith("[Inclua aqui as referências")
        ? ""
        : lista.value.trimEnd(),
      ref,
    ]
      .filter(Boolean)
      .join("\n");
    lista.dispatchEvent(new Event("input", { bubbles: true }));
    fechar();
    lista.focus();
    lista.setSelectionRange(lista.value.length, lista.value.length);
    lista.scrollTop = lista.scrollHeight;
  };
}

function ajuda() {
  modal(
    "Ajuda e normas",
    '<p>Comece em branco ou use um exemplo do menu Arquivo. O editor guarda o último trabalho neste navegador. Salve o JSON para continuar em outro dispositivo.</p><h3>Relatório técnico</h3><p>O modelo usa a NBR 10719 como base. Selecione todo o documento no Word e pressione F9 para atualizar os números do sumário. Para mudar os títulos no sumário, edite o projeto e exporte de novo.</p><h3>Artigo científico</h3><p>O modelo segue a estrutura da NBR 6022. Verifique as normas do periódico e as datas editoriais.</p><p>Revise o resumo, as citações e as referências conforme a instituição. A prévia é aproximada. O documento Word é editável.</p><a href="https://github.com/gsyssfdyst/escrita-abnt#readme" target="_blank" rel="noopener">Manual completo e código no GitHub</a>',
  );
}
function marcar(cmd) {
  const t = $("#corpo"),
    val = t.value;
  let i = t.selectionStart,
    j = t.selectionEnd,
    s = val.slice(i, j),
    antes = "",
    depois = "";
  if (cmd === "table") {
    antes = (i ? "\n\n" : "") + "Quadro 1 – ";
    s = s || "Título do quadro";
    depois =
      "\n| Coluna A | Coluna B |\n| Exemplo | Exemplo |\nFonte: elaboração própria.\n";
  } else if (["bold", "italic"].includes(cmd)) {
    antes = depois = cmd === "bold" ? "**" : "*";
    s = s || "texto";
  } else {
    i = val.lastIndexOf("\n", i - 1) + 1;
    const end = val.indexOf("\n", j);
    j = end < 0 ? val.length : end;
    s =
      val.slice(i, j).replace(/^(#{1,3}|>)\s+/, "") ||
      (cmd === "quote" ? "Citação e fonte" : "Título");
    antes = cmd === "quote" ? "> " : "#".repeat(Number(cmd[1])) + " ";
  }
  t.setRangeText(antes + s + depois, i, j, "select");
  t.focus();
  t.setSelectionRange(i + antes.length, i + antes.length + s.length);
  t.dispatchEvent(new Event("input", { bubbles: true }));
}
async function executar(id) {
  if (id.startsWith("step-")) return ir(Number(id.slice(5)));
  if (id.startsWith("mark-")) return marcar(id.slice(5));
  switch (id) {
    case "avancar":
      ir(etapa + 1);
      break;
    case "voltar":
      ir(etapa - 1);
      break;
    case "ant":
    case "prox": {
      const arr = partes(projeto);
      ver(arr[arr.indexOf(pagina) + (id === "ant" ? -1 : 1)]);
      break;
    }
    case "mais":
    case "menos":
    case "ajustar":
      zoom =
        id === "ajustar"
          ? 1
          : Math.min(
              1.8,
              Math.max(
                0.65,
                Math.round((zoom + (id === "mais" ? 0.15 : -0.15)) * 100) / 100,
              ),
            );
      ajustar();
      break;
    case "expandir": {
      const expand = document.body.classList.toggle("expanded");
      $("#expandir").setAttribute(
        "aria-label",
        expand ? "Fechar prévia ampliada" : "Ampliar prévia",
      );
      atualizar();
      break;
    }
    case "trocar":
      $("#switch").innerHTML = document.body.classList.toggle("preview")
        ? icon("pen") + "Editar"
        : icon("eye") + "Prévia";
      ajustar();
      break;
    case "relatorio":
    case "artigo":
      if (projeto.tipo !== id) {
        if (demo) projeto = normalizar(id === "relatorio" ? rel : art);
        else projeto.tipo = id;
        ir(0);
        salvar();
      }
      break;
    case "novo":
      trocar({ ...vazio, tipo: projeto.tipo });
      break;
    case "exRel":
      trocar(rel, true);
      break;
    case "exArt":
      trocar(art, true);
      break;
    case "aplicar":
      aplicar();
      break;
    case "codex":
      codex();
      break;
    case "fonte-ref":
      montarReferencia();
      break;
    case "ajuda":
      ajuda();
      break;
    case "salvar":
      baixar(
        new Blob([JSON.stringify(projeto, null, 2) + "\n"], {
          type: "application/json",
        }),
        "json",
      );
      break;
    case "abrir":
      fechar();
      $("#json").click();
      break;
    case "copiar":
      try {
        await navigator.clipboard.writeText($("#prompt").value);
        $('[data-do="copiar"]').textContent = "Instrução copiada";
      } catch {
        $("#prompt").select();
        $('[data-do="copiar"]').textContent = "Copie o texto selecionado";
      }
      break;
    case "fechar":
      fechar();
      break;
    case "word": {
      const p = { ...projeto };
      document
        .querySelectorAll("[data-do=word]")
        .forEach((b) => (b.disabled = true));
      try {
        const { gerar } = await import("./word.mjs");
        baixar(await gerar(p), "docx", p);
        notificar(
          p.tipo === "relatorio"
            ? "Word gerado. Selecione tudo no Word e pressione F9 para atualizar o sumário."
            : "Artigo gerado em Word.",
        );
      } catch (err) {
        notificar("Não foi possível gerar o documento. " + err.message);
      } finally {
        document
          .querySelectorAll("[data-do=word]")
          .forEach((b) => (b.disabled = false));
      }
      break;
    }
  }
}
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-do]");
  if (b || !ev.target.closest("#arquivo")) $("#arquivo").open = false;
  if (b) executar(b.dataset.do);
});
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") {
    $("#arquivo").open = false;
    if (document.body.classList.contains("expanded") && !$("dialog").open)
      executar("expandir");
  }
});
$("#editor").addEventListener("input", (ev) => {
  const k = ev.target.dataset.key;
  if (!k) return;
  if (demo) {
    notificar(
      "Você está editando o exemplo. Revise os demais campos antes de exportar.",
    );
    demo = false;
    $(".demo")?.remove();
    const b = $("#editor [data-do=novo]");
    if (b) b.outerHTML = acao("abrir", icon("open") + "Abrir JSON", "link");
  }
  projeto[k] = ev.target.value;
  if (["abstract", "keywords"].includes(k) && relatorio())
    pagina = projeto.abstract.trim() ? "Abstract" : "Resumo";
  if (["resumo", "palavrasChave"].includes(k) && relatorio()) pagina = "Resumo";
  salvar();
  atualizar();
});
$("#json").addEventListener("change", async (ev) => {
  const arq = ev.target.files[0];
  ev.target.value = "";
  if (!arq) return;
  try {
    trocar(normalizar(JSON.parse(await arq.text())));
  } catch (err) {
    notificar(
      err instanceof SyntaxError
        ? "Arquivo inválido. Escolha um projeto em JSON."
        : err.message,
    );
  }
});
$("#parte").onchange = (e) => ver(e.target.value);
$("#steps").onchange = (e) => ir(Number(e.target.value));
new ResizeObserver(ajustar).observe($(".scroll"));
ir(0);
salvar();
