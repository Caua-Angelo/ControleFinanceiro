## ADDED Requirements

### Requirement: Aba Transações sem espera
Com os dados da página já carregados, a aba Transações SHALL mostrar a lista na hora. Ela SHALL buscar os lançamentos de novo ao ser aberta, sem esconder a lista.

#### Scenario: Abrir a aba pela Visão geral
- **GIVEN** a Visão geral já mostrou os dados
- **WHEN** a pessoa abre a aba Transações
- **THEN** a lista aparece sem "Carregando..."

#### Scenario: Lançamento feito em outro aparelho
- **GIVEN** o site está aberto no computador e a pessoa lançou um gasto pelo celular
- **WHEN** ela abre a aba Transações no computador
- **THEN** a lista aparece e, logo depois, ganha o gasto novo

#### Scenario: Falha ao atualizar
- **WHEN** a busca feita ao abrir a aba falha
- **THEN** a lista que já estava na página continua na tela
- **AND** a pessoa vê o aviso de erro

### Requirement: Uma busca por mudança
Depois de criar, editar, excluir ou pagar, o site SHALL buscar cada tipo de dado uma vez só, e a lista e os totais MUST mostrar os mesmos lançamentos. Uma resposta mais antiga MUST NOT substituir uma mais nova.

#### Scenario: Excluir uma transação
- **WHEN** a pessoa exclui uma transação na aba
- **THEN** ela sai da lista e dos totais com uma única busca de transações

#### Scenario: Resposta atrasada
- **GIVEN** uma busca começou antes de a pessoa excluir uma transação
- **WHEN** a resposta dela chega depois da busca feita ao excluir
- **THEN** a transação excluída não volta para a lista

### Requirement: Imagens de cartão leves
Cada imagem de cartão do site SHALL ter no máximo 15 KB, com a mesma aparência.

#### Scenario: Abrir a fatura
- **WHEN** a pessoa abre a aba Cartões
- **THEN** as imagens dos cartões aparecem como antes, com menos dados baixados
