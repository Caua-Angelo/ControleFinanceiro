## MODIFIED Requirements

### Requirement: Movimento reduzido
Quando a pessoa desligou as animações no aparelho, os totais e os blocos das telas SHALL aparecer direto no estado final.

#### Scenario: Animações desligadas no Windows
- **WHEN** "Efeitos de animação" está desligado e a pessoa abre a Análise
- **THEN** os blocos e os valores finais já aparecem, sem movimento

## REMOVED Requirements

### Requirement: Títulos em degradê
**Reason**: o degradê é um dos sinais que davam cara de IA ao site.
**Migration**: os títulos usam a cor do texto, conforme "Títulos numa cor só" em `identidade-visual`.

### Requirement: Fundo aurora
**Reason**: o brilho roxo e azul é o sinal mais forte de site feito por IA.
**Migration**: as telas sem menu usam o azul liso da paleta.

### Requirement: Fundo de ondas nas telas logadas
**Reason**: o conteúdo passa a ficar numa folha única, sem fundo atrás.
**Migration**: nenhuma.

### Requirement: Ondas só em aparelhos que aguentam
**Reason**: as ondas deixam de existir.
**Migration**: nenhuma.
