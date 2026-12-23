# Spec Delta

## ADDED Requirements

### Requirement: Troca de senha confirma o e-mail
Trocar a senha pelo link de recuperação SHALL confirmar o e-mail de uma conta pendente, porque o link prova o acesso à caixa de entrada.

#### Scenario: Conta pendente recuperada
- **WHEN** o dono do e-mail de uma conta pendente troca a senha pelo link de recuperação
- **THEN** a conta deixa de ser pendente, a senha nova entra e a senha usada no cadastro é recusada
