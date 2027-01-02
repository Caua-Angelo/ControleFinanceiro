# Design

## Context

As classes de botão, campo e janela estão repetidas em cada arquivo, e por isso se afastaram com o tempo.

## Decisions

### Uma peça única para cada coisa

A janela e a lista vazia passam a ter um componente cada. Botão, campo e opção escolhida têm uma classe única, em `Components/pecas.ts`, porque os campos usam elementos diferentes. Um teste procura nas telas as classes antigas, para a diferença não voltar.

### Medidas

- Botão principal e "Cancelar": 40px de altura, canto de 8px, letra de 14px em 600. Ocupa a largura toda só no login, no cadastro e nas telas de senha e de confirmar o e-mail. O "+" do menu de baixo continua redondo.
- Campo: 46px de altura, canto de 12px, letra de 14px no computador e de 16px no celular. Com menos de 16px, o iPhone aproxima a tela ao tocar no campo.
- Janela: fundo azul com desfoque, canto de 16px, título de 24px e X de ícone. Pergunta de confirmação tem título de 20px e não tem X.

### Opção escolhida

Opção curta, como "Parceladas" e "3m", fica com o fundo roxo. Opção em caixa, como o cartão e a forma de pagamento, fica com contorno roxo e fundo roxo claro. As abas, a faixa azul do mês e as seções do Perfil são navegação e continuam como estão.

### Carregando

"Carregando..." em texto, com o espaço do conteúdo já reservado, para a tela não pular.

### Ordem

Entra depois de `mesmo-jeito-de-usar`, porque as duas mexem nas mesmas janelas.

## Risks / Trade-offs

- A mudança toca quase todas as telas. WAVE e Lighthouse rodam em todas, nos modos claro e escuro.
- O login e o Perfil ficam com campos um pouco mais altos e letra menor no computador.
