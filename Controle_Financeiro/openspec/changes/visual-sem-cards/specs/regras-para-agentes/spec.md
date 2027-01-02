## ADDED Requirements

### Requirement: Regras visuais no repositório
O repositório SHALL ter um `DESIGN.md` na raiz, citado no `AGENTS.md`, com as cores, a fonte, os espaços, as caixas permitidas e o que não usar nas telas. As cores escritas nele MUST ser as da paleta do código.

#### Scenario: Tela nova
- **WHEN** uma IA começa uma tela nova
- **THEN** ela encontra no `DESIGN.md` que o conteúdo vai direto na folha, sem card, sombra, título em degradê nem fundo com brilho

#### Scenario: Cor alterada só no código
- **WHEN** um PR muda uma cor da paleta e não atualiza o `DESIGN.md`
- **THEN** um teste automatizado falha
