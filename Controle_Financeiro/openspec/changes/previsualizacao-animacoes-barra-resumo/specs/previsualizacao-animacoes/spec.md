# Spec Delta

## Purpose

Oferecer uma prévia local para comparar alternativas de animação da barra do Resumo antes de escolher um comportamento para a tela do produto.

## ADDED Requirements

### Requirement: Comparação local das animações da barra
A aplicação SHALL oferecer, somente em desenvolvimento local, uma página com cinco animações comparáveis da barra de receita, usando os mesmos valores fictícios e um controle para reproduzi-las novamente. A prévia MUST NOT fazer chamadas à API nem estar disponível na build de produção.

#### Scenario: Abrir a comparação em desenvolvimento
- **WHEN** a pessoa acessa a rota local da prévia durante o desenvolvimento
- **THEN** vê cinco alternativas nomeadas, com as mesmas proporções de gasto, investimento e sobra, além do controle para reproduzir todas

#### Scenario: Reproduzir as alternativas
- **WHEN** a pessoa aciona o controle de reprodução
- **THEN** as cinco animações reiniciam para que possam ser comparadas desde o começo

#### Scenario: Acessar uma build de produção
- **WHEN** a pessoa tenta abrir a rota da prévia numa build de produção
- **THEN** a página de comparação não é disponibilizada

### Requirement: Respeito ao tema e ao movimento reduzido na prévia
A página de comparação SHALL acompanhar os modos claro e escuro do site. Quando o aparelho solicitar movimento reduzido, as barras SHALL aparecer no estado final sem movimento.

#### Scenario: Comparar no modo escuro
- **WHEN** o site está no modo escuro e a pessoa abre a prévia
- **THEN** os cartões e textos da comparação usam as cores legíveis do modo escuro

#### Scenario: Aparelho com movimento reduzido
- **WHEN** o aparelho solicita movimento reduzido
- **THEN** as cinco alternativas aparecem no estado final e o controle não dispara movimento
