# Abertura mais leve

## Why

Depois da última melhoria, o Cauã mediu 3,74 s de LCP na Visão geral (CPU 4x mais lenta, Slow 4G, sem cache). Quase todo esse tempo é baixar o código do site: 269 KB antes de a tela aparecer. Parte dele é de janelas e abas que ainda não foram abertas.

Além disso, a cada publicação o navegador baixa de novo também as bibliotecas (React, rotas, chamadas à API), que quase nunca mudam, porque elas vão no mesmo arquivo do código do site.

Medidas de um rascunho, com o mesmo limite, dados fictícios e os dados da última visita guardados:

| Situação | Hoje | Com a mudança |
| --- | --- | --- |
| Sem cache, como na medida do Cauã | 3,3 s | 3,1 s |
| Primeira visita depois de uma publicação | 3,2 s | 2,1 s |
| Visita comum, com cache | 1,2 s | 1,2 s |

O código final baixa 226 KB em 7 arquivos, contra 269 KB em 13. Medido no fim, com pelo menos duas medidas por situação e o laboratório mais lento que no dia do rascunho:

| Situação | Antes | Depois |
| --- | --- | --- |
| Sem cache | 3,7 s | 3,4 s |
| Primeira visita depois de uma publicação | 3,7 s | 2,7 s |
| Visita comum, com cache | 1,6 s | 1,6 s |

Depois de uma publicação o ganho é um pouco menor que no rascunho, porque o código foi juntado em poucos arquivos, para não atrasar em servidores antigos.

## What Changes

- As janelas (nova transação, editar, importar, exportar e limites) e as abas Transações, Análise e Investimentos saem do código da abertura. Elas são baixadas logo depois que a tela aparece, como já acontece com os gráficos.
- As bibliotecas vão para um arquivo próprio, que continua no navegador quando só o código do site muda.
- Nada muda na aparência nem no funcionamento.

## Fora desta mudança

- Trocar a biblioteca de chamadas à API (axios) por código próprio ganharia mais 0,1 s, mas mexe em 20 arquivos, no login e nos erros.
- Chegar a 2,5 s sem cache nenhum. Só a ida e volta até o servidor gasta mais de 1 s nesse limite de internet.

## Impact

- Só o site: `src/Pages/index.tsx`, `vite.config.ts` e `ferramentas/`. Nenhum pacote novo.
- Risco: dividir demais o código cria muitos arquivos pequenos, o que atrasa em servidores antigos. As notas do Lighthouse não podem cair.
