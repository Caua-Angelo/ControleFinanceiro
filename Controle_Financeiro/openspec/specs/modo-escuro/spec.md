# modo-escuro Specification

## Purpose

Permitir que a pessoa use o Octapod com fundo e cards escuros, por escolha própria ou acompanhando o aparelho.

## Requirements

### Requirement: Botão de modo claro e escuro
O cabeçalho das telas logadas SHALL ter um botão que alterna entre o modo claro e o escuro, visível no computador e no celular sem abrir o menu. O botão MUST ter `aria-label` e `title` que descrevem o próximo clique: "Usar modo escuro" ou "Usar modo claro".

#### Scenario: Ligar o modo escuro
- **WHEN** o site está claro e a pessoa clica em "Usar modo escuro"
- **THEN** a tela inteira passa para o modo escuro sem recarregar
- **AND** o botão passa a dizer "Usar modo claro"

### Requirement: Escolha guardada no navegador
O navegador SHALL guardar no `localStorage` uma cópia da escolha, que vale para todas as telas, inclusive o login, depois de recarregar ou sair da conta.

#### Scenario: Recarregar no modo escuro
- **WHEN** a pessoa escolheu o modo escuro e recarrega a página
- **THEN** o site abre no modo escuro

#### Scenario: Outra aba aberta
- **WHEN** a pessoa troca o modo com o site aberto em duas abas
- **THEN** as duas abas mudam

### Requirement: Modo do aparelho sem escolha guardada
Sem escolha na conta nem no navegador, ou com um valor desconhecido, o site SHALL usar o modo do aparelho.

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

### Requirement: Escolha salva na conta
O clique no botão de modo SHALL mudar a tela na hora e gravar a escolha na conta logada. Ao abrir o site com login, o tema da conta MUST valer no navegador. A API MUST aceitar só `claro` e `escuro`.

#### Scenario: Outro aparelho
- **WHEN** a pessoa escolhe o modo escuro no computador e abre o site no celular com a mesma conta
- **THEN** o celular passa para o modo escuro

#### Scenario: Conta sem tema gravado
- **WHEN** a conta não tem tema e a pessoa já tinha escolhido um modo naquele navegador
- **THEN** essa escolha é gravada na conta

#### Scenario: Pessoa que nunca escolheu
- **WHEN** nem a conta nem o navegador têm uma escolha
- **THEN** o site usa o modo do aparelho e nada é gravado

#### Scenario: API fora do ar no clique
- **WHEN** a pessoa troca o modo e a gravação falha
- **THEN** a tela fica no modo escolhido, sem aviso de erro
- **AND** a escolha é enviada na próxima vez que o site abrir

#### Scenario: Clique antes de a resposta chegar
- **WHEN** a pessoa troca o modo enquanto o site ainda busca o tema da conta
- **THEN** vale o modo do clique

#### Scenario: Valor desconhecido
- **WHEN** a API recebe um tema diferente de `claro` e `escuro`
- **THEN** ela responde 400 e o tema da conta não muda

### Requirement: Troca em círculo
O clique no botão de modo SHALL mostrar o modo novo num círculo que nasce no centro do botão e cresce até cobrir a tela, em 400 ms. Com `prefers-reduced-motion: reduce`, ou sem `document.startViewTransition` no navegador, a troca MUST ser na hora, sem animação.

#### Scenario: Trocar com animação
- **WHEN** a pessoa clica em "Usar modo escuro" num navegador com View Transitions e sem "reduzir movimento"
- **THEN** o modo escuro se espalha num círculo a partir do botão até o canto mais longe da tela
- **AND** a escolha é guardada no navegador e na conta, como antes

#### Scenario: Movimento reduzido
- **WHEN** o aparelho pede para reduzir o movimento e a pessoa troca o modo
- **THEN** a tela muda na hora, sem círculo

#### Scenario: Navegador sem View Transitions
- **WHEN** o navegador não tem `document.startViewTransition`
- **THEN** a tela muda na hora, sem erro
