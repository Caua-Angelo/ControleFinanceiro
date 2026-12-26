# modo-escuro Specification

## Purpose

Permitir que a pessoa use o Octapod com fundo e cards escuros, por escolha própria ou acompanhando o aparelho.

## ADDED Requirements

### Requirement: Botão de modo claro e escuro
O cabeçalho das telas logadas SHALL ter um botão que alterna entre o modo claro e o escuro, visível no computador e no celular sem abrir o menu. O botão MUST ter `aria-label` e `title` que descrevem o próximo clique: "Usar modo escuro" ou "Usar modo claro".

#### Scenario: Ligar o modo escuro
- **WHEN** o site está claro e a pessoa clica em "Usar modo escuro"
- **THEN** a tela inteira passa para o modo escuro sem recarregar
- **AND** o botão passa a dizer "Usar modo claro"

### Requirement: Escolha guardada no navegador
A escolha SHALL ser guardada no `localStorage` e valer para todas as telas, inclusive o login, depois de recarregar ou sair da conta.

#### Scenario: Recarregar no modo escuro
- **WHEN** a pessoa escolheu o modo escuro e recarrega a página
- **THEN** o site abre no modo escuro

#### Scenario: Outra aba aberta
- **WHEN** a pessoa troca o modo com o site aberto em duas abas
- **THEN** as duas abas mudam

### Requirement: Modo do aparelho sem escolha guardada
Sem escolha guardada, ou com um valor desconhecido, o site SHALL usar o modo do aparelho.

#### Scenario: Aparelho no modo escuro
- **WHEN** a pessoa nunca escolheu e o aparelho está no modo escuro
- **THEN** o site abre no modo escuro

#### Scenario: Escolha vale mais que o aparelho
- **WHEN** a pessoa escolheu o modo claro e o aparelho está no modo escuro
- **THEN** o site abre no modo claro

### Requirement: Abertura sem clarão
O modo SHALL ser aplicado antes de a página aparecer.

#### Scenario: Abrir o site no modo escuro
- **WHEN** a pessoa abre o site no modo escuro
- **THEN** a tela de abertura já é escura
