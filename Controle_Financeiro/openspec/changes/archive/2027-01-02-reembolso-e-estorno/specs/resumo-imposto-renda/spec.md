## MODIFIED Requirements

### Requirement: Despesas dedutíveis
A tela SHALL listar as Despesas de "Saúde" e "Educação" do ano, com uma marca em cada uma. As devoluções dessas categorias SHALL aparecer como linhas negativas, porque só o valor não reembolsado é dedutível. Todas SHALL começar marcadas, e só as marcadas MUST entrar no total. Compra no cartão e devolução no cartão SHALL contar no ano da fatura, e parcela, no ano do vencimento. A tela SHALL citar o limite anual por pessoa da Educação sem reduzir o total.

#### Scenario: Tirar um gasto
- **WHEN** a pessoa desmarca "Farmácia", de R$ 80,00
- **THEN** o total de Saúde diminui R$ 80,00
- **AND** "Farmácia" continua desmarcada ao reabrir a tela no mesmo navegador

#### Scenario: Virada do ano
- **WHEN** uma consulta foi comprada no cartão em 20/12/2026 e a fatura vence em janeiro de 2027
- **THEN** ela aparece em 2027, com o aviso de que a compra foi feita em 2026

#### Scenario: Educação acima do limite
- **WHEN** os gastos marcados de Educação somam R$ 4.000,00
- **THEN** o total mostra R$ 4.000,00 e a tela avisa que o desconto vai até o limite por pessoa

#### Scenario: Marcas de outra conta
- **WHEN** outra pessoa entra na conta dela no mesmo navegador
- **THEN** as marcas da primeira conta não são usadas

#### Scenario: Consulta reembolsada
- **WHEN** há uma consulta de R$ 400,00 e uma devolução de R$ 250,00 em "Saúde" no ano
- **THEN** a devolução aparece como "−R$ 250,00" e o total de Saúde é R$ 150,00
