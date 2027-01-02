# ocultar-valores Specification

## Purpose

Permitir que a pessoa esconda e mostre todos os valores em dinheiro do Octapod com um clique, para usar o app perto de outras pessoas sem expor a vida financeira.

## Requirements

### Requirement: Botão de mostrar e esconder valores
O cabeçalho das telas logadas SHALL exibir um botão com ícone de olho que alterna entre valores visíveis e valores escondidos. O botão MUST ter `aria-label` e `title` que descrevem a ação do próximo clique ("Esconder valores" quando visíveis, "Mostrar valores" quando escondidos) e MUST indicar o estado com `aria-pressed`.

#### Scenario: Esconder valores
- **WHEN** os valores estão visíveis e a pessoa clica no botão "Esconder valores"
- **THEN** todos os valores em dinheiro da tela passam a aparecer como `R$ ••••`
- **AND** o botão passa a mostrar o olho riscado, com o rótulo "Mostrar valores"

#### Scenario: Mostrar valores de novo
- **WHEN** os valores estão escondidos e a pessoa clica no botão "Mostrar valores"
- **THEN** os valores em dinheiro voltam a aparecer formatados em reais

### Requirement: Preferência guardada no navegador
A escolha SHALL valer para todas as telas do app logado e MUST ser guardada no `localStorage`, para continuar igual depois de recarregar a página ou abrir o app outro dia. Sem preferência guardada, os valores MUST começar visíveis.

#### Scenario: Primeiro acesso
- **WHEN** a pessoa abre o Resumo sem preferência guardada
- **THEN** os valores aparecem visíveis

#### Scenario: Recarregar com valores escondidos
- **WHEN** a pessoa escondeu os valores e recarrega a página
- **THEN** os valores continuam escondidos

#### Scenario: Preferência inválida
- **WHEN** o `localStorage` tem um valor desconhecido para a preferência
- **THEN** os valores aparecem visíveis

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

### Requirement: Porcentagens escondidas
Com os valores escondidos, as porcentagens de quanto da receita foi gasto SHALL aparecer como `••%`.

#### Scenario: Porcentagem gasta escondida
- **WHEN** os valores estão escondidos
- **THEN** a faixa de totais e a caixinha do mês mostram `••%` no lugar da porcentagem gasta

### Requirement: Gráficos sem números, com desenho mantido
Com os valores escondidos, os gráficos SHALL continuar desenhando barras e linhas, mas os rótulos do eixo de valores MUST ficar sem números e as dicas e a caixinha do mês MUST mostrar `R$ ••••`.

#### Scenario: Eixo de valores escondido
- **WHEN** os valores estão escondidos
- **THEN** o eixo de valores do gráfico de Evolução e do gráfico da fatura não mostra nenhum valor em reais
- **AND** as barras continuam visíveis

### Requirement: Formulários continuam mostrando o que é digitado
Os formulários de cadastro e edição SHALL continuar mostrando o valor que a pessoa digita e as prévias calculadas a partir dele, mesmo com os valores escondidos. O valor que falta pagar, que já vem em "Paguei a fatura", SHALL aparecer como `R$ ••••` até a pessoa digitar outro, e salvar sem mudar SHALL registrar o que falta.

#### Scenario: Prévia de parcelas no formulário
- **WHEN** os valores estão escondidos e a pessoa digita o valor de uma compra parcelada no formulário
- **THEN** o campo mostra o valor digitado
- **AND** a prévia de valor total e de cada parcela aparece em reais

#### Scenario: Pagar a fatura com os valores escondidos
- **WHEN** faltam R$ 604,80, os valores estão escondidos e a pessoa confirma "Paguei a fatura" sem digitar
- **THEN** a janela não mostra R$ 604,80 e o pagamento registrado é de R$ 604,80

### Requirement: Barra e histórico dos totais escondidos
Com os valores escondidos, a barra da receita SHALL aparecer inteira numa cor neutra, sem as partes. A linha dos gastos SHALL continuar desenhada, sem os números.

#### Scenario: Barra escondida
- **WHEN** os valores estão escondidos
- **THEN** a barra não mostra as partes e aparece `••%` no lugar das porcentagens

### Requirement: Limite do total escondido
Com os valores escondidos, a marca do limite na barra da receita MUST NOT aparecer, e os valores e a % do limite SHALL aparecer como `R$ ••••` e `••%`.

#### Scenario: Limite escondido
- **WHEN** os valores estão escondidos e existe limite para o total
- **THEN** o card não mostra a marca nem se o gasto está dentro do limite

### Requirement: Olhinho no cabeçalho
O botão de mostrar e esconder valores SHALL ficar no cabeçalho, à esquerda do botão de tema, em todas as telas logadas. A ordem de foco do teclado MUST seguir a ordem visual.

#### Scenario: Olhinho no cabeçalho
- **WHEN** a pessoa abre qualquer tela logada
- **THEN** o botão "Esconder valores" aparece à esquerda do botão de tema
