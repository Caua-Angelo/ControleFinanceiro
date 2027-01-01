# emails Specification

## MODIFIED Requirements

### Requirement: Endereço de resposta
Com um endereço de resposta configurado, todo e-mail enviado a uma conta SHALL levá-lo, para que as respostas cheguem a uma caixa de entrada. Sem ele, as respostas vão para o remetente. A mensagem de contato SHALL levar, no lugar dele, o e-mail de quem a escreveu.

#### Scenario: Resposta ao aviso de troca
- **WHEN** há um endereço de resposta configurado e a pessoa responde ao aviso
- **THEN** a resposta vai para esse endereço

#### Scenario: Resposta a uma mensagem de contato
- **WHEN** quem cuida do site responde ao e-mail de uma mensagem de contato
- **THEN** a resposta vai para a pessoa que escreveu, e não para o endereço configurado
