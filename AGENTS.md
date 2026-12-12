# Trabalhos preparados com o Codex

Para revisar um texto, use o projeto JSON que a pessoa enviou. O [modelo](src/modelo.mjs) define as chaves aceitas e o [manual](README.md) descreve a marcação. Preserve os fatos, a autoria e as fontes. Distinga resultados observados de propostas ou simulações. Deixe em branco dados ausentes e comunique lacunas na conversa.

Use um caminho fora do repositório ou em `privado/` para os trabalhos. Não substitua o original sem um pedido expresso. Entregue uma nova cópia do JSON em UTF-8. Quando o pedido incluir Word, execute `node cli.mjs privado/revisado.json privado/revisado.docx`. Confira o resumo, os títulos, o sumário, as quebras de página e as referências no documento gerado. O argumento opcional de páginas serve somente para números já conferidos na renderização.

Para alterar o aplicativo, execute `npm ci`, `npm test` e `npm run build`. Se alterar a exportação, compare o Word dos dois exemplos. Confirme que nenhum trabalho pessoal foi adicionado aos exemplos ou aos arquivos que serão publicados.
