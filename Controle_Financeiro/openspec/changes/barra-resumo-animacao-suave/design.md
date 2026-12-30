# Design

## Context

A barra é renderizada em `FaixaTotais.tsx`; cada parte recebe a utility `enche-parte` definida em `src/index.css`. Hoje cada parte é revelada por `clip-path`, com atrasos em sequência, e a última usa uma animação separada que avança e volta um pouco antes de terminar. O requisito atual está em `openspec/specs/animacoes/spec.md`.

## Goals / Non-Goals

**Goals:**

- Deixar o preenchimento visualmente contínuo, com uma curva de desaceleração suave e sem retorno no final.
- Manter as partes e os alvos de toque com suas larguras finais durante toda a animação.
- Manter o movimento total abaixo de 2 segundos, os balões disponíveis e o comportamento sem animação para movimento reduzido.

**Non-Goals:**

- Alterar o cálculo, a ordem, as cores, os textos ou os valores das partes.
- Animar novamente a barra quando a pessoa troca o mês.
- Adicionar biblioteca de animação ou alterar outros movimentos do site.

## Decisions

- Manter a revelação por `clip-path`: ela revela cada parte sem comprimir o texto nem recalcular o layout da barra; animar a largura ou usar `scaleX` poderia deformar o conteúdo e deslocar os balões.
- Usar a mesma animação monotônica de preenchimento para todas as partes, com uma curva `ease-out` e atrasos menores e regulares. Remover a animação especial de quique da última parte. O atraso e a duração serão escolhidos para o fim da terceira parte acontecer antes de 2 segundos.
- Ajustar a entrada dos rótulos para acompanhar o início de cada parte, sem deixá-los invisíveis por muito tempo nem mostrá-los antes de a parte correspondente começar.
- Preservar a regra `prefers-reduced-motion: no-preference`; quem solicita movimento reduzido continua recebendo a barra no estado final, sem animação.
- Manter os botões das partes montados com as mesmas chaves, preservando foco, toque e balões enquanto os valores do mês mudam.

## Risks / Trade-offs

- **Sem o quique, o fim pode parecer menos expressivo.** A curva de desaceleração e os pequenos intervalos entre partes mantêm a sensação de progressão sem o tranco de retorno.
- **Rótulos podem parecer fora de sincronia com o preenchimento.** O teste e a conferência visual devem observar as três partes e a legibilidade dos rótulos durante a entrada.
- **A percepção de fluidez varia entre aparelhos.** A animação usa apenas os três elementos existentes e não adiciona dependências; a conferência visual deve incluir desktop e celular.

## Migration Plan

Nenhuma migração de dados ou API. Atualizar os estilos e os testes do frontend; reverter os mesmos arquivos restaura o movimento atual.
