## MODIFIED Requirements

### Requirement: Escolher a próxima fatura
A tela "Perfil" SHALL ter a opção "Abrir no próximo mês quando as faturas deste mês vencerem", desligada até a pessoa ligar. A mudança SHALL ser gravada na conta na hora e MUST NOT afetar outras contas.

#### Scenario: Outro aparelho
- **WHEN** a pessoa liga a opção no computador e abre o site no celular com a mesma conta
- **THEN** a opção aparece ligada e vale nos dois

#### Scenario: Falha ao gravar
- **WHEN** a API não grava a mudança
- **THEN** a opção volta ao estado anterior e o app avisa que não salvou

#### Scenario: Pedido sem o valor
- **WHEN** a API recebe um pedido que não diz se a opção fica ligada
- **THEN** ela responde 400 e a opção não muda
