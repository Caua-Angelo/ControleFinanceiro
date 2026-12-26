# Proposal

## Why

O WAVE é conferido à mão e só vê acessibilidade. Nada no CI impede que o site fique mais lento ou perca acessibilidade em um PR. O Cauã aceitou acrescentar duas verificações automáticas: o Lighthouse, com notas mínimas, e o plugin `jsx-a11y` no lint.

## Notas de hoje

Lighthouse 13.9.1, medido em 26/12/2026. Telas com login medidas em uma cópia local com dados fictícios; o login, também em produção.

| Categoria | Celular | Computador |
|---|---|---|
| Desempenho | 77 a 91 | 99 a 100 |
| Acessibilidade | 98 nas telas sem login medidas, 100 nas telas com login | 98 no login, 100 nas telas com login |
| Boas práticas | 100 | 100 |
| SEO | 91 a 92 | 91 a 92 |

O `jsx-a11y` aponta 26 erros em 17 arquivos.

## What Changes

- O CI mede 5 telas (login, Visão geral, Transações, Análise e Cartões) no celular e no computador, e reprova o PR abaixo destas notas:

| Categoria | Celular | Computador |
|---|---|---|
| Desempenho | 70 | 95 |
| Acessibilidade | 100 | 100 |
| Boas práticas | 100 | 100 |
| SEO | 100 | 100 |

- O lint passa a usar o `jsx-a11y` no nível `strict`, e os 26 erros são resolvidos.
- Correções para chegar às notas: um `robots.txt` (hoje esse endereço devolve a página do site) e a marcação de conteúdo principal nas telas sem menu.
- Clicar no nome de um campo do login e do cadastro passa a levar o cursor para o campo.
- O WAVE, rodado nas telas tocadas, achou avisos antigos, que também são resolvidos.
- A aparência só muda em dois detalhes de contraste: a letra do botão "Cancelar" da edição passa de branca para escura, e o "%" do medidor das metas fica sem transparência.

## Capabilities

### New Capabilities

- `qualidade-do-site`: notas mínimas e regras de acessibilidade conferidas em todo PR.

### Modified Capabilities

Nenhuma.

## Impact

- **CI**: passo novo no check `build`, que já é obrigatório. Cerca de 3 minutos a mais por PR, medidos no primeiro CI.
- **Pacotes de desenvolvimento**: `lighthouse` (Apache 2.0) e `eslint-plugin-jsx-a11y` (MIT), gratuitos e fora do site publicado.
- **Front-End**: `eslint.config.js`, `public/robots.txt`, `ferramentas/`, login, cadastro, `TelaCentral` e os modais.
- **Back-End e banco**: sem mudança.

## Fora do escopo

- Deixar o site mais rápido no celular. Para exigir 90 em desempenho, seria preciso outra change.
- Automatizar o WAVE, que continua sendo conferido nas telas tocadas.
