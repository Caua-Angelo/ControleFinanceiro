# Design

## Context

- Excel e PDF já são baixados só quando a pessoa pede.
- Medido em celular de 390px, com processador 4 vezes mais lento e 4G lento, num servidor local.

## Goals / Non-Goals

**Goals:**
- Mostrar o conteúdo principal da Visão geral em cerca de 2,5 segundos nessa medição.

**Non-Goals:**
- Tempo de resposta da API no Render, que depende do plano da hospedagem.
- Trocar a biblioteca dos gráficos.

## Decisions

1. **Dividir por tela** com `lazy` do React. Não precisa de pacote novo.
2. **Baixar os gráficos 2 segundos depois dos dados.** Baixar na hora disputaria o processador com a entrada dos cards.
3. **Não adiantar a fonte.** No teste, baixar a fonte antes atrasou o conteúdo em cerca de 0,25 segundo, porque ela disputa a rede com o código.
4. **Baixar o Resumo junto com o primeiro arquivo.** Sem isso, ele só começa quando o primeiro termina. O login espera um pouco mais, mas é aberto poucas vezes e leva direto ao Resumo.
5. **Recarregar no máximo uma vez por minuto** quando um arquivo não é encontrado. Sem internet, recarregar sem limite viraria um laço.

## Risks / Trade-offs

- [Abrir a aba Cartões logo no primeiro segundo mostra "Carregando..." por um instante] → depois disso o gráfico já está baixado.
- [Recarregar a página perde o que estava sendo digitado] → só acontece ao abrir uma tela depois de uma publicação, e a alternativa é uma tela quebrada.
