# Proposal

## Why

Num celular mediano com 4G lento simulado, o conteúdo principal leva de 2,8 a 4,0 segundos para aparecer. A meta da skill Jury é 2,5. Até lá a tela fica branca.

O motivo principal é que o site inteiro vem num arquivo só, de 311 KB compactados. Mais de um terço é a biblioteca dos gráficos de barras, que só a aba Cartões e o gráfico expandido usam.

É a segunda de três etapas para a nota da Jury chegar perto de 7,5.

## What Changes

- Cada tela é baixada quando é aberta. O login e o Resumo vêm logo no começo.
- A biblioteca dos gráficos é baixada depois que a Visão geral aparece.
- O polvo aparece num fundo azul enquanto o app carrega, no lugar da tela branca.
- A conexão com a API é aberta enquanto o app ainda baixa.
- Se uma publicação nova trocar os arquivos com o site aberto, a página recarrega sozinha ao abrir uma tela.

## Capabilities

### New Capabilities

- `desempenho`: tempo de abertura do site no celular.

### Modified Capabilities

Nenhuma.

## Impact

- **Front-End**: `app.tsx`, `main.tsx`, `index.html`, `Pages/index.tsx`, `Components/layout.tsx`, `vite.config.ts` e `ferramentas/`.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa. Os testes da aba Cartões e do gráfico expandido passam a esperar os gráficos chegarem.
