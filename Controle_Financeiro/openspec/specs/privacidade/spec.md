# privacidade Specification

## Purpose

Define a página pública com a política de privacidade do Octapod, para que qualquer pessoa saiba, antes de criar a conta, quais dados o site guarda e como pedir ou apagar os seus.

## Requirements

### Requirement: Página de política de privacidade
O site SHALL ter a página `/privacidade`, aberta sem login, em português simples. Ela SHALL dizer quais dados são guardados e para quê, quais empresas participam, o que fica no navegador, por quanto tempo as cópias de segurança existem, como excluir a conta e qual é o contato, com a data da última atualização.

#### Scenario: Antes de criar a conta
- **WHEN** a pessoa está no cadastro e clica em "Política de privacidade"
- **THEN** a página abre sem pedir login

#### Scenario: Com a conta aberta
- **WHEN** a pessoa clica no link do rodapé
- **THEN** a página abre e a sessão continua aberta
