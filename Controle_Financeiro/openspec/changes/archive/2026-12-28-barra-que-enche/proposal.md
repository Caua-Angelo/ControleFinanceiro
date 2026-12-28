# Barra do resumo enche ao abrir e ganha degradê

## Why

A barra que mostra para onde foi a receita aparece parada e com cores lisas, enquanto os totais em cima dela já sobem contando. O Cauã viu uma prévia e escolheu a barra que enche, junto com o degradê.

## What Changes

- Ao aparecer, a barra enche da esquerda para a direita, uma parte depois da outra, com um leve quique no fim. Leva menos de 2 segundos.
- Cada cor vai do tom atual para um tom um pouco mais forte da mesma cor.
- Com as animações desligadas no aparelho, a barra já aparece cheia.

## Impact

- Só o site: `FaixaTotais.tsx`, uma animação em CSS e três tons novos na paleta. Nenhum pacote novo.
