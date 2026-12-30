# Spec Delta

## MODIFIED Requirements

### Requirement: Barra da receita que enche
Ao aparecer, a barra da receita SHALL encher de forma contínua, da esquerda para a direita, uma parte depois da outra e sem ressalto brusco no fim, em menos de 2 segundos. A transição entre as partes MUST parecer fluida. A animação MUST NOT repetir ao trocar de mês. Durante o preenchimento, os balões SHALL continuar funcionando. Com movimento reduzido, a barra SHALL aparecer já cheia.

#### Scenario: Abrir a Visão geral
- **WHEN** a pessoa abre a Visão geral num mês com gasto, investimento e sobra
- **THEN** a barra preenche continuamente, primeiro o gasto, depois o investido e depois o que sobrou
- **AND** todo o movimento termina em menos de 2 segundos, sem ressalto brusco no fim

#### Scenario: Trocar de mês após a barra aparecer
- **WHEN** a pessoa troca o mês depois que a barra já terminou de preencher
- **THEN** as partes mostram os valores do novo mês sem repetir a animação de entrada

#### Scenario: Usar os balões durante o preenchimento
- **WHEN** a pessoa aponta, toca ou move o foco do teclado para uma parte enquanto a barra está preenchendo
- **THEN** o balão daquela parte continua funcionando e mostra o valor correto

#### Scenario: Animações desligadas
- **WHEN** as animações do aparelho estão desligadas
- **THEN** a barra já aparece cheia, sem movimento
