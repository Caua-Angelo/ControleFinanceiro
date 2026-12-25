# Proposal

## Why

Depois das primeiras animações, o Cauã pediu mais ideias do React Bits. Ele testou seis numa prévia local e escolheu usar todas.

## What Changes

- **Abas elásticas**: na barra do Resumo, o fundo escuro estica até a aba escolhida e pode ser arrastado. No celular as quatro abas ficam numa linha, sem o valor dos cartões.
- **Menu que desliza**: o filtro "Todos os tipos" abre uma lista com a cara do site, no lugar da lista do navegador.
- **Linha dos gastos**: o card "Evolução" troca as colunas por uma linha dos gastos. Receitas, investimentos, % da receita gasto e quanto sobrou aparecem embaixo dela. O gráfico expandido continua igual.
- **Meta enchendo**: cada meta ganha um tanque com líquido na altura do percentual guardado.
- **Segurar para excluir**: na lista de transações, a pessoa segura "Excluir" até ele encher, no lugar da janela de confirmação do navegador.
- **Brilho nos cartões**: um reflexo passa pela imagem do cartão quando ela aparece e quando o mouse entra.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `animacoes`: abas elásticas, meta enchendo e brilho nos cartões.
- `resumo-calendario-abas`: abas no celular, filtro de tipo e o card "Evolução" com a linha dos gastos.
- `layout-telas`: a largura das colunas passa a valer só para o gráfico grande.
- `lancamentos`: segurar para excluir uma transação.

## Impact

- **Front-End**: `AbasResumo`, `MiniEvolucao`, `CardMetas`, `GestaoTransacoes`, `CardFatura`, `Pages/Cartao` e `Pages/index`; componentes novos `BotaoSegurar`, `Brilho` e `FiltroTipo`; cinco arquivos copiados em `Components/reactBits/`.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa.
