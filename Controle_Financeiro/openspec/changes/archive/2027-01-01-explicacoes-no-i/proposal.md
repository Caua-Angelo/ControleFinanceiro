# Proposal

## Why

Muitas telas têm frases que explicam como algo funciona e ficam sempre à vista. O Cauã quer páginas mais minimalistas: a explicação só aparece quando a pessoa a procura, e isso vira um padrão do Octapod.

## What Changes

- O que só explica sai da tela e vai para um **"i"** ao lado do título, do campo ou do número. Ele abre com o mouse em cima, no toque ou no teclado.
- Telas tocadas: Visão geral, Transações, Cartões, Análise, Investimentos, Imposto de renda, Perfil, cadastro de cartão e as janelas de transação, extrato, exportação, limites, metas e repetição.
- Frases que só repetiam o título saem, como "Cadastre e gerencie seus cartões."
- Continuam na tela: erros, avisos sobre a conta da pessoa, listas vazias, a regra da senha e o que não tem volta, como excluir a conta.
- Um teste impede que uma explicação fixa volte.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `textos-do-site`: explicações no "i" como padrão.

## Impact

- **Front-End**: `Components/Informacao.tsx` e as telas citadas. O balão passa a abrir na camada de cima do navegador, para nenhuma janela o cortar.
- **Back-End e banco**: nada muda.
- **AGENTS.md**: a regra, para as próximas mudanças.

## Fora do escopo

- Páginas públicas (entrada, cadastro, recuperação de senha, Conheça e Política de privacidade), onde o texto é o conteúdo.
- Os textos dos arquivos do Imposto de renda, que não têm onde mostrar um "i".
