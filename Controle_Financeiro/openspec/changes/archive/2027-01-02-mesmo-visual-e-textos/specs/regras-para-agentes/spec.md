# regras-para-agentes

## MODIFIED Requirements

### Requirement: Regras visuais no repositório
O repositório SHALL ter um `DESIGN.md` na raiz, citado no `AGENTS.md`, com as cores, a fonte, os espaços, as caixas permitidas, as medidas do botão principal, dos campos e das janelas, a marca da opção escolhida, a lista vazia e o que não usar nas telas. As cores escritas nele MUST ser as da paleta do código.

#### Scenario: Tela nova
- **WHEN** uma IA começa uma tela nova
- **THEN** ela encontra no `DESIGN.md` que o conteúdo vai direto na folha, sem card, sombra, título em degradê nem fundo com brilho

#### Scenario: Cor alterada só no código
- **WHEN** um PR muda uma cor da paleta e não atualiza o `DESIGN.md`
- **THEN** um teste automatizado falha

#### Scenario: Formulário novo
- **WHEN** uma IA cria um formulário
- **THEN** ela encontra no `DESIGN.md` a altura, os cantos e a letra do campo e do botão
