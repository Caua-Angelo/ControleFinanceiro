# pagina-conheca Specification

## Purpose

Mostrar o que o Octapod faz a quem ainda não tem conta.

## Requirements

### Requirement: Página de apresentação
O site SHALL ter a página `/conheca`, aberta sem login, com os assuntos Calendário, Fatura do cartão, Limites de gasto, Metas e Investimentos e um exemplo da tela do Octapod. O exemplo MUST dizer que os dados são inventados e MUST NOT consultar a API. A página SHALL ter os links "Entrar", "Criar conta", "Contato" e "Política de privacidade". Com a conta aberta, "Abrir o Octapod" SHALL aparecer no lugar de "Entrar" e "Criar conta".

#### Scenario: Pessoa sem conta
- **WHEN** alguém sem login abre `octapod.com.br/conheca`
- **THEN** a página abre sem pedir login, com "Entrar" e "Criar conta" no topo

#### Scenario: Conta aberta
- **WHEN** a pessoa com a conta aberta entra em `/conheca`
- **THEN** o topo mostra "Abrir o Octapod", que leva ao site, e a sessão continua aberta

### Requirement: Assunto que acende no exemplo
Um assunto SHALL estar sempre escolhido, e a parte dele no exemplo SHALL ficar destacada, com as outras em letra mais clara, ainda legíveis. Escolher outro assunto SHALL mudar o destaque. No celular, a tela SHALL rolar até a parte escolhida.

#### Scenario: Escolher Metas
- **WHEN** a pessoa escolhe "Metas"
- **THEN** a parte "Metas" do exemplo fica destacada e a anterior deixa de ficar

#### Scenario: Celular
- **WHEN** a pessoa toca em "Investimentos" numa tela de 390px
- **THEN** a tela rola até a parte dos investimentos no exemplo

### Requirement: Troca automática do assunto
No computador, o assunto SHALL trocar sozinho a cada 4 segundos, com um botão para pausar e continuar. Escolher um assunto SHALL parar a troca. O assunto MUST NOT trocar sozinho no celular nem para quem pediu menos movimento no aparelho, e nesses casos o botão de pausar não aparece.

#### Scenario: Ninguém mexe
- **WHEN** a página fica aberta no computador por 4 segundos
- **THEN** o destaque passa para o próximo assunto e, depois do último, volta ao primeiro

#### Scenario: Pessoa escolhe um assunto
- **WHEN** a pessoa escolhe "Limites de gasto"
- **THEN** o destaque fica nele, e o botão passa a oferecer "Continuar"

#### Scenario: Menos movimento
- **WHEN** o aparelho está com "reduzir movimento"
- **THEN** o destaque só muda quando a pessoa escolhe

### Requirement: Caminho pelo login
O login SHALL ter o botão "Conheça o Octapod", que leva a `/conheca`. Abrir o site sem login SHALL continuar levando ao login.

#### Scenario: Botão no login
- **WHEN** a pessoa clica em "Conheça o Octapod" no login
- **THEN** a página de apresentação abre

#### Scenario: Endereço do início
- **WHEN** alguém sem login abre `octapod.com.br`
- **THEN** aparece o login, e não a página de apresentação
