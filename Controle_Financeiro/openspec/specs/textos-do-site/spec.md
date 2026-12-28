# textos-do-site Specification

## Purpose
Palavras e jeito de escrever de tudo que o site e a API dizem para a pessoa.

## Requirements

### Requirement: Uma palavra para cada coisa
O site e a API SHALL chamar cada coisa sempre pelo mesmo nome: "transação" para o que a pessoa adiciona, "Receitas" e "Despesas" para o que entra e o que sai, "Todo mês" para o que se repete, "Limites de gasto" para o teto dos gastos e "E-mail" com hífen. Os textos MUST NOT usar "lançamento", "recorrência" nem "saldo final".

#### Scenario: Conta sem transações
- **WHEN** a busca não acha nada
- **THEN** a lista mostra "Nenhuma transação encontrada"

#### Scenario: Transação que se repete
- **WHEN** a transação foi criada por uma repetição
- **THEN** ela mostra a etiqueta "Todo mês"

### Requirement: Avisos que dizem o que fazer
Um aviso de erro SHALL dizer o que aconteceu e, quando houver, o próximo passo. Faltando um campo, o aviso SHALL dizer o nome dele. Um valor que não dá para ler SHALL ser avisado com um exemplo. A API MUST NOT mostrar nomes internos nem números de identificação.

#### Scenario: Campos vazios
- **WHEN** a pessoa tenta salvar uma transação sem valor e sem tipo
- **THEN** o aviso é "Falta preencher: valor e tipo."

#### Scenario: Valor que não dá para ler
- **WHEN** a pessoa digita "12.00.0" no valor
- **THEN** o aviso é "Escreva o valor assim: 1.200,00"

#### Scenario: Erro interno
- **WHEN** a API falha por um motivo inesperado
- **THEN** a resposta é "Algo deu errado do nosso lado. Tente de novo em alguns minutos."

### Requirement: Palavras de banco e de imposto explicadas
O site SHALL explicar numa frase curta, no lugar onde aparecem, o que são proventos, o dia de fechamento, o dia de vencimento e as despesas dedutíveis. A explicação de um campo MUST ser lida pelo leitor de tela junto com ele.

#### Scenario: Novo cartão
- **WHEN** a pessoa chega ao campo do dia de fechamento
- **THEN** aparece "O dia em que a fatura fecha. Está na fatura ou no app do banco."

#### Scenario: Aba Investimentos
- **WHEN** a pessoa abre os proventos
- **THEN** aparece que eles são os dividendos, juros e rendimentos que os investimentos pagam

### Requirement: Cartão com compras não é excluído
A API SHALL recusar com 409 a exclusão de um cartão que tem compra à vista ou parcelada, com a mensagem "Este cartão tem compras e não pode ser excluído.". O cartão MUST continuar na conta.

#### Scenario: Cartão com compra parcelada
- **WHEN** a pessoa exclui um cartão que tem uma compra parcelada
- **THEN** a API responde 409 com o motivo, e o cartão continua na lista

### Requirement: Botão do menu diz o que faz
No celular, o botão do menu SHALL se chamar "Abrir menu" quando o menu está fechado e "Fechar menu" quando está aberto, e informar ao leitor de tela em qual dos dois está.

#### Scenario: Abrir o menu
- **WHEN** a pessoa toca no botão do menu
- **THEN** o menu abre e o botão passa a se chamar "Fechar menu"
