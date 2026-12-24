# Spec Delta

## ADDED Requirements

### Requirement: AutoMapper fora do back-end
Os projetos do back-end MUST NOT referenciar o AutoMapper, porque a licença dele pede uma chave renovada todo ano. As respostas da API SHALL ser montadas com código do próprio projeto.

#### Scenario: AutoMapper adicionado de novo
- **WHEN** alguém adiciona o AutoMapper a um projeto do back-end
- **THEN** um teste automatizado falha

#### Scenario: Respostas iguais
- **WHEN** o site consulta transações, categorias, cartões ou o usuário
- **THEN** a resposta tem os mesmos campos e valores de antes da troca
