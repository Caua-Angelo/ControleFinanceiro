# resumo-calendario-abas Specification

## MODIFIED Requirements

### Requirement: Histórico dos totais
Cada total do card SHALL mostrar um gráfico pequeno dos 6 meses que terminam no mês escolhido e a diferença em reais para o mês anterior. O valor do mês escolhido no gráfico MUST ser igual ao total mostrado, também com filtro de tipo. Em "Todos os meses" o histórico e a diferença MUST NOT aparecer. Cada barra SHALL ter um rótulo com o mês e o valor para o leitor de tela, sem texto escondido dentro dela, e o rótulo MUST seguir o olhinho.

#### Scenario: Diferença para o mês anterior
- **WHEN** as despesas foram R$ 2.900,00 em novembro e R$ 2.677,80 em dezembro
- **THEN** Despesas mostra "R$ 222,20 a menos que nov"

#### Scenario: Mesmo valor
- **WHEN** as receitas de novembro e dezembro são iguais
- **THEN** Receitas mostra "Igual a nov"

#### Scenario: Mês anterior vazio
- **WHEN** o mês anterior não tem nenhum valor
- **THEN** os totais mostram "Nada lançado em nov" no lugar da diferença

#### Scenario: Troca de mês
- **WHEN** a pessoa escolhe outro mês no Período
- **THEN** o histórico passa a terminar nele

#### Scenario: Todos os meses
- **WHEN** o Período está em "Todos os meses"
- **THEN** o card mostra os totais e a barra, sem histórico e sem diferença

#### Scenario: Leitor de tela no histórico
- **WHEN** o leitor de tela chega na última barra de Receitas em dezembro
- **THEN** ele lê "dez" e o valor das receitas de dezembro
