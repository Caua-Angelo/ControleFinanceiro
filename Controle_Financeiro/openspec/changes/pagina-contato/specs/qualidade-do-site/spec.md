# qualidade-do-site Specification

## MODIFIED Requirements

### Requirement: Notas mínimas do Lighthouse
Todo PR SHALL medir o login, a página Conheça, a página de contato, a Visão geral, Transações, Análise, Investimentos e Cartões com o Lighthouse. O check `build` MUST reprovar o PR quando uma nota ficar abaixo do mínimo: 100 em acessibilidade, boas práticas e SEO; em desempenho, 70 no celular e 95 no computador.

#### Scenario: Nota abaixo do mínimo
- **WHEN** um PR deixa a acessibilidade da tela Cartões em 98
- **THEN** o check `build` reprova o PR
- **AND** o registro mostra a tela, a categoria, a nota, o mínimo e o que falhou

#### Scenario: Nota igual ao mínimo
- **WHEN** todas as notas são iguais ou maiores que os mínimos
- **THEN** o passo do Lighthouse passa

#### Scenario: Uma medida lenta no celular
- **WHEN** uma das três medidas de desempenho de uma tela no celular fica abaixo de 70 e as outras duas não
- **THEN** vale a nota do meio e o PR não é reprovado por isso

#### Scenario: Medida que não termina
- **WHEN** o Lighthouse não consegue medir uma tela
- **THEN** o check `build` reprova o PR
