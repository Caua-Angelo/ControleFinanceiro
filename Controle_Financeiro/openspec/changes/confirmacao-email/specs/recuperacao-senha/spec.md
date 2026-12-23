# Spec Delta

## ADDED Requirements

### Requirement: Troca de senha confirma o e-mail
Trocar a senha pelo link de recuperação SHALL confirmar o e-mail da conta, porque o link prova o acesso à caixa de entrada.

#### Scenario: Conta sem confirmação recuperada
- **WHEN** o dono do e-mail de uma conta sem confirmação troca a senha pelo link de recuperação
- **THEN** o e-mail fica confirmado, o modal não aparece mais, a senha nova entra e a senha usada no cadastro é recusada
