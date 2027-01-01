# conta-usuario Specification

## ADDED Requirements

### Requirement: Login em conta bloqueada
Com a senha certa ou pelo Google, o login de uma conta bloqueada SHALL ser recusado com "Esta conta está bloqueada. Fale com a gente pela página de contato.". Com a senha errada, a mensagem SHALL ser a mesma de qualquer conta. Trocar a senha MUST NOT desbloquear a conta. Uma conta bloqueada que não confirmou o e-mail MUST NOT ser apagada depois de 7 dias.

#### Scenario: Senha certa
- **WHEN** a pessoa entra com a senha certa numa conta bloqueada
- **THEN** ela não entra e vê o aviso do bloqueio

#### Scenario: Senha errada
- **WHEN** alguém tenta a senha errada numa conta bloqueada
- **THEN** aparece "E-mail ou senha incorretos.", sem falar do bloqueio

#### Scenario: Bloqueada sem confirmar
- **WHEN** uma conta nova bloqueada passa mais de 7 dias sem confirmar o e-mail
- **THEN** ela continua bloqueada, e o e-mail dela não pode ser cadastrado de novo
