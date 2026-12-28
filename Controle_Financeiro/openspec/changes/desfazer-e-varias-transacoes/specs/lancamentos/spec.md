## ADDED Requirements

### Requirement: Desfazer a exclusão
Depois de excluir uma ou várias transações, o site SHALL mostrar por 6 segundos um aviso com "Desfazer". A transação SHALL sair da lista e dos totais na hora, e "Desfazer" SHALL trazê-la de volta igual. Fechar a página antes do prazo SHALL manter a exclusão. Se a exclusão falhar, a transação SHALL voltar com um aviso.

#### Scenario: Desfazer a tempo
- **WHEN** a pessoa exclui "Mercado" e clica em "Desfazer"
- **THEN** a transação volta à lista e aos totais, com a mesma repetição e a mesma marca de importação

#### Scenario: Fechar a aba
- **WHEN** a pessoa exclui uma transação e fecha a aba 2 segundos depois
- **THEN** a transação continua excluída ao abrir o site de novo

#### Scenario: Sem resposta da API
- **WHEN** o prazo acaba e a API não responde
- **THEN** a transação volta à lista, com o aviso de que não foi excluída

### Requirement: Selecionar várias transações
A lista de transações SHALL ter o botão "Selecionar", que mostra uma caixinha em cada transação e a opção de marcar todas as do filtro atual, em todas as páginas. O site SHALL mostrar quantas estão marcadas. Mudar um filtro SHALL limpar a seleção. Compras parceladas e repetições MUST NOT ter caixinha.

#### Scenario: Todas do filtro
- **WHEN** a busca achou 34 transações em 4 páginas e a pessoa marca todas
- **THEN** aparece "34 selecionadas"

### Requirement: Excluir várias
Com transações marcadas, "Excluir" SHALL abrir a janela de confirmação com a quantidade e a soma, separada por receitas, despesas e investimentos. A API SHALL aceitar até 500 por pedido e MUST excluir todas ou nenhuma. Transação de outra conta MUST fazer o pedido inteiro ser recusado.

#### Scenario: Importação errada
- **WHEN** a pessoa marca 40 transações importadas por engano, clica em "Excluir" e confirma
- **THEN** as 40 saem da lista e dos totais, com um único "Desfazer"

#### Scenario: Transação de outra conta
- **WHEN** a API recebe uma lista com uma transação de outra conta
- **THEN** ela recusa e nada é excluído

### Requirement: Trocar a categoria de várias
Com transações marcadas do mesmo tipo, "Trocar categoria" SHALL pedir a categoria nova, só com as opções daquele tipo, e aplicá-la a todas ou a nenhuma. Com tipos diferentes, o botão SHALL ficar desligado e dizer o motivo.

#### Scenario: Recategorizar
- **WHEN** a pessoa marca 12 despesas e escolhe "Transporte"
- **THEN** as 12 ficam em "Transporte", com os outros dados iguais

#### Scenario: Tipos diferentes
- **WHEN** há uma receita e uma despesa marcadas
- **THEN** "Trocar categoria" fica desligado e explica que elas são de tipos diferentes

## MODIFIED Requirements

### Requirement: Segurar para excluir a transação
Na lista de transações, o botão "Excluir" SHALL excluir só depois de ser segurado por 1,2 segundo, com o dedo, o mouse, Enter ou Espaço, enchendo de vermelho enquanto isso. Soltar antes MUST NOT excluir. Um toque rápido SHALL avisar que é preciso segurar. Acionado por leitor de tela, o botão SHALL pedir confirmação.

#### Scenario: Segurar até o fim
- **WHEN** a pessoa segura "Excluir" por 1,2 segundo
- **THEN** a transação sai da lista, sem outra pergunta, com a opção de desfazer

#### Scenario: Soltar antes
- **WHEN** a pessoa toca em "Excluir" e solta logo
- **THEN** a transação continua na lista e aparece "Segure o botão para excluir."

### Requirement: Mesma janela para confirmar uma exclusão
Excluir cartão, compra parcelada, meta ou recorrência SHALL abrir uma janela do site com o nome do item, o que será apagado e os botões "Cancelar" e "Excluir". O foco SHALL começar em "Cancelar", e Esc MUST fechar sem excluir. A exclusão de uma transação continua com o botão de segurar, e a de várias usa esta janela.

#### Scenario: Confirmar
- **WHEN** a pessoa clica em "Excluir compra" e confirma na janela
- **THEN** a compra e as parcelas são excluídas

#### Scenario: Desistir
- **WHEN** a pessoa clica em "Cancelar" ou aperta Esc
- **THEN** nada é excluído
