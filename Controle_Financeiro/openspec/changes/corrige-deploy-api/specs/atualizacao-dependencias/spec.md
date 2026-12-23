# Spec Delta

## ADDED Requirements

### Requirement: Imagem da API conferida no CI
O CI do back-end SHALL montar a imagem da API com o Dockerfile usado em produção, e uma falha nessa montagem MUST reprovar o PR.

#### Scenario: Pacote que quebra só dentro do Docker
- **WHEN** um PR atualiza um pacote que compila no CI, mas falha dentro do Docker
- **THEN** o check `build-and-test` falha e o PR não pode ser mesclado

### Requirement: Pacotes de teste fora da produção
Pacotes usados só em testes MUST NOT ser referenciados pelos projetos de produção.

#### Scenario: Pacote de teste em projeto de produção
- **WHEN** alguém adiciona o FluentAssertions a um projeto que não é o de testes
- **THEN** um teste automatizado falha
