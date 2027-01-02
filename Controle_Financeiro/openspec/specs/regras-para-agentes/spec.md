# regras-para-agentes Specification

## Purpose

Manter as regras do projeto escritas no repositório, para que qualquer IA as siga.

## Requirements

### Requirement: Regras no repositório
O repositório SHALL ter um `AGENTS.md` na raiz com as regras de proposta, pull request, testes, qualidade das telas, segurança e banco.

#### Scenario: Outra IA abre o projeto
- **WHEN** uma IA que lê `AGENTS.md` começa a trabalhar no repositório
- **THEN** ela encontra as regras sem depender das instruções de outra ferramenta

### Requirement: Regras iguais às cobradas no CI
As notas mínimas do Lighthouse escritas no `AGENTS.md` MUST ser as mesmas que o CI cobra, e os arquivos e pastas citados MUST existir.

#### Scenario: Nota mínima alterada só no CI
- **WHEN** um PR muda uma nota mínima e não atualiza o `AGENTS.md`
- **THEN** um teste automatizado falha

#### Scenario: Arquivo citado muda de lugar
- **WHEN** um PR move ou apaga um arquivo citado no `AGENTS.md`
- **THEN** um teste automatizado falha

### Requirement: README em dia
Uma mudança que altera algo descrito no `README.md` SHALL atualizá-lo no mesmo pull request. As versões principais escritas nele MUST ser as do código, e ele MUST NOT listar as rotas da API.

#### Scenario: Versão principal atualizada
- **WHEN** um PR passa o React para uma versão principal nova e não muda o README
- **THEN** um teste automatizado falha

### Requirement: README sem dados confidenciais
O `README.md` MUST NOT conter senhas, chaves, dados reais ou endereços internos de produção, nem dizer qual conta é a dona do site.

#### Scenario: Configuração nova
- **WHEN** um PR documenta uma variável de ambiente secreta
- **THEN** o README mostra só o nome dela, sem o valor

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
