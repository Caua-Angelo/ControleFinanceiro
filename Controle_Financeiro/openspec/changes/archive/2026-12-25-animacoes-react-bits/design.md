# Design

## Context

- O React Bits não é um pacote: o código de cada componente é copiado para o projeto. A licença (MIT com Commons Clause) permite usar num site e pede o aviso de direitos junto do código.
- O Count Up e o Animated Content originais pedem dois pacotes novos, `motion` e `gsap`.
- O Resumo tem listas e dicas que abrem por cima do card de baixo.

## Goals / Non-Goals

**Goals:**
- Dar movimento ao site inteiro sem atrapalhar a leitura e sem pesar.

**Non-Goals:**
- Os outros componentes da prévia: luz do mouse, brilho no nome, borda do botão e faísca no clique.
- Animar os valores das listas. Dezenas de números correndo ao mesmo tempo atrapalham a leitura.

## Decisions

1. **Copiar só a Aurora.** Os outros três efeitos são curtos e foram escritos no projeto, com o mesmo visual, usando o próprio navegador. Isso evita dois pacotes.
2. **Entrada sem `gsap`.** O original guarda a posição de cada card ao abrir a tela. Aqui os cards mudam de altura quando os dados chegam, e um card poderia ficar invisível. `IntersectionObserver` olha a posição real.
3. **Sem `transform` no fim da entrada**, para as listas abertas continuarem por cima do card de baixo.
4. **Contar no formato brasileiro.** O Count Up original separa os centavos com ponto.
5. **Contar a partir do número que está na tela.** Ao trocar de mês, o total vai do valor antigo ao novo, sem voltar a zero.
6. **Aurora em meia resolução e sem reagir ao mouse.** Num degradê suave não há diferença visível, e a placa de vídeo trabalha menos.
7. **Respeitar "reduzir movimento".** Há quem desligue as animações por enjoo.

## Risks / Trade-offs

- [A aurora gasta bateria enquanto a tela está aberta] → meia resolução, e ela para quando a aba fica escondida.
- [Navegador sem WebGL 2] → fica o azul liso de hoje.
- [No Windows com "Efeitos de animação" desligado nada se move] → é o esperado; basta ligar a opção.
