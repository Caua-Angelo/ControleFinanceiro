## MODIFIED Requirements

### Requirement: Escolher o ano
A Visão geral SHALL ter o botão "Imposto de renda" ao lado de "Baixar Excel ou PDF", que abre uma tela com o resumo de um ano. A tela SHALL oferecer só anos com lançamento e SHALL começar no ano anterior quando a data atual é de janeiro a maio, e no ano atual nos demais meses. Se esse ano não tiver lançamento, SHALL começar no mais recente que tiver.

#### Scenario: Época da declaração
- **WHEN** a pessoa abre a tela em março de 2027 e tem lançamentos em 2026
- **THEN** o ano escolhido é 2026

#### Scenario: Conta sem lançamentos
- **WHEN** a conta não tem nenhum lançamento
- **THEN** a tela explica que ainda não há o que resumir e não oferece baixar

#### Scenario: Falha ao carregar
- **WHEN** alguma consulta de lançamentos falha
- **THEN** a tela avisa que não conseguiu carregar tudo e não mostra totais nem oferece baixar
