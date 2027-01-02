# apresentacao-do-repositorio Specification

## Purpose

Mostrar o Octapod para quem abre o repositório e manter o histórico de mudanças fácil de acompanhar.

## Requirements

### Requirement: README com imagens do site
O `README.md` SHALL mostrar imagens do site feitas com dados fictícios, cada uma com texto alternativo. As imagens MUST NOT conter dados reais.

#### Scenario: Visita ao repositório
- **WHEN** alguém abre a página do repositório
- **THEN** vê o site no computador e no celular antes da lista de funcionalidades

#### Scenario: Imagem apagada
- **WHEN** um PR apaga uma imagem citada no README
- **THEN** um teste automatizado falha

### Requirement: Regras completas no OpenSpec
O `README.md` SHALL trazer só as principais regras de negócio e apontar para as specs, que MUST conter as demais.

#### Scenario: Regra retirada do README
- **WHEN** uma regra sai do README
- **THEN** ela está escrita em uma spec

### Requirement: Modelo de pull request
O repositório SHALL ter um modelo de pull request com antes, depois, proposta, testes e WAVE.

#### Scenario: Pull request novo
- **WHEN** alguém abre um pull request pelo GitHub
- **THEN** a descrição já vem com essas seções

### Requirement: Versões publicadas
O repositório SHALL publicar versões no GitHub com um resumo, em português, do que mudou para quem usa o site.

#### Scenario: Primeira versão
- **WHEN** esta mudança entra na `main`
- **THEN** a versão `v1.0.0` é publicada
