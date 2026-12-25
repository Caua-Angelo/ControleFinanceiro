# Proposal

## Why

A avaliação visual do site com a skill Jury, em 25/12/2026, deu 6,45 de 10 e apontou quatro defeitos que atrapalham a leitura:

- O marcador do limite passa por cima do texto da barra da receita. No celular ele corta o "21%".
- A aba escolhida aparece com cantos quadrados em telas comuns de computador.
- A aba Transações diz "18 resultado(s)" no topo e "15 transações" no rodapé, sem explicar que as outras 3 são parceladas.
- Os valores em verde e vermelho do calendário têm contraste de 3,7 a 3,95, abaixo do mínimo de 4,5. No celular, a Visão geral pula enquanto carrega.

## What Changes

- Quando o marcador do limite corta uma parte da barra, o texto dela vai para o lado maior.
- O fundo da aba escolhida fica arredondado em qualquer tela.
- A contagem passa a dizer "15 transações e 3 parceladas".
- As etiquetas do calendário e a etiqueta "Parcela" da fatura usam um verde, um vermelho e um azul mais escuros.
- Enquanto os dados carregam, o card de totais guarda o lugar da barra, dos botões e do histórico.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `resumo-calendario-abas`: texto da barra, contagem de lançamentos e carregamento do card de totais.
- `animacoes`: cantos do fundo das abas.
- `identidade-visual`: contraste sobre fundo colorido.

## Impact

- **Front-End**: `Components/FaixaTotais.tsx`, `AbasResumo.tsx`, `GestaoTransacoes.tsx`, `CalendarioMes.tsx`, `CardFatura.tsx`, `Pages/index.tsx`, `theme/cores.ts` e `index.css`.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa. Quatro testes atuais mudam, porque conferem o texto "resultado(s)" e a cor antiga.
