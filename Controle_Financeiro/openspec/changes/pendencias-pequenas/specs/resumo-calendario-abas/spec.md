# Spec Delta

## ADDED Requirements

### Requirement: Filtro de investimentos
O filtro de tipo da barra do Resumo SHALL oferecer "Todos os tipos", "Receitas", "Despesas" e "Investimentos". Parcelas de compras parceladas são despesas e MUST entrar nos totais e no gráfico de evolução só com "Todos os tipos" ou "Despesas". A fatura do mês não muda com o filtro.

#### Scenario: Filtrar investimentos
- **WHEN** o mês tem receita de R$ 5.000,00, investimento de R$ 500,00 e uma parcela de R$ 200,00, e a pessoa escolhe "Investimentos"
- **THEN** os totais mostram Receitas R$ 0,00, Despesas R$ 0,00 e Investimentos R$ 500,00
- **AND** o calendário e a aba Transações mostram só o investimento

#### Scenario: Gráfico com filtro de receitas
- **WHEN** a pessoa escolhe "Receitas" num mês que tem parcela
- **THEN** o gráfico de evolução mostra despesa zero nesse mês

### Requirement: Fechar o modal de edição
O modal de editar transação ou compra parcelada SHALL ter um botão X no canto superior direito e fechar também com Esc, sem salvar. Enquanto a edição está sendo salva, X e Esc MUST NOT fechar o modal.

#### Scenario: Fechar pelo X ou por Esc
- **WHEN** o modal de edição está aberto, com um campo alterado, e a pessoa clica no X ou aperta Esc
- **THEN** o modal fecha e a transação continua como estava

#### Scenario: Fechar durante o salvamento
- **WHEN** a pessoa clicou em "Salvar" e a API ainda não respondeu
- **THEN** o X fica desabilitado e o Esc não fecha o modal

### Requirement: Mensagem única na aba Transações vazia
A aba Transações SHALL mostrar uma única mensagem quando não há nada para listar, e nenhuma mensagem de lista vazia quando há transação ou compra parcelada na lista.

#### Scenario: Mês sem lançamentos
- **WHEN** a pessoa abre a aba Transações num mês sem nenhum lançamento
- **THEN** aparece só "Nenhum lançamento encontrado", com a sugestão de ajustar os filtros ou cadastrar

#### Scenario: Mês só com compra parcelada
- **WHEN** o mês não tem transação comum, mas tem parcela de uma compra
- **THEN** a compra aparece na lista e nenhuma mensagem de lista vazia é mostrada
