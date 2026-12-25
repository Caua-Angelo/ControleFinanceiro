# Tasks

## 1. Dados

- [x] 1.1 Levar descrição, data, cartão e parcela em `despesasDoPeriodo`. Verificação: `Utils/orcamento.test.ts`.

## 2. Tela

- [x] 2.1 Extrair `Utils/usePainelModal.ts` do `ModalEvolucao`, e devolver o foco também no clique fora. Verificação: `Components/ModalEvolucao.test.tsx`.
- [x] 2.2 Criar `Components/ModalGastosCategoria.tsx` e abrir pelo clique na categoria do card. Verificação: `Components/GastosPorCategoria.test.tsx` (lista, ordem, total, fechar, foco e olhinho).
- [x] 2.3 Conferir no Resumo que o modal traz compra no cartão e parcela do mês. Verificação: `Pages/index.abas.test.tsx`.

## 3. Conferência geral

- [x] 3.1 Rodar `npm test`, `npm run lint` e `npm run build`, sem erros. Como complemento, conferir na tela em 390px e 1440px.
