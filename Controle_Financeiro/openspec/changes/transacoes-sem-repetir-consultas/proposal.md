# Proposal

## Why

É a segunda parte da varredura de velocidade pedida pelo Cauã. A aba Transações busca de novo o que a página já tem e mostra "Carregando..." enquanto isso. As imagens dos cartões são cerca de 16 vezes maiores do que precisam ser.

## Medidas de 26/12/2026

| O que foi contado | Hoje | Com a mudança |
|---|---|---|
| Consultas ao abrir a aba Transações, com a Visão geral já carregada | 5, e a lista espera por todas | 3, e a lista já aparece |
| Consultas depois de cadastrar uma transação pela aba | 5 | 3 |
| Consultas depois de excluir uma transação | 4 | 3 |
| Tamanho das 7 imagens de cartão | 610 KB | 39 KB |

As consultas foram contadas no código. As imagens foram convertidas em um teste, com a mesma largura e altura, e não mostraram diferença a olho nu.

## What Changes

- **Aba Transações**: usa as transações, as compras parceladas, os cartões e as categorias que a página já tem. A lista aparece na hora.
- **Dados atuais**: ao abrir a aba, a página busca os lançamentos de novo sem esconder a lista. Assim, algo lançado no celular continua aparecendo ao trocar de aba no computador.
- **Depois de salvar ou excluir**: a página busca os dados uma vez só, e a lista e os totais mudam juntos.
- **Consulta da conta**: sai da aba e do cadastro de transação. Ela servia só para mandar o número da conta, que a API já ignora e tira do login.
- **Imagens dos cartões**: de PNG para WebP.

Botões, filtros, textos e avisos continuam iguais.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `desempenho`: aba Transações sem espera e imagens leves.

## Impact

- **Front-End**: `src/Pages/index.tsx`, `src/Components/GestaoTransacoes.tsx`, `src/Components/ModalNovaTransacao.tsx`, `src/Services/TransacaoService.ts`, `src/Utils/imagemDoCartao.ts` e `src/assets/Cartoes/`.
- **Back-End, banco e Supabase**: sem mudança.
- **Ação do Cauã**: nenhuma.

## Fora do escopo

- O cadastro de transação continua buscando categorias e cartões ao abrir, e a importação de extrato continua buscando tudo, para conferir repetidos com os dados do momento.
