# textos-do-site

## ADDED Requirements

### Requirement: Mesmo jeito de escrever
Títulos e botões SHALL ter maiúscula só na primeira palavra e em nomes próprios. O botão que grava um cadastro ou uma edição SHALL se chamar "Salvar"; um que faz outra coisa diz o que faz, como "Registrar pagamento". Um dia com o ano SHALL aparecer como "19/01/2027", e um mês abreviado, como "jan/27". O dinheiro que sai SHALL usar o sinal "−" em todas as telas. Avisos de uma frase SHALL terminar com ponto e MUST NOT ter exclamação.

#### Scenario: Editar
- **WHEN** a pessoa abre a edição de uma transação e a de uma meta
- **THEN** os títulos são "Editar transação" e "Editar meta", e os dois botões dizem "Salvar"

#### Scenario: Mesma despesa em duas telas
- **WHEN** uma despesa de R$ 58,00 aparece em Transações e em Todo mês
- **THEN** as duas mostram "− R$ 58,00", com o mesmo sinal

## MODIFIED Requirements

### Requirement: Uma palavra para cada coisa
O site e a API SHALL chamar cada coisa sempre pelo mesmo nome: "transação" para o que a pessoa adiciona, "Receitas" e "Despesas" para o que entra e o que sai, "Todo mês" para o que se repete, "Limites de gasto" para o teto dos gastos e "E-mail" com hífen. Uma janela SHALL ter o mesmo nome da opção que a abre. Os textos MUST NOT usar "lançamento", "recorrência" nem "saldo final".

#### Scenario: Conta sem transações
- **WHEN** a busca não acha nada
- **THEN** a lista mostra "Nenhuma transação encontrada"

#### Scenario: Transação que se repete
- **WHEN** a transação foi criada por uma repetição
- **THEN** ela mostra a etiqueta "Todo mês"

#### Scenario: Baixar os dados
- **WHEN** a pessoa escolhe "Baixar Excel ou PDF"
- **THEN** a janela que abre tem o título "Baixar Excel ou PDF"

#### Scenario: Página Usuários
- **WHEN** o dono abre a página Usuários
- **THEN** a coluna com a quantidade se chama "Transações"
