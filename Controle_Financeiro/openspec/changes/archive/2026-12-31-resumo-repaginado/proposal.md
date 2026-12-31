# Resumo repaginado

## Why

A tela do Resumo tem informação demais competindo pela atenção: o topo mistura marca, abas, filtros e conta; o tipo de lançamento é filtrado em dois lugares; os cards têm muitas bordas; e os números principais ficam pequenos, no meio de três botões. A pessoa escolheu cada mudança numa prévia em que podia ligar e desligar os pontos.

## What Changes

**Topo (todas as telas logadas)**

- O cabeçalho fica só com o logo, as abas (no Resumo), o olhinho, o botão de tema e um botão redondo com as iniciais da pessoa, que abre Perfil, Versão (só para o dono) e Sair. Ele substitui os links do computador e o ☰ do celular.
- O mês e os filtros descem para uma faixa no conteúdo. Ela para no topo ao rolar, para o mês estar sempre à vista. No celular param só o mês e os tipos.
- Um filtro de tipo só, em pílulas: Todos, Receitas, Despesas, Investimentos e, na Visão geral, Cartão. As opções do calendário e a lista do topo saem. Um × ao lado do mês limpa os filtros quando há algum.

**Visual (todas as telas logadas)**

- Os cards perdem a borda e o fundo da página fica mais escuro. As ondas ficam mais discretas. Campos, itens de lista e janelas continuam com o contorno deles.

**Visão geral**

- Quatro cards no topo: Receitas, Despesas, Investimentos e Saldo. Abaixo, duas colunas (70% e 30% no computador).
- À esquerda, "Para onde foi a receita", com a frase do limite, uma barra fina, a legenda embaixo e "Definir limites" como link; depois o calendário.
- À direita, "Gastos por mês" (mais alto e em roxo), "Gastos por categoria" e "Metas", com barras mais grossas.
- "+ Nova transação" fica na faixa do mês. "Baixar Excel ou PDF" e "Imposto de renda" vão para o botão ⋯ ao lado.
- Calendário sem caixas, com dias mais baixos, valores sempre com centavos, compra no cartão no vermelho das despesas com um ícone de cartão, e "+2" que abre uma janela com tudo do dia.
- No modo escuro, verde, vermelho e azul dos totais ficam mais suaves. Substituem os tons escolhidos em 28/12.

## Impact

- Só o site. Nenhuma mudança na API nem no banco.
- O card único "Resumo de <mês>" deixa de existir, e com ele a contagem de transações do mês, que continua na aba Transações.
- O gráfico expandido de evolução continua com as despesas em vermelho.
- Saem do código a lista de tipos do topo e o componente GlideSelect.
