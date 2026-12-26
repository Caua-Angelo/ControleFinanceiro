## ADDED Requirements

### Requirement: Escolher a próxima fatura
A tela "Perfil" SHALL ter a opção "Mostrar a próxima fatura depois do vencimento", desligada até a pessoa ligar. A mudança SHALL ser gravada na conta na hora e MUST NOT afetar outras contas.

#### Scenario: Ligar a opção
- **WHEN** a pessoa liga a opção no computador e abre o site no celular com a mesma conta
- **THEN** a opção aparece ligada e vale nos dois

#### Scenario: Falha ao gravar
- **WHEN** a API não grava a mudança
- **THEN** a opção volta ao estado anterior e o app avisa que não salvou
