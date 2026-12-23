# Spec Delta

## ADDED Requirements

### Requirement: Versão mínima do Postgres
A API SHALL gerar SQL compatível com o Postgres 14 ou mais novo. Uma atualização do Npgsql MUST NOT aumentar essa versão mínima sem uma mudança explícita no código.

#### Scenario: Npgsql com outro padrão
- **WHEN** uma versão nova do Npgsql muda a versão do Postgres que ele usa por padrão
- **THEN** a API continua gerando SQL para o Postgres 14 ou mais novo
