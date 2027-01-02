# Design

## Context

A prévia trocou só o CSS, por cima das telas reais com dados inventados. No código, cada componente muda as próprias classes, sem uma folha de exceções.

## Decisions

### Um lugar só para o bloco da página

Hoje o texto `rounded-2xl bg-superficie shadow-lg shadow-abismo/25` se repete em oito arquivos. O bloco passa a vir do `CardSecao` e do `CardDaAnalise`, e um teste impede a sombra de card de voltar às telas.

### A folha usa a cor dos cards

A folha é `bg-superficie`, a cor que os cards já tinham nos dois modos. Assim, os contrastes já conferidos nos testes de cor continuam valendo. O texto que ficava em branco sobre o azul, como "Voltar", o nome no Perfil e "Fale com a gente", passa para `text-texto`.

### O sinal de menos e o filtro de tipo

Os sinais só aparecem em "Todos", quando a conta fecha. Com filtro, os valores aparecem sem sinal e o saldo continua "–". Num mês com mais vendas do que compras, Investimentos mostra "+" e "resgatado", porque o dinheiro voltou.

### Caixas que continuam

Ficam as caixas que dizem alguma coisa: o cupom da fatura, o carnê das parceladas, a seleção de cartão, as etiquetas de fatura no calendário e os campos.

### Ordem com a mudança da navegação

A proposta `navegacao`, já aprovada, mexe em `layout.tsx`, `AbasResumo.tsx`, `GestaoTransacoes.tsx` e `Pages/index.tsx`. Esta mudança entra depois dela, a partir da main atualizada. O menu de baixo usa o mesmo azul do topo.

## Risks / Trade-offs

- No modo claro a tela fica bem mais branca. O modo escuro continua a um clique.
- Sem cards, dois assuntos próximos podem se confundir. O espaço entre eles sobe de 16px para 40px.
- O fundo animado do React Bits, escolhido em 25/12 e 26/12, sai do código. Para voltar, é preciso reverter a mudança.
- A mudança toca quase todas as telas. WAVE e Lighthouse rodam em todas, nos modos claro e escuro.
