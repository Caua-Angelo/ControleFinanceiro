# Design

## Context

- As imagens aprovadas mostram o computador. No celular o login já ocupa quase toda a altura.
- Um gasto desmarcado no Imposto de renda é guardado por lançamento, no navegador.

## Goals / Non-Goals

**Goals:**
- Dar identidade às telas sem atrasar a abertura nem mudar nenhum cálculo.

**Non-Goals:**
- Mascote com rosto nas telas e mudanças na aba Análise.
- Mudar o Excel e o PDF do Imposto de renda, que continuam com um gasto por linha.

## Decisions

1. **Tentáculos num arquivo SVG**, sem pacote novo. É só enfeite: leitor de tela ignora, e não recebe cliques.
2. **No celular, os tentáculos ficam atrás do card e a frase não aparece**, para o formulário continuar inteiro na primeira tela.
3. **O cupom cresce com as compras até uma altura máxima no computador.** Depois disso a lista rola dentro dele, e o total continua à vista no pé.
4. **Juntar gastos pelo nome dentro de Saúde ou de Educação**, sem diferenciar maiúsculas, acentos e espaços nas pontas, como já é feito nos proventos. A marca do grupo muda todos os lançamentos dele, e o que fica guardado continua sendo por lançamento.
5. **O grupo com compra feita em outro ano já vem aberto**, para o aviso dessa compra não ficar escondido.
6. **O Perfil mostra o nome salvo**, e não o que está sendo digitado.

## Risks / Trade-offs

- [Gastos diferentes com o mesmo nome ficam juntos] → a linha abre, e cada um pode ser desmarcado sozinho.
