# Tasks

Caminhos a partir de `Front-End/Controle_Financeiro/`.

## 1. Dados da aba Transações

- [ ] 1.1 Recarregar os dados da página por uma função que devolve uma promessa e descarta respostas antigas. Verificação: `src/Pages/index.test.tsx`, com duas respostas fora de ordem.
- [ ] 1.2 `GestaoTransacoes` recebe os dados da página e deixa de buscá-los. Verificação: `src/Components/GestaoTransacoes.test.tsx` e `src/Pages/Transacao.test.tsx`.
- [ ] 1.3 Mostrar a lista na hora e atualizar por trás ao abrir a aba; buscar uma vez só com o endereço direto. Verificação: `src/Pages/index.abas.test.tsx`, contando as consultas, com a API demorando e falhando.
- [ ] 1.4 Buscar uma vez depois de criar, editar, excluir e pagar parcela, com a lista de recorrentes depois das transações. Verificação: `src/Pages/index.abas.test.tsx` e `src/Components/ListaRecorrentes.test.tsx`.
- [ ] 1.5 Tirar a consulta da conta e o `usuarioId` do pedido. Verificação: `src/Components/ModalNovaTransacao.test.tsx` e `src/Components/GestaoTransacoes.test.tsx`.

## 2. Imagens dos cartões

- [ ] 2.1 Converter as 7 imagens para WebP. Verificação: `src/Utils/imagemDoCartao.test.ts` confere que todo cartão tem imagem e que nenhuma passa de 15 KB.

## 3. Conferência geral

- [ ] 3.1 Rodar testes, lint, build e Lighthouse, sem baixar nenhuma nota. Passar o WAVE em Transações, Parceladas, Recorrentes, no cadastro, na edição e em Cartões, nos modos claro e escuro: 0 erros, 0 erros de contraste e 0 alertas.
- [ ] 3.2 Contar de novo as consultas no navegador e anotar o resultado.
