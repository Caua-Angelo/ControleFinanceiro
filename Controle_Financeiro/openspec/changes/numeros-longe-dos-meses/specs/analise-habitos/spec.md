## ADDED Requirements

### Requirement: Números das curvas sem sobreposição
Um número escrito nas curvas MUST NOT cobrir o nome de um mês, outro número escrito nem o ponto de outro número escrito. Quando não houver lugar para todos, o último valor de cada curva SHALL ter prioridade, e o que não couber SHALL aparecer ao passar o mouse.

#### Scenario: Mês sem investimento
- **WHEN** setembro teve R$ 0,00 de investimentos e a curva de gastos passa logo acima
- **THEN** o "0" aparece entre a curva e a palavra "set", sem cobrir nenhuma das duas

#### Scenario: Doze meses no celular
- **WHEN** o período é de 12 meses, a tela é de celular e o maior valor é o do mês antes do último
- **THEN** nenhum número escrito cobre outro
