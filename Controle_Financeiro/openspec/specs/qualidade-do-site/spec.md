# qualidade-do-site Specification

## Purpose

Manter o site acessível e rápido, com notas mínimas do Lighthouse e regras de acessibilidade conferidas em todo pull request.

## Requirements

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

### Requirement: Medição sem dados reais
A medição SHALL usar o build do próprio PR e dados fictícios. Ela MUST NOT acessar a API de produção nem usar a senha de uma conta.

#### Scenario: Tela com login
- **WHEN** o CI mede a Visão geral
- **THEN** a tela abre com lançamentos fictícios, sem chamar a API de produção

### Requirement: Lint de acessibilidade
O lint do site SHALL aplicar as regras do `jsx-a11y` no nível `strict` e MUST reprovar o PR com erro. Cada exceção MUST ter o motivo escrito ao lado.

#### Scenario: Campo sem nome ligado
- **WHEN** um PR cria um campo cujo nome não está ligado a ele
- **THEN** o lint falha e aponta o arquivo e a linha

### Requirement: Nomes dos campos clicáveis
No login e no cadastro, o nome de cada campo SHALL estar ligado ao campo.

#### Scenario: Clique no nome
- **WHEN** a pessoa clica em "Senha" no login
- **THEN** o cursor vai para o campo da senha

### Requirement: Conteúdo principal marcado
Toda tela SHALL ter uma única marcação de conteúdo principal, inclusive as telas sem menu.

#### Scenario: Leitor de tela no login
- **WHEN** a pessoa usa o atalho do leitor de tela para ir ao conteúdo principal do login
- **THEN** o leitor vai para o formulário

### Requirement: Endereço robots.txt
O endereço `/robots.txt` SHALL devolver um arquivo de texto válido, e não a página do site.

#### Scenario: Buscador lê o arquivo
- **WHEN** um buscador abre `/robots.txt`
- **THEN** ele recebe regras válidas que permitem ler o site

### Requirement: Números sobrepostos no gráfico da Análise
Todo PR SHALL abrir a Análise num navegador de verdade, no celular e no computador, com 3, 6, 12 e 24 meses e valores próximos do zero. O check `build` MUST reprovar o PR quando um número escrito cobrir outro número, um ponto ou o nome de um mês, ou quando não houver número no gráfico. SHALL conferir também que o nome de um mês não cobre outro nos gráficos da Análise e da aba Investimentos.

#### Scenario: Número em cima do mês
- **WHEN** uma mudança faz o número de agosto cobrir a palavra "ago"
- **THEN** o check `build` falha e diz qual número cobre qual texto, em que tela e período
