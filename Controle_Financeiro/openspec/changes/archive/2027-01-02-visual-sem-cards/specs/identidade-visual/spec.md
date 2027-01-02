## ADDED Requirements

### Requirement: Títulos numa cor só
Os títulos de telas, blocos e janelas SHALL usar a cor do texto, sem degradê nem animação. Sobre as faixas azuis, SHALL ser brancos.

#### Scenario: Título na folha
- **WHEN** a pessoa abre a Visão geral no modo claro
- **THEN** "Calendário de transações" aparece no azul-escuro do texto

#### Scenario: Título numa faixa azul
- **WHEN** a pessoa abre a aba "Cartões"
- **THEN** "Fatura do mês" aparece em branco

## REMOVED Requirements

### Requirement: Degradê na barra da receita
**Reason**: as cores lisas acompanham o resto da tela.
**Migration**: cada parte da barra usa a sua cor, sem degradê, nos dois modos.
