# Tasks

## 1. Dados

- [ ] 1.1 Montar os dados do relatório (linhas, totais, categorias e meses) com as regras do Resumo. Verificação: novo `Utils/relatorio.test.ts` (cartão depois do fechamento, parcela, investimento, ano, períodos disponíveis).

## 2. Arquivos

- [ ] 2.1 Gerar o Excel. Verificação: novo `Utils/exportarExcel.test.ts`, que abre o arquivo gerado e confere abas, datas, números e o texto "=1+1".
- [ ] 2.2 Gerar o PDF. Verificação: novo `Utils/exportarPdf.test.ts` (totais, acentos, várias páginas).

## 3. Tela

- [ ] 3.1 Criar o `ModalExportar`. Verificação: novo `Components/ModalExportar.test.tsx` (mês, ano, formato, vazio, olhinho, erro, toque duplo).
- [ ] 3.2 Colocar o botão "Exportar" na Visão geral. Verificação: `Pages/index.abas.test.tsx` (começa no mês da tela, ignora o filtro de tipo, totais iguais aos da tela).

## 4. Conferência geral

- [ ] 4.1 Rodar `npm test`, `npm run lint` e `npm run build`, sem erros. Como complemento, baixar os dois formatos no build de produção, com a política de conteúdo ligada, em 390px e 1440px, e abrir os arquivos.
