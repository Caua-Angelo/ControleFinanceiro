# Tasks

Caminhos a partir de `Front-End/Controle_Financeiro/`.

## 1. Dados da aba Transações

- [x] 1.1 Recarregar os dados da página por uma função que devolve uma promessa e descarta respostas antigas. Verificação: `src/Pages/index.abas.test.tsx`, com duas respostas fora de ordem.
- [x] 1.2 `GestaoTransacoes` recebe os dados da página e deixa de buscá-los. Verificação: `src/Components/GestaoTransacoes.test.tsx` e `src/Pages/Transacao.test.tsx`.
- [x] 1.3 Mostrar a lista na hora e atualizar por trás ao abrir a aba; buscar uma vez só com o endereço direto. Verificação: `src/Pages/index.abas.test.tsx`, contando as consultas, com a API demorando e falhando, e `src/Utils/useLimites.test.ts` para as categorias.
- [x] 1.4 Buscar uma vez depois de criar, editar, excluir e pagar parcela, com a lista de recorrentes depois das transações. Verificação: `src/Pages/index.abas.test.tsx` e `src/Components/GestaoTransacoes.test.tsx`.
- [x] 1.5 Tirar a consulta da conta e o `usuarioId` do pedido. Verificação: `src/Components/ModalNovaTransacao.test.tsx` e `src/Components/GestaoTransacoes.test.tsx`.

## 2. Imagens dos cartões

- [x] 2.1 Converter as 7 imagens para WebP. Verificação: `src/Utils/imagemDoCartao.test.ts` confere que todo cartão tem imagem e que nenhuma passa de 15 KB.

## 3. Conferência geral

- [x] 3.1 Rodar testes, lint, build e Lighthouse (no CI do PR), sem baixar nenhuma nota. Passar o WAVE em Transações, Parceladas, Recorrentes, no cadastro, na edição e em Cartões, nos modos claro e escuro: 0 erros, 0 erros de contraste e 0 alertas.
- [x] 3.2 Contar de novo as consultas no navegador e anotar o resultado. Resultado: abrir a aba pela Visão geral faz 3 consultas (eram 5), e a contagem aparece sem "Carregando...".
