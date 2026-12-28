# lancamentos Specification

## Purpose

Definir o que uma transação aceita na descrição e na data, e como ela é editada, excluída e marcada na lista.

## Requirements

### Requirement: Sinal de mais na descrição da transação
A API SHALL aceitar o caractere "+" na descrição da transação, ao criar e ao editar. Os outros caracteres recusados antes MUST continuar recusados.

#### Scenario: Investimento com "+" no nome
- **WHEN** a pessoa cadastra um investimento com a descrição "Tesouro IPCA+ 2035"
- **THEN** a transação é salva e aparece com a descrição "Tesouro IPCA+ 2035"

#### Scenario: Caractere ainda recusado
- **WHEN** a pessoa cadastra uma transação com a descrição "Mercado!"
- **THEN** a API recusa com "Na descrição, use só letras, números e os sinais . , ( ) + -"

### Requirement: Categoria na edição da compra parcelada
A tela de editar compra parcelada SHALL mostrar o campo Categoria, preenchido com a categoria atual da compra e só com categorias de despesa. O sistema MUST recusar salvar a compra sem uma categoria escolhida.

#### Scenario: Trocar a categoria
- **WHEN** o usuário abre a edição de uma compra parcelada sem parcelas pagas, escolhe outra categoria e salva
- **THEN** a compra fica com a categoria nova, e os outros dados continuam iguais

#### Scenario: Só categorias de despesa
- **WHEN** o usuário abre o campo Categoria na edição de uma compra parcelada
- **THEN** a categoria atual aparece escolhida e as categorias de receita e de investimento não aparecem

#### Scenario: Sem categoria
- **WHEN** o usuário deixa a categoria em "Selecione" e salva
- **THEN** o app avisa que falta a categoria e não salva

### Requirement: Segurar para excluir a transação
Na lista de transações, o botão "Excluir" SHALL excluir só depois de ser segurado por 1,2 segundo, com o dedo, o mouse, Enter ou Espaço, enchendo de vermelho enquanto isso. Soltar antes MUST NOT excluir. Um toque rápido SHALL avisar que é preciso segurar. Acionado por leitor de tela, o botão SHALL pedir confirmação.

#### Scenario: Segurar até o fim
- **WHEN** a pessoa segura "Excluir" por 1,2 segundo
- **THEN** a transação é excluída, sem outra pergunta

#### Scenario: Soltar antes
- **WHEN** a pessoa toca em "Excluir" e solta logo
- **THEN** a transação continua na lista e aparece "Segure o botão para excluir."

### Requirement: Transação com data futura
A API SHALL aceitar data futura em receita, despesa e investimento, ao criar e ao editar, até 5 anos depois de hoje, e MUST recusar data além disso. A transação futura SHALL contar nos totais do mês dela, como as outras.

#### Scenario: Gasto que já se sabe que vem
- **WHEN** hoje é 27/12/2026 e a pessoa cadastra a despesa "IPVA" com data 15/01/2027
- **THEN** a transação é salva, janeiro de 2027 fica disponível no seletor e ela conta nas despesas de janeiro

#### Scenario: Ano digitado errado
- **WHEN** a pessoa cadastra uma transação com data 15/01/2206
- **THEN** a API recusa e explica que a data pode ser de até 5 anos à frente

#### Scenario: Compra parcelada
- **WHEN** a pessoa cadastra uma compra parcelada com data futura
- **THEN** o app avisa que a data não pode ser futura e não salva

### Requirement: Etiqueta "Previsto" na lista de transações
Na lista de transações, cada transação com data depois de hoje SHALL mostrar a etiqueta "Previsto" ao lado da descrição. A partir do dia da transação, a etiqueta MUST NOT aparecer.

#### Scenario: Antes do dia
- **WHEN** hoje é 27/12/2026 e a transação é de 15/01/2027
- **THEN** ela mostra "Previsto"

#### Scenario: O dia chegou
- **WHEN** hoje é 15/01/2027 e a transação é de 15/01/2027
- **THEN** ela aparece sem a etiqueta, sem a pessoa fazer nada

### Requirement: Valor digitado com ponto de milhar
Ao criar ou editar uma transação ou compra parcelada, o site SHALL ler ponto seguido de três algarismos como separador de milhar e SHALL aceitar vírgula ou ponto nos centavos. Um texto que não seja um valor maior que zero MUST ser recusado, sem gravar.

#### Scenario: Milhar sem centavos
- **WHEN** a pessoa digita "1.200" e salva
- **THEN** a transação fica com R$ 1.200,00

#### Scenario: Milhar com centavos
- **WHEN** a pessoa digita "1.200,50" e salva
- **THEN** a transação fica com R$ 1.200,50

#### Scenario: Sem separador de milhar
- **WHEN** a pessoa digita "1200,50" ou "1200.50" e salva
- **THEN** a transação fica com R$ 1.200,50

#### Scenario: Resumo do parcelamento
- **WHEN** a pessoa digita "1.200" em uma compra de 12 parcelas
- **THEN** o resumo mostra o total de R$ 1.200,00 e parcelas de R$ 100,00

#### Scenario: Texto que não é valor
- **WHEN** a pessoa digita "12.00.0" e salva
- **THEN** o app mostra "Escreva o valor assim: 1.200,00" e não grava

### Requirement: Cadastro com a data de hoje
A janela de nova transação SHALL abrir com a data de hoje, ou com o dia escolhido quando for aberta por um dia do calendário. A pessoa SHALL poder trocar a data.

#### Scenario: Abrir o cadastro
- **WHEN** a pessoa clica em "+ Nova transação" em 27/12/2026
- **THEN** o campo da data mostra 27/12/2026

### Requirement: Salvar com Enter
Nas janelas de criar e de editar transação, compra parcelada ou recorrência, Enter num campo de texto SHALL fazer o mesmo que o botão de salvar, com os mesmos avisos. Enquanto salva, outro Enter MUST NOT enviar de novo.

#### Scenario: Enter no valor
- **WHEN** a pessoa preenche tudo e aperta Enter no campo do valor
- **THEN** a transação é salva uma única vez

#### Scenario: Campo faltando
- **WHEN** falta a categoria e a pessoa aperta Enter
- **THEN** o app avisa e não salva

### Requirement: Até 60 parcelas no cadastro
O cadastro de compra parcelada SHALL oferecer de 2 a 60 parcelas, como a edição.

#### Scenario: Compra em 48 vezes
- **WHEN** a pessoa cadastra uma compra em 48x
- **THEN** a compra é criada com 48 parcelas

### Requirement: Mesma janela para confirmar uma exclusão
Excluir cartão, compra parcelada, meta ou recorrência SHALL abrir uma janela do site com o nome do item, o que será apagado e os botões "Cancelar" e "Excluir". O foco SHALL começar em "Cancelar", e Esc MUST fechar sem excluir. A exclusão de transação continua com o botão de segurar.

#### Scenario: Confirmar
- **WHEN** a pessoa clica em "Excluir compra" e confirma na janela
- **THEN** a compra e as parcelas são excluídas

#### Scenario: Desistir
- **WHEN** a pessoa clica em "Cancelar" ou aperta Esc
- **THEN** nada é excluído
