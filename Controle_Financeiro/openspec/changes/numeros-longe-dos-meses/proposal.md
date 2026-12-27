# Números longe dos meses no gráfico da Análise

## Why

No gráfico do topo da Análise, o número de um ponto perto do zero é escrito em cima do nome do mês. Isso acontece quando a outra curva passa logo acima e o número vai para baixo do ponto. No celular, com 12 meses, os números de meses vizinhos também podem se cobrir.

Os testes não pegaram porque o Vitest usa um navegador simulado, que não calcula posições na tela: eles conferem o texto dos números, não o lugar. As prévias usaram dados sem mês zerado, e o WAVE e o Lighthouse não acusam texto sobre texto.

## What Changes

- Os nomes dos meses descem um pouco, e o espaço entre eles e a curva fica reservado para os números.
- O lado de cada número (em cima ou embaixo do ponto) passa a considerar os números e pontos vizinhos. Se mesmo assim não couber, o número do último mês fica e o outro aparece só ao passar o mouse.
- O CI passa a abrir a Análise num navegador de verdade, no celular e no computador, com 3, 6 e 12 meses, e reprova se um número cobrir outro, um mês ou um ponto. Os dados de teste ganham meses com valor zero e valores próximos.

## Impact

- Só o site: `CurvasDaAnalise.tsx`, um utilitário novo e `ferramentas/lighthouse`. Sem mudança na API nem no banco.
- `puppeteer-core`, que já vem com o Lighthouse, passa a constar como dependência de desenvolvimento.
- Fora do escopo: os outros gráficos do site.
