# ocultar-valores

## MODIFIED Requirements

### Requirement: Valores escondidos em todas as telas de consulta
Com os valores escondidos, todo valor em dinheiro exibido para consulta SHALL ser substituído por `R$ ••••`, mantendo o sinal de receita ou despesa quando a tela o mostra. Isso MUST valer para a faixa de totais, a aba Cartões, as transações, as compras parceladas, o calendário, a fatura do cartão, os gráficos de Evolução e as janelas que mostram valores da conta, como "Paguei a fatura", a confirmação de excluir um pagamento e a conferência de "Importar extrato".

#### Scenario: Faixa de totais escondida
- **WHEN** os valores estão escondidos
- **THEN** Receitas, Despesas e Investimentos mostram `R$ ••••`
- **AND** nenhum número em reais nem a porcentagem gasta aparece no texto da faixa

#### Scenario: Lista de transações escondida
- **WHEN** os valores estão escondidos e a pessoa abre a aba Transações
- **THEN** cada transação mostra a descrição, a data e a categoria normalmente
- **AND** o valor aparece como `+ R$ ••••` ou `- R$ ••••`, conforme o tipo

#### Scenario: Calendário e fatura escondidos
- **WHEN** os valores estão escondidos
- **THEN** os lançamentos do calendário, o total da fatura e o rótulo "Cartões · R$ ••••" não mostram números em reais

#### Scenario: Leitor de tela não lê valores escondidos
- **WHEN** os valores estão escondidos
- **THEN** os `aria-label` que antes continham valores em reais não contêm nenhum número em reais

#### Scenario: Excluir um pagamento
- **WHEN** os valores estão escondidos e a pessoa abre a confirmação de excluir um pagamento
- **THEN** o valor aparece como `R$ ••••`

### Requirement: Formulários continuam mostrando o que é digitado
Os formulários de cadastro e edição SHALL continuar mostrando o valor que a pessoa digita e as prévias calculadas a partir dele, mesmo com os valores escondidos. O valor que falta pagar, que já vem em "Paguei a fatura", SHALL aparecer como `R$ ••••` até a pessoa digitar outro, e salvar sem mudar SHALL registrar o que falta.

#### Scenario: Prévia de parcelas no formulário
- **WHEN** os valores estão escondidos e a pessoa digita o valor de uma compra parcelada no formulário
- **THEN** o campo mostra o valor digitado
- **AND** a prévia de valor total e de cada parcela aparece em reais

#### Scenario: Pagar a fatura com os valores escondidos
- **WHEN** faltam R$ 604,80, os valores estão escondidos e a pessoa confirma "Paguei a fatura" sem digitar
- **THEN** a janela não mostra R$ 604,80 e o pagamento registrado é de R$ 604,80
