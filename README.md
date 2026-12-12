# Escrita ABNT

[Abra o editor](https://escrita-abnt.jvs-rocha.chatgpt.site/) para escrever um relatório técnico ou um artigo científico e baixar um documento editável do Word. O editor funciona no navegador. Para trabalhar com o Codex, guarde também o arquivo de projeto em JSON.

## Do primeiro rascunho ao Word

1. Na primeira visita, o editor mostra um exemplo fictício. Clique em **Começar em branco** e escolha **Relatório técnico** ou **Artigo científico**. Para experimentar os modelos, abra **Arquivo** e escolha o [exemplo de relatório](exemplos/relatorio.json) ou o [exemplo de artigo](exemplos/artigo.json).
2. Informe o título e escreva um nome por linha na autoria. Se preferir preencher a capa no Word, deixe os campos em branco. O documento usará marcadores como `[INSTITUIÇÃO]`, `[AUTOR OU EQUIPE]`, `[Cidade]` e `[Ano]`.
3. Escreva o resumo em um parágrafo. Separe as palavras-chave com ponto e vírgula. Se houver resumo em inglês, preencha também as palavras-chave correspondentes.
4. Organize o texto em seções com `#`. O editor numera os títulos. Em **Referências**, escreva uma fonte por linha ou use **Montar referência**. Para livros e artigos de periódico, o formulário organiza os dados bibliográficos e o destaque do título. Informe a autoria na ordem desejada, como `SOBRENOME, Nome`. Confira cada linha e ajuste a ordenação antes de exportar.
5. Confira a prévia e os avisos. Salve uma cópia do projeto em **JSON** para retomar o trabalho. Use **Exportar Word** para gerar o arquivo `.docx`.
6. Abra o documento no Word. Preencha os marcadores restantes e verifique as quebras de página. No relatório, selecione todo o texto e pressione **F9** para atualizar as páginas do sumário. No Windows, a [Microsoft orienta usar Ctrl+A e F9](https://support.microsoft.com/pt-br/word/update-fields). Também é possível clicar com o botão direito sobre um número e escolher **Atualizar Campo**.

O sumário contém links para os títulos e campos de número de página. Se criar, renomear ou remover seções, faça isso no editor e exporte outra vez para reconstruir a lista de títulos. Alterações feitas diretamente no Word ficam apenas naquela cópia do documento.

## Revisar em parceria com o Codex

O editor gera o arquivo no navegador. A conversa com o Codex acontece separadamente, por meio do JSON. Guarde a versão original e compartilhe apenas material autorizado.

1. Salve o projeto em JSON e anexe o arquivo ao Codex. Inclua as anotações, as evidências e as fontes que podem ser usadas na revisão.
2. Peça uma cópia revisada. Você pode adaptar a instrução abaixo.

   > Revise o arquivo do Escrita ABNT. Preserve as chaves do JSON, os títulos marcados com #, os dados e as referências fornecidas. Melhore a clareza e a ligação entre objetivo, método e resultados. Mantenha em branco os dados de autoria ausentes. Identifique lacunas na conversa e não invente fontes, datas ou resultados. Entregue um arquivo revisado.json válido, com uma referência por linha.

3. Abra `revisado.json` no editor, confira as mudanças e exporte uma nova versão do Word.

O rascunho salvo no navegador depende do aparelho, do perfil e do endereço do site. Limpar os dados do navegador pode apagá-lo. Use o JSON para mudar de aparelho, manter versões ou recuperar o texto. O JSON contém o conteúdo legível do trabalho. Mantenha os arquivos da pesquisa fora de repositórios públicos e da pasta de publicação.

## Como marcar o texto

Cada linha de prosa forma um parágrafo. Use `#`, `##` e `###` seguidos de espaço para os três níveis de título. Digite `**negrito**` ou `*itálico*` no texto. Uma linha iniciada por `>` recebe o recuo e o tamanho de letra de uma citação longa. Inclua a chamada da fonte e o localizador da passagem.

O exemplo mostra como preparar um quadro editável no Word. A primeira linha da grade é o cabeçalho. Use até 12 colunas e inclua a legenda e a fonte em linhas próprias.

```text
# Introdução
O objetivo é comparar o tempo de duas tarefas.

# Método
## Procedimento de medição
A equipe registrará o início e o fim de cada tentativa.

Quadro 1 – Critérios de conclusão
| Tarefa | Critério |
| --- | --- |
| Localizar | Encontrar o item solicitado |
| Conferir | Identificar o preço e a unidade |
Fonte: elaboração própria.

# Considerações finais
O protocolo poderá ser revisto após a aplicação piloto.
```

O editor reconhece essas marcações específicas. Insira imagens e outros elementos especiais no Word antes de conferir a paginação final.

## Modelos e critérios de revisão

| Modelo | Estrutura gerada | Resumo recomendado |
| --- | --- | --- |
| [Relatório técnico, NBR 10719:2015](https://www.propesq.ufpb.br/propesq/contents/downloads/normas-abnt/abnt_nbr_10719.pdf/%40%40download/file/ABNT_NBR_10719.pdf#page=13) | Capa, folha de rosto, resumo, sumário, seções principais em novas páginas e referências | 150 a 500 palavras |
| [Artigo científico, NBR 6022:2018](https://www2.ufrb.edu.br/bcet/images/NBR_6022-2018.pdf#page=8) | Título, autoria, afiliação, resumo, datas editoriais, seções contínuas e referências | 100 a 250 palavras |

As faixas de extensão seguem as [orientações da UFJ sobre a NBR 6028:2021](https://sibi.ufj.edu.br/resumo-resenha-e-recensao-abnt-nbr-60282021/). Os avisos ajudam na revisão e permitem exportar rascunhos incompletos.

Os modelos usam papel A4, margens superior e esquerda de 3 cm, inferior e direita de 2 cm, texto em 12 pontos e espaço simples por padrão. É possível escolher Times New Roman ou Arial e ajustar o corpo do texto para espaçamento de 1,5. A prévia é aproximada. A paginação final depende das fontes disponíveis e do programa que abre o Word.

**Antes de entregar**, confira o manual da sua instituição ou as regras do periódico. O [manual do Ifes](https://alegre.ifes.edu.br/images/conteudo/Biblioteca/Normas/Normas_para_Apresentao_de_Trabalhos_Acadmicos_e_Cientficos_2024.pdf#page=13) ilustra como uma instituição detalha a apresentação dos trabalhos. Revise as citações e a correspondência com as fontes. O editor preserva os dados bibliográficos e a ordem informada. Cabe à equipe completar e conferir cada referência segundo a [NBR 6023:2025](https://www.fho.edu.br/assets/documentos/FHO_Biblioteca_Referencia_ABNT_6023_2025.pdf). A exportação não certifica conformidade integral com as normas.

O código é distribuído sob a [licença MIT](LICENSE). As fontes e bibliotecas têm suas próprias licenças, incluídas na compilação.

## Instalar e executar em outro computador

Use Node.js 22 ou superior e npm. [Baixe o código em ZIP](https://github.com/gsyssfdyst/escrita-abnt/archive/refs/heads/main.zip), descompacte e abra o terminal dentro da pasta extraída. Se preferir usar Git, obtenha a mesma pasta com os comandos abaixo.

```sh
git clone https://github.com/gsyssfdyst/escrita-abnt.git
cd escrita-abnt
```

Instale as versões de dependências registradas no projeto e inicie o servidor local.

```sh
npm ci
npm run dev
```

Acesse [http://127.0.0.1:5230](http://127.0.0.1:5230) e use **Ctrl+C** no terminal para encerrar o servidor.

### Gerar um documento pelo terminal

Depois de instalar as dependências, use o mesmo gerador do site sem abrir o navegador.

```sh
npm run gerar -- exemplos/artigo.json artigo.docx
```

Para testar um relatório, salve o trecho abaixo como `relatorio.json` em UTF-8 e execute `npm run gerar -- relatorio.json relatorio.docx`. O exemplo é propositalmente curto para demonstrar os avisos. Escolha um nome de saída diferente para preservar um documento já gerado.

```json
{
  "tipo": "relatorio",
  "titulo": "Plano de observação",
  "natureza": "Relatório de planejamento da equipe.",
  "resumo": "Este documento apresenta o plano de observação.",
  "palavrasChave": "observação; planejamento",
  "corpo": "# Introdução\n[Objetivo]\n# Método\n[Procedimento]\n# Considerações finais\n[Próximos passos]",
  "referencias": ""
}
```

O arquivo é um objeto JSON. Use texto para cada valor e `\n` para separar linhas. O [modelo de dados](src/modelo.mjs) define os campos aceitos e os avisos. O [gerador de Word](src/word.mjs) define os estilos e as estruturas de página.

### Publicar uma cópia estática

1. Rode `npm test` e `npm run build` na pasta do projeto.
2. Em uma hospedagem estática, envie o **conteúdo de `dist/`**, preservando nomes e subpastas. Se o serviço compilar a partir do repositório, configure Node.js 22 ou superior, o comando `npm ci && npm run build` e o diretório de saída `dist`.
3. Sirva a página por HTTPS. O servidor deve entregar os módulos JavaScript com o tipo de conteúdo apropriado. A aplicação dispensa banco de dados e chaves de API.
4. Abra a cópia publicada, carregue o exemplo de artigo, modifique o título e baixe o Word. Reabra o JSON salvo para confirmar que a cópia preserva a mudança.
