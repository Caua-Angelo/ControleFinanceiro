# Proposal

## Why

Hoje, quando o dinheiro de uma compra volta, o Octapod não tem onde guardar isso do jeito certo:

- **Reembolso** (plano de saúde, empresa, loja que devolveu) só pode ser lançado como Receita da categoria "Reembolsos". A receita do mês sobe, mas o gasto da categoria continua inteiro. Receitas e Despesas ficam inflados juntos, e o limite da categoria pode estourar sem a pessoa ter gastado aquilo.
- **Estorno no cartão** não pode ser lançado: o cartão só aceita despesa. A fatura no site fica maior do que a do banco, e o limite usado também. A importação de extrato deixa o estorno desmarcado e sem destino.

Apps como Rocket Money, Monarch e Mobills tratam o dinheiro devolvido como o contrário do gasto: ele abate a categoria da compra e, no cartão, abate a fatura. É o mesmo tipo de correção feita na venda de ações: o número que aparece deve ser o que a pessoa de fato gastou.

## What Changes

- A despesa ganha a marca **"Dinheiro devolvido (estorno ou reembolso)"**. Uma despesa com essa marca é uma **devolução**: o valor é digitado positivo e **diminui** os gastos da categoria escolhida, no mês em que o dinheiro voltou.
- **No cartão**, a devolução entra na fatura em que caiu, pela mesma regra de fechamento das compras, e diminui o total dessa fatura e o limite usado. Se as devoluções passarem das compras, a fatura fica em R$ 0,00 a pagar, mostra o crédito, e o crédito abate a próxima fatura do mesmo cartão, como fazem os bancos.
- **Na lista de transações**, cada despesa ganha a ação "Registrar devolução", que abre o formulário já com a descrição, a categoria, o cartão e o valor da compra, com a data de hoje. A pessoa pode mudar o valor para uma devolução parcial.
- **Totais:** Despesas do mês = gastos − devoluções, sem nenhum texto a mais: o valor devolvido simplesmente não conta como gasto. O que sobrou no mês aumenta no valor devolvido. O mesmo vale para as categorias, os limites, a Análise e os gráficos: nenhum deles fala em devolução. Uma categoria que fique com zero ou menos no mês some das listas de gastos, e um total que fique abaixo de zero aparece como R$ 0,00 (decisão do Cauã: a devolução só aparece como lançamento no calendário, na lista de transações, no extrato da fatura e nas despesas dedutíveis do IR).
- **Calendário e lista:** são os únicos lugares onde a devolução aparece como lançamento: em verde, com o sinal de mais e a etiqueta "Devolução", para a pessoa ver que fez a compra e recebeu o estorno.
- **Orçamento por categoria:** conta o gasto já descontado das devoluções.
- **Imposto de Renda:** em "Despesas dedutíveis", as devoluções de "Saúde" e "Educação" aparecem como linhas negativas, marcadas, porque a Receita só aceita a dedução do que não foi reembolsado.
- **Importar extrato:** um crédito na fatura do cartão que não é pagamento passa a vir marcado como devolução, com a categoria sugerida pela compra de mesma descrição. Pagamento de fatura continua desmarcado.
- **Lembrete de vencimento:** o e-mail usa o mesmo total da fatura, já com as devoluções.
- **Excel e PDF:** a devolução sai como linha negativa em Despesas, para os totais baterem com o Resumo.
- **Reembolsos já lançados como receita:** continuam como estão e contam como hoje até a pessoa editar. Na edição, a pessoa pode trocar para "Despesa" com a marca de devolução e escolher a categoria do gasto. Nada muda sozinho, porque o site não sabe a categoria do gasto original.
- **Categoria "Reembolsos" da receita:** continua existindo, para quem recebe um reembolso de algo que nunca lançou como gasto. Ao escolhê-la, o formulário avisa: "É dinheiro de volta de uma compra que você lançou? Lance como devolução na despesa, para abater o gasto."

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `lancamentos`: marca de devolução na despesa, ação "Registrar devolução", devolução no calendário e na lista, totais com devoluções, reembolsos antigos.
- `fatura-cartao`: devolução abate a fatura; crédito passa para a próxima fatura.
- `limite-do-cartao`: devolução libera o limite.
- `orcamento-categoria`: gasto da categoria já com as devoluções.
- `resumo-imposto-renda`: despesas dedutíveis descontam as devoluções.
- `importar-extrato`: estorno no cartão vem marcado como devolução.
- `lembrete-de-vencimento`: valor do lembrete com as devoluções.

## Impact

- **Banco:** coluna nova `Devolucao` (boolean, `false` por padrão) em `Transacoes`. Nenhum lançamento atual muda. O Cauã roda o script no Supabase antes do merge.
- **Back-End:** `Transacao` aceita a marca só em Despesa de categoria de despesa. Criar, editar, listar e importar levam o campo. `LembreteVencimentoRepository` desconta as devoluções e aplica o crédito da fatura anterior.
- **Front-End:** `despesasDoPeriodo` (`Utils/orcamento.ts`) passa a dar valor negativo à devolução; `Utils/fatura.ts` desconta as devoluções e leva o crédito adiante; `Utils/limiteDoCartao.ts`, `Utils/analise.ts`, `Utils/impostoDeRenda.ts`, `Utils/linhasDoExtrato.ts`, relatório e calendário passam a tratar a devolução. Campo novo nos modais de nova transação e de edição, ação nova na lista.
- **Privacidade e README:** atualizados, porque o site passa a guardar se uma despesa é devolução.
- **Testes:** xUnit e Vitest em cada tarefa.

## Fora do escopo

- Cancelar uma compra parcelada. Hoje ela é excluída ou tem as parcelas marcadas; uma devolução avulsa continua possível.
- Ligar a devolução à compra original. A devolução guarda só a categoria e o cartão, como os apps citados.
- Converter os reembolsos já lançados por script. Depois do merge, posso listar os da conta do Cauã e converter pela tela, com o ok dele em cada rodada.
- Devolução repetida todo mês.
