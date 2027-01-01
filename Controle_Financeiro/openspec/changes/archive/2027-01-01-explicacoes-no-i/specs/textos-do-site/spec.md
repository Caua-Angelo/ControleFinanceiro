# textos-do-site Specification

## ADDED Requirements

### Requirement: Explicações só no "i"
Nas telas com login, um texto que só explica como algo funciona MUST NOT ficar sempre à vista. Ele SHALL ficar num "i" ao lado do que explica, abrir com o mouse em cima, no toque ou no foco do teclado, e fechar ao sair, ao tocar fora, ao rolar e no Esc. O Esc SHALL fechar só a explicação, e não a janela em que ela está. Erros, avisos sobre os dados da pessoa, listas vazias, a regra da senha e o que não tem volta SHALL continuar na tela.

#### Scenario: Limites de gasto
- **WHEN** a pessoa abre a janela "Limites de gasto"
- **THEN** a janela não mostra a explicação, e o "i" ao lado do título diz que os limites valem para todos os meses

#### Scenario: Esc numa janela
- **WHEN** a explicação está aberta dentro de uma janela e a pessoa aperta Esc
- **THEN** só a explicação fecha

#### Scenario: Excluir a conta
- **WHEN** a pessoa abre "Excluir a conta" no Perfil
- **THEN** a tela diz, sem precisar do "i", que não dá para desfazer

## MODIFIED Requirements

### Requirement: Palavras de banco e de imposto explicadas
O site SHALL explicar numa frase curta, num "i" ao lado do lugar onde aparecem, o que são proventos, o dia de fechamento, o dia de vencimento e as despesas dedutíveis. A explicação de um campo MUST ser lida pelo leitor de tela junto com ele.

#### Scenario: Novo cartão
- **WHEN** a pessoa coloca o mouse no "i" do dia de fechamento
- **THEN** aparece "O dia em que a fatura fecha. Está na fatura ou no app do banco."

#### Scenario: Aba Investimentos
- **WHEN** a pessoa coloca o mouse no "i" do título dos proventos
- **THEN** aparece que eles são os dividendos, juros e rendimentos que os investimentos pagam
