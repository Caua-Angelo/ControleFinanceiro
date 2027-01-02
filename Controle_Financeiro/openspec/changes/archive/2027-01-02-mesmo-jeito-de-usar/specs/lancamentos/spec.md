# lancamentos

## MODIFIED Requirements

### Requirement: Desfazer a exclusão
Depois de excluir uma ou várias transações, um cartão, uma compra parcelada, uma meta, uma repetição ou um pagamento da fatura, o site SHALL mostrar por 6 segundos um aviso com "Desfazer". O item SHALL sair da lista e dos totais na hora, e "Desfazer" SHALL trazê-lo de volta igual. Fechar a página antes do prazo SHALL manter a exclusão. Se a exclusão falhar ou for recusada, o item SHALL voltar com o motivo.

#### Scenario: Desfazer a tempo
- **WHEN** a pessoa exclui "Mercado" e clica em "Desfazer"
- **THEN** a transação volta à lista e aos totais, com a mesma repetição e a mesma marca de importação

#### Scenario: Fechar a aba
- **WHEN** a pessoa exclui uma transação e fecha a aba 2 segundos depois
- **THEN** a transação continua excluída ao abrir o site de novo

#### Scenario: Sem resposta da API
- **WHEN** o prazo acaba e a API não responde
- **THEN** a transação volta à lista, com o aviso de que não foi excluída

#### Scenario: Meta excluída por engano
- **WHEN** a pessoa confirma a exclusão da meta "Viagem" e clica em "Desfazer"
- **THEN** a meta volta na mesma ordem e com o mesmo valor guardado

#### Scenario: Cartão com compras
- **WHEN** o prazo acaba e a API recusa excluir o cartão porque ele tem compras
- **THEN** o cartão volta à lista, com o aviso "Este cartão tem compras e não pode ser excluído."
