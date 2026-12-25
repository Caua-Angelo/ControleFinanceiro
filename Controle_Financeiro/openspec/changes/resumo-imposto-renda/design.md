# Design

## Context

- O site já carrega transações, compras parceladas, cartões e categorias da conta.
- Os proventos são Receitas da categoria "Rendimentos", as vendas são Receitas da categoria "Vendas", e o nome do ativo fica na descrição.
- O app não guarda quantidade, tipo do ativo, CNPJ nem valor bruto.

## Goals / Non-Goals

**Goals:** ter em uma tela os números do ano para preencher e conferir a declaração.

**Non-Goals:** calcular lucro, imposto ou restituição. Sem quantidade e preço médio, qualquer lucro seria um chute.

## Decisions

1. **Tela própria, não uma opção de "Exportar".** A pessoa precisa conferir e desmarcar gastos antes de baixar.
2. **Montar no navegador.** Os dados já estão carregados, então não é preciso criar endpoint.
3. **Agrupar por descrição**, sem diferenciar maiúsculas, acentos e espaços. O tipo do provento (dividendo, JCP ou rendimento de fundo) vem do informe da corretora, porque o app não sabe distinguir.
4. **Somar todas as vendas do mês em um valor só.** O app não separa ação, fundo e cripto. A tela explica que o limite de R$ 20 mil por mês vale para o lucro com ações, que o de criptomoedas é de R$ 35 mil e que fundo imobiliário não tem essa isenção.
5. **Gastos começam marcados e a pessoa desmarca.** As categorias trazem itens que não dão desconto. As marcas ficam no `localStorage`, separadas por conta, e por isso não passam de um aparelho para outro. Guardar no banco pediria tabela e script para uma tarefa feita uma vez por ano.
6. **Compra no cartão conta no ano da fatura e parcela no ano do vencimento**, como no resto do app e pelo princípio de que vale o que foi pago no ano. Uma compra de um ano com fatura no outro recebe um aviso.
7. **Educação mostra o total e o limite de R$ 3.561,50 por pessoa**, sem cortar o valor, porque o app não sabe de quem é cada gasto. Saúde não tem limite.
8. **Valores que mudam por lei ficam juntos em um só lugar do código, por ano.** Em um ano sem regra cadastrada, a tela usa a mais recente e avisa.

## Risks / Trade-offs

- [As regras de 2027 ainda não saíram] → a tela diz de que ano são os limites, e eles serão conferidos quando a Receita publicar.
- [Não achamos fonte oficial que trate da compra no cartão na virada do ano] → a Solução de Consulta Cosit 161/2021 diz que a despesa médica é dedutível no ano do pagamento, sem falar de cartão. A tela segue a fatura, diz isso e avisa em cada compra feita em outro ano.
- [O salário lançado é o líquido] → ele aparece só para conferência, com a nota de que a declaração usa o bruto do informe.
- [Venda de item usado também usa a categoria "Vendas"] → ela aparece na lista do mês, com o nome, para a pessoa perceber.
- [Reembolso de plano de saúde reduz o gasto dedutível] → a tela lembra de descontar.
